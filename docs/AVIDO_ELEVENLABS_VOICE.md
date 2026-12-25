# AVIDO ElevenLabs Voiceover Integration

## Status
- **PRESENT IN SOURCE:** AVIDO Voice & Audio workspace with local device speech preview and local audio import.
- **ADDED ON THIS BRANCH:** owner-authenticated MP3 generation using the shared InkweCham / KHESH signature voice.
- **BLOCKED until configuration:** live generation requires Supabase public project settings, ElevenLabs server credentials, and the approved owner user-ID allowlist.
- **NOT IMPLEMENTED:** customer-facing voice generation, public anonymous generation, cloud audio storage, or automated publishing.

## Security and architecture
AVIDO remains a specialist creative workspace. INKWE governs access; KHESH coordinates; ElevenLabs supplies audio only. The browser uses Supabase sign-in and sends its access token to the AVIDO server route. The route validates the token with Supabase, then checks the authenticated user ID against `KHESH_VOICE_ALLOWED_USER_IDS`. Only then can it call ElevenLabs.

The API key and voice ID remain server-side. The endpoint accepts text only (maximum 1,500 characters), uses Eleven v4 through the official `POST /v1/text-to-dialogue` endpoint, returns MP3 audio, applies a 30-second timeout, and disables caching. Audio is returned to the browser and is not stored by this feature.

## Required AVIDO server environment
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `ELEVENLABS_API_KEY` — secret.
- `ELEVENLABS_KHESH_VOICE_ID` — the selected shared signature voice ID.
- `KHESH_VOICE_ALLOWED_USER_IDS` — comma-separated approved Supabase user IDs.

Keep the Runway key in `RUNWAYML_API_SECRET`; this feature does not change the existing video-generation provider.

## Test gates
1. Confirm Supabase login works in the AVIDO deployment.
2. Confirm unauthenticated and non-allowlisted users are rejected.
3. Confirm the approved owner can generate a short test MP3.
4. Test pronunciation and audio playback/download on Android and desktop.
5. Add durable per-user usage quotas and abuse controls before allowing broader access.

## Cost and privacy
ElevenLabs generation is metered by text length and plan. Begin with short owner-only test phrases. Do not submit private customer, banking or supplier information. No audio is persisted by this route.
