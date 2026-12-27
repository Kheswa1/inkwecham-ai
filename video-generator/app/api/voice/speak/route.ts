import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_TEXT_LENGTH = 1500;
const MAX_REQUEST_BYTES = 10_000;
const MAX_AUDIO_BYTES = 15 * 1024 * 1024;

export async function POST(request: Request) {
  const authorization = request.headers.get("authorization") || "";
  const token = authorization.match(/^Bearer\s+(.+)$/i)?.[1]?.trim();
  if (!token) {
    return NextResponse.json({ ok: false, error: "UNAUTHORIZED" }, { status: 401 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.json({ ok: false, error: "AUTH_PROVIDER_NOT_CONFIGURED" }, { status: 503 });
  }

  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: { user }, error: authError } = await supabase.auth.getUser(token);
  if (authError || !user) {
    return NextResponse.json({ ok: false, error: "UNAUTHORIZED" }, { status: 401 });
  }

  const allowedUserIds = (process.env.KHESH_VOICE_ALLOWED_USER_IDS || "")
    .split(",").map((value) => value.trim()).filter(Boolean);
  if (!allowedUserIds.length || !allowedUserIds.includes(user.id)) {
    return NextResponse.json({ ok: false, error: "VOICE_ACCESS_NOT_ALLOWED" }, { status: 403 });
  }

  if (process.env.AVIDO_ELEVENLABS_VOICE_ENABLED !== "true") {
    return NextResponse.json({ ok: false, error: "VOICE_GENERATION_DISABLED" }, { status: 503 });
  }

  const apiKey = process.env.ELEVENLABS_API_KEY;
  const voiceId = process.env.ELEVENLABS_KHESH_VOICE_ID;
  if (!apiKey || !voiceId) {
    return NextResponse.json({ ok: false, error: "VOICE_PROVIDER_NOT_CONFIGURED" }, { status: 503 });
  }

  const raw = await request.text();
  if (new TextEncoder().encode(raw).byteLength > MAX_REQUEST_BYTES) {
    return NextResponse.json({ ok: false, error: "REQUEST_TOO_LARGE" }, { status: 413 });
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false, error: "INVALID_JSON" }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body) ||
      typeof (body as { text?: unknown }).text !== "string") {
    return NextResponse.json({ ok: false, error: "INVALID_REQUEST" }, { status: 400 });
  }

  const text = (body as { text: string }).text.trim();
  if (!text || text.length > MAX_TEXT_LENGTH) {
    return NextResponse.json({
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
      return NextResponse.json({
        ok: false,
        error: response.status === 429 ? "VOICE_PROVIDER_RATE_LIMITED" : "VOICE_PROVIDER_FAILED",
      }, { status: response.status === 429 ? 429 : 502 });
    }

    const contentType = response.headers.get("content-type")?.toLowerCase() || "";
    if (!contentType.includes("audio")) {
      return NextResponse.json({ ok: false, error: "VOICE_PROVIDER_RESPONSE_INVALID" }, { status: 502 });
    }

    const audio = await response.arrayBuffer();
    if (!audio.byteLength || audio.byteLength > MAX_AUDIO_BYTES) {
      return NextResponse.json({ ok: false, error: "VOICE_PROVIDER_AUDIO_SIZE_INVALID" }, { status: 502 });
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
    return NextResponse.json({ ok: false, error: "VOICE_PROVIDER_UNAVAILABLE" }, { status: 502 });
  } finally {
    clearTimeout(timeout);
  }
}
