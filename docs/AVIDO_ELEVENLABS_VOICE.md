# AVIDO ElevenLabs Voiceover

## Implementation status
- The AVIDO Voice & Audio workspace includes local device speech preview and local audio import.
- This branch adds an owner-authenticated ElevenLabs MP3 generation path.
- Generation is disabled by default. It requires an explicit owner-controlled deployment setting.
- Audio is returned to the browser and is not stored by this feature.
- This is an owner-only test feature, not a customer-facing voice service.

## Authorization and paid usage
1. The browser requires a Supabase sign-in.
2. The server validates the access token with Supabase.
3. The server checks the authenticated user ID against the server-only `KHESH_VOICE_ALLOWED_USER_IDS` allowlist.
4. The server requires `AVIDO_ELEVENLABS_VOICE_ENABLED=true`.
5. A signed-in, allowlisted owner must explicitly press Generate MP3 for each paid provider request.
6. Provider credentials remain server-side.

The allowlist is not a replacement for durable rate limits or usage quotas. Keep this feature restricted to the owner until those controls are implemented and tested. Do not enable it for customers or general users.

## Required AVIDO deployment settings
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `ELEVENLABS_API_KEY` — secret.
- `ELEVENLABS_KHESH_VOICE_ID` — selected signature voice ID.
- `KHESH_VOICE_ALLOWED_USER_IDS` — comma-separated approved Supabase user UUIDs.
- `AVIDO_ELEVENLABS_VOICE_ENABLED` — keep `false` until owner review and deployment approval.

Keep `RUNWAYML_API_SECRET` and `AVIDO_GENERATION_ENABLED` separate. This voice feature does not enable Runway video generation.

## Request and response controls
- Maximum text length: 1,500 characters.
- Request body limit: 10 KB.
- Provider timeout: 30 seconds.
- Audio response limit: 15 MB.
- Responses are not cached.
- No audio is uploaded to cloud storage or published automatically.

## Validation before enabling
- Confirm Supabase sign-in works in the deployed AVIDO workspace.
- Confirm unauthenticated users receive 401.
- Confirm authenticated non-allowlisted users receive 403.
- Confirm voice generation remains disabled unless the feature flag is explicitly enabled.
- Confirm missing provider configuration fails closed.
- With explicit owner approval, generate a short test MP3 and check playback/download on Android and desktop.
- Add durable per-user quotas, rate limiting and usage audit before broader access.

Do not submit private customer, banking or supplier information to a third-party voice provider.
