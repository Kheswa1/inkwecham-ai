import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_TEXT_LENGTH = 1500;
const MAX_REQUEST_BYTES = 10_000;
const MAX_AUDIO_BYTES = 15 * 1024 * 1024;

async function readLimitedBody(request: Request): Promise<string | null> {
  const reader = request.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_REQUEST_BYTES) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(bytes);
}

async function readLimitedAudio(response: Response): Promise<Uint8Array | null> {
  const declaredLength = Number(response.headers.get("content-length"));
  if (Number.isFinite(declaredLength) && declaredLength > MAX_AUDIO_BYTES) {
    await response.body?.cancel();
    return null;
  }
  const reader = response.body?.getReader();
  if (!reader) return null;
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_AUDIO_BYTES) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const audio = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    audio.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return audio;
}

export async function POST(request: Request) {
  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return Response.json({ ok: false, error: "AUTH_PROVIDER_NOT_CONFIGURED" }, { status: 503 });
  }

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return Response.json({ ok: false, error: "UNAUTHORIZED" }, { status: 401 });
  }

  const allowedUserIds = (process.env.KHESH_VOICE_ALLOWED_USER_IDS || "")
    .split(",").map((value) => value.trim()).filter(Boolean);
  if (!allowedUserIds.length || !allowedUserIds.includes(user.id)) {
    return Response.json({ ok: false, error: "VOICE_ACCESS_NOT_ALLOWED" }, { status: 403 });
  }

  if (process.env.KHESH_ELEVENLABS_VOICE_ENABLED !== "true") {
    return Response.json({ ok: false, error: "VOICE_GENERATION_DISABLED" }, { status: 503 });
  }

  const apiKey = process.env.ELEVENLABS_API_KEY;
  const voiceId = process.env.ELEVENLABS_KHESH_VOICE_ID;
  if (!apiKey || !voiceId) {
    return Response.json({ ok: false, error: "VOICE_PROVIDER_NOT_CONFIGURED" }, { status: 503 });
  }

  const declaredRequestLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(declaredRequestLength) && declaredRequestLength > MAX_REQUEST_BYTES) {
    return Response.json({ ok: false, error: "REQUEST_TOO_LARGE" }, { status: 413 });
  }
  const raw = await readLimitedBody(request);
  if (raw === null) {
    return Response.json({ ok: false, error: "REQUEST_TOO_LARGE" }, { status: 413 });
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return Response.json({ ok: false, error: "INVALID_JSON" }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body) ||
      typeof (body as { text?: unknown }).text !== "string") {
    return Response.json({ ok: false, error: "INVALID_REQUEST" }, { status: 400 });
  }

  const text = (body as { text: string }).text.trim();
  if (!text || text.length > MAX_TEXT_LENGTH) {
    return Response.json({
      ok: false, error: "INVALID_TEXT_LENGTH", maxCharacters: MAX_TEXT_LENGTH,
    }, { status: 400 });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30_000);
  try {
    const response = await fetch(
      "https://api.elevenlabs.io/v1/text-to-dialogue?output_format=mp3_44100_128",
      {
        method: "POST",
        headers: {
          "xi-api-key": apiKey,
          "content-type": "application/json",
          accept: "audio/mpeg",
        },
        body: JSON.stringify({
          model_id: "eleven_v4",
          inputs: [{ text, voice_id: voiceId }],
        }),
        cache: "no-store",
        signal: controller.signal,
      },
    );

    if (!response.ok) {
      return Response.json({
        ok: false,
        error: response.status === 429 ? "VOICE_PROVIDER_RATE_LIMITED" : "VOICE_PROVIDER_FAILED",
      }, { status: response.status === 429 ? 429 : 502 });
    }

    const contentType = response.headers.get("content-type")?.toLowerCase() || "";
    if (!contentType.includes("audio")) {
      return Response.json({ ok: false, error: "VOICE_PROVIDER_RESPONSE_INVALID" }, { status: 502 });
    }

    const audio = await readLimitedAudio(response);
    if (!audio?.byteLength) {
      return Response.json({ ok: false, error: "VOICE_PROVIDER_AUDIO_SIZE_INVALID" }, { status: 502 });
    }

    const audioBuffer = new ArrayBuffer(audio.byteLength);
    new Uint8Array(audioBuffer).set(audio);
    return new Response(audioBuffer, {
      status: 200,
      headers: {
        "content-type": "audio/mpeg",
        "content-length": String(audio.byteLength),
        "cache-control": "private, no-store, max-age=0",
        "x-content-type-options": "nosniff",
      },
    });
  } catch {
    return Response.json({ ok: false, error: "VOICE_PROVIDER_UNAVAILABLE" }, { status: 502 });
  } finally {
    clearTimeout(timeout);
  }
}
