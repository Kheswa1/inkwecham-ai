# KHESH Signature Voice — ElevenLabs

## Scope and status
- KHESH remains the operator-facing coordinator; ChamAI remains the customer/commerce assistant identity.
- This feature adds speech synthesis only. It does not connect a reasoning model, create live answers, transcribe speech, or execute business actions.
- The existing KHESH chat remains explicitly marked DEMO.
- Customer-facing ChamAI voice is not enabled.
- The server feature flag defaults to disabled. No provider call is possible until the owner explicitly configures and enables it.

## Security boundary
The route `POST /api/voice/speak`:
- requires a valid authenticated Supabase session;
- requires the authenticated Supabase user ID to appear in `KHESH_VOICE_ALLOWED_USER_IDS`;
- fails closed unless `KHESH_ELEVENLABS_VOICE_ENABLED=true`;
- accepts text only, limited to 1,500 characters and 10 KB request bytes;
- does not accept caller-supplied voice IDs, model IDs, or provider URLs;
- reads the KHESH voice ID and provider key only from server environment;
- limits generated audio to 15 MB, applies a 30-second timeout and disables caching;
- returns generic provider errors without exposing provider response bodies or credentials.

## Required server environment
Configure these only on the root InkweCham workspace deployment. Never use public-prefixed variables for secrets and never commit real values.
- `KHESH_ELEVENLABS_VOICE_ENABLED=false` — leave false until the owner explicitly approves a controlled preview.
- `ELEVENLABS_API_KEY` — secret API key.
- `ELEVENLABS_KHESH_VOICE_ID` — selected, original or properly licensed KHESH voice ID.
- `KHESH_VOICE_ALLOWED_USER_IDS` — comma-separated, explicitly approved Supabase user IDs.

## UI behavior
- “KHESH voice” calls the protected server route.
- “Device preview” uses browser-installed speech synthesis and is labelled as local; it does not use ElevenLabs.
- Chat messages remain demo-only and are not sent to a model or persisted by this feature.

## Verification and release gates
1. Confirm the intended KHESH voice is original or properly licensed and test pronunciation of InkweCham, INKWE and KHESH.
2. Configure only a Preview deployment and only the verified owner Supabase user ID.
3. Test unauthenticated, non-allowlisted, disabled, unconfigured, oversized, timeout, provider-error and audio-size-limit behavior.
4. Add durable per-user quotas, usage audit, abuse controls and an owner-visible spend limit before any broader exposure. This PR does not claim to implement those controls.
5. Keep AVIDO separate under its own workspace route, feature flag and access boundary.
6. Before customer-facing ChamAI voice, design consent, tenant isolation, retention and escalation controls.

## Cost and privacy
Keep the feature disabled until approved. Once enabled, provider usage is metered by plan and text volume. Avoid sensitive customer and financial information. Audio is streamed to the requesting owner and is not persisted by this route.

## API compatibility
The implementation uses ElevenLabs `POST /v1/text-to-dialogue` with `model_id: eleven_v4` and one registered voice. The text limit is 1,500 characters. Confirm current provider limits and pricing before enabling a live preview.
