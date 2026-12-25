import { createClient } from "@/lib/supabase/server";

const MAX_TEXT_LENGTH = 1500;
const ALLOWED_MODELS = new Set(["eleven_v4", "eleven_flash_v2_5"]);

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return Response.json({ ok: false, error: "UNAUTHORIZED" }, { status: 401 });
  }

  const allowedUserIds = (process.env.KHESH_VOICE_ALLOWED_USER_IDS || "")
    .split(",").map((value) => value.trim()).filter(Boolean);
  if (allowedUserIds.length === 0 || !allowedUserIds.includes(user.id)) {
    return Response.json({ ok: false, error: "VOICE_ACCESS_NOT_ALLOWED" }, { status: 403 });
  }

  const apiKey = process.env.ELEVENLABS_API_KEY;
  const voiceId = process.env.ELEVENLABS_KHESH_VOICE_ID;
  if (!apiKey || !voiceId) {
    return Response.json(
      { ok: false, error: "VOICE_PROVIDER_NOT_CONFIGURED", message: "Add the ElevenLabs API key and KHESH voice ID to the server environment." },
      { status: 503 },
    );
  }

  const raw = await request.text();
  if (raw.length > 10000) {
    return Response.json({ ok: false, error: "REQUEST_TOO_LARGE" }, { status: 413 });
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return Response.json({ ok: false, error: "INVALID_JSON" }, { status: 400 });
  }

  if (
    typeof body !== "object" ||
    body === null ||
    Array.isArray(body) ||
    typeof (body as { text?: unknown }).text !== "string"
  ) {
    return Response.json({ ok: false, error: "INVALID_REQUEST" }, { status: 400 });
  }

  const text = (body as { text: string }).text.trim();
  if (!text || text.length > MAX_TEXT_LENGTH) {
    return Response.json({ ok: false, error: "INVALID_TEXT_LENGTH", maxCharacters: MAX_TEXT_LENGTH }, { status: 400 });
  }

  const configuredModel = process.env.ELEVENLABS_TTS_MODEL_ID || "eleven_v4";
  const modelId = ALLOWED_MODELS.has(configuredModel) ? configuredModel : "eleven_v4";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);

  try {
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`,
      {
        method: "POST",
        headers: {
          "xi-api-key": apiKey,
          "content-type": "application/json",
          accept: "audio/mpeg",
        },
        body: JSON.stringify({ text, model_id: modelId }),
        cache: "no-store",
        signal: controller.signal,
      },
    );

    if (!response.ok) {
      const status = response.status === 429 ? 429 : 502;
      return Response.json(
        { ok: false, error: response.status === 429 ? "VOICE_PROVIDER_RATE_LIMITED" : "VOICE_PROVIDER_FAILED" },
        { status },
      );
    }

    if (!response.headers.get("content-type")?.toLowerCase().includes("audio")) {
      return Response.json({ ok: false, error: "VOICE_PROVIDER_RESPONSE_INVALID" }, { status: 502 });
    }

    const audio = await response.arrayBuffer();
    if (audio.byteLength === 0) {
      return Response.json({ ok: false, error: "VOICE_PROVIDER_EMPTY_AUDIO" }, { status: 502 });
    }

    return new Response(audio, {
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
