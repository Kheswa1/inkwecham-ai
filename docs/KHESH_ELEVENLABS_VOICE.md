# KHESH Voice Foundation — ElevenLabs

## Status

- **PRESENT IN SOURCE:** authenticated KHESH workspace and existing browser/device speech playback.
- **ADDED ON THIS BRANCH:** authenticated server-side ElevenLabs text-to-speech adapter and a KHESH workspace voice control update.
- **BLOCKED until configuration:** live ElevenLabs speech generation requires server environment variables and a selected voice.
- **NOT IMPLEMENTED:** live conversational reasoning, ElevenLabs real-time speech recognition, ElevenAgents sessions, public customer voice access, and AVIDO cloud voice export.

## Architecture

InkweCham owns the product and brand identity. INKWENATIVE provides owner administration. INKWE remains the intelligence, policy and permission boundary. KHESH coordinates the conversation. ElevenLabs is a replaceable speech provider, not the owner of business logic or execution authority.

The initial adapter uses the authenticated Next.js server route `POST /api/voice/speak`. The browser never receives the ElevenLabs API key. The route:
- requires a valid Supabase user session;
- requires the authenticated user's ID to appear in the server-side `KHESH_VOICE_ALLOWED_USER_IDS` allowlist (fail-closed when unset);
- accepts plain text only, up to 1,500 characters;
- accepts no caller-supplied voice ID, model ID, URL or provider parameters;
- uses server-configured `ELEVENLABS_KHESH_VOICE_ID`;
- defaults to `eleven_v4` and allows only `eleven_v4` or `eleven_flash_v2_5`;
- requests MP3 audio and disables caching;
- validates the upstream audio content type;
- applies a 20-second upstream timeout;
- returns generic provider errors without exposing provider response bodies or credentials.

## Required server environment

Set these values in the deployment's server-side environment settings. Never add real values to GitHub or a client-side `NEXT_PUBLIC_*` variable.

- `ELEVENLABS_API_KEY` — secret API key.
- `ELEVENLABS_KHESH_VOICE_ID` — voice ID selected for KHESH.
- `ELEVENLABS_TTS_MODEL_ID` — optional; `eleven_v4` by default, or `eleven_flash_v2_5`.
- `KHESH_VOICE_ALLOWED_USER_IDS` — comma-separated Supabase user IDs allowed to use the owner-only voice endpoint. Keep this restricted to approved operators.

## Current interaction boundary

The KHESH workspace chat remains explicitly DEMO until a real reasoning provider is connected and tested. Browser speech recognition, where available, is device/browser-native and is not represented as ElevenLabs transcription. ElevenLabs is used only for speech synthesis through the authenticated server route. Text and audio output do not execute business actions.

## Next gates

1. Select and test an original or properly licensed KHESH voice in ElevenLabs.
2. Add the four server environment values to the correct deployment only after the owner has created them and the Supabase owner ID has been identified.
3. Verify an authenticated MP3 response and verify unauthenticated and non-allowlisted requests are rejected.
4. Add provider usage limits, abuse controls and operational monitoring before customer-facing exposure.
5. Integrate a real reasoning provider through the existing INKWE/KHESH authorization and evidence boundary.
6. Evaluate ElevenLabs real-time STT / ElevenAgents separately; do not conflate transcription, speech synthesis and conversational reasoning.
7. Extend AVIDO's existing Voice & Audio workspace through a separate additive change after KHESH's voice path is verified.
8. Integrate a customer-facing voice experience only after the correct customer website repository, identity model and privacy boundary are inspected.

## Cost and privacy

Speech generation is metered by provider plan and text volume. Keep initial use owner-only, cap text length, avoid storing audio by default, and check current provider pricing before enabling customer access. Do not submit sensitive customer or financial information to a speech provider unless the relevant data handling terms and user permissions have been reviewed.
