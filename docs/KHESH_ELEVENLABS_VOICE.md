# KHESH and ChamAI Signature Voice — ElevenLabs

## Status
- **PRESENT IN SOURCE:** authenticated InkweCham workspace and KHESH demo chat.
- **ADDED ON THIS BRANCH:** authenticated, owner-allowlisted server-side ElevenLabs speech route and explicit signature-voice / local-device preview controls.
- **BLOCKED until configuration:** live ElevenLabs speech requires the server API key, approved voice ID and owner user-ID allowlist.
- **NOT IMPLEMENTED:** live conversational reasoning, customer-facing ChamAI voice, real-time transcription, autonomous business actions or supplier/customer messaging.

## Architecture
KHESH remains the operator-facing coordinator. ChamAI remains the commerce/customer assistant identity. INKWE retains intelligence, policy, permissions and execution control. ElevenLabs is a speech synthesis provider only; it does not own conversation reasoning or business execution.

The route `POST /api/voice/speak`:
- requires an authenticated Supabase session;
- fails closed unless the authenticated Supabase user ID is in `KHESH_VOICE_ALLOWED_USER_IDS`;
- accepts text only (maximum 1,500 characters);
- does not accept caller-supplied voice ID, model ID or provider URL;
- uses the server-side KHESH voice ID and the Eleven v4 Text to Dialogue API;
- requests MP3 audio, disables caching and applies a 20-second timeout;
- returns generic provider errors and never exposes provider response bodies or credentials.

## Required server-side environment
Add these to the deployment hosting the root InkweCham workspace. Do not use `NEXT_PUBLIC_` variables for provider secrets and do not commit real values.
- `ELEVENLABS_API_KEY` — secret API key.
- `ELEVENLABS_KHESH_VOICE_ID` — selected, original or properly licensed signature voice ID.
- `ELEVENLABS_TTS_MODEL_ID` — optional; defaults to `eleven_v4`.
- `KHESH_VOICE_ALLOWED_USER_IDS` — comma-separated Supabase user IDs explicitly approved for owner voice access.

## UI behavior
- “KHESH voice” calls the protected ElevenLabs route.
- “Device preview” uses browser-installed speech synthesis and is explicitly labelled as local.
- The chat remains DEMO. Voice playback does not connect a reasoning model or execute actions.
- Customer-facing ChamAI voice is not enabled by this change.

## Rollout gates
1. Select and test an approved KHESH signature voice, including InkweCham, INKWE and KHESH pronunciation.
2. Configure Preview environment values and the exact owner Supabase user ID.
3. Test unauthenticated, non-allowlisted, unconfigured, rate-limited and provider-timeout behavior.
4. Add durable usage quotas and abuse controls before customer exposure.
5. Extend AVIDO only after its separate deployment/authentication boundary is confirmed; do not expose a public TTS endpoint without authentication.
6. Design customer-facing ChamAI voice with consent, customer privacy, escalation and tenant isolation before release.

## Cost and privacy
Start with owner-only preview usage. Speech generation is metered by provider plan and text volume. Keep text short, avoid sensitive customer and financial information, and do not persist audio by default.


## ElevenLabs API compatibility
The signature voice uses the official synchronous `POST /v1/text-to-dialogue` endpoint with `model_id: eleven_v4` and one registered voice. This is intentional: Eleven v4 is served through Text to Dialogue, not the standard `/v1/text-to-speech/{voice_id}` endpoint. The request is limited to 1,500 characters, below the documented 2,000-character per-request guidance.
