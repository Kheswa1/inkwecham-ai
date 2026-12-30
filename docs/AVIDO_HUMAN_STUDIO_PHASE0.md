# AVIDO Human Studio — Phase 0 audit and first build

**Status:** Development branch only. No production deployment, provider activation, paid API call or production data change is authorised.

## Repository baseline checked
- Repository: `Kheswa1/inkwecham-ai`
- Base branch: `main`
- Base commit: `ef7305ebcae7f78ab90a8ccd8d17a1477cd5ab33`
- Development branch: `feat/avido-human-studio-foundation-2026-12-30`
- Existing application: `video-generator/`

## Existing capabilities to preserve
- Video Generator UI and Runway adapter.
- Poster Studio and local PNG export.
- Product Innovation Studio, local drafts and backup/restore.
- Script builder, browser voice/audio tools and local GIF maker.
- Separate AVIDO and KHESH voice routes and their respective controls.

## Verified technical boundaries
1. `AVIDO_GENERATION_ENABLED` defaults to false. Runway create and task lookup routes are disabled by default.
2. The Runway create route currently has no server-side authenticated-owner gate. The task lookup route does not prove task ownership. The documented provider safety gate says both must be implemented before enabling either route.
3. The ElevenLabs route checks a Supabase bearer token and an allowed-user ID list, and has its own disabled-by-default switch. Preserve this boundary; do not route KHESH signature voice through a general AVIDO presenter feature.
4. Product Innovation drafts are browser-local. Do not silently migrate or delete them.
5. The AVIDO workflow currently has a build workflow, but its package scripts do not declare a dedicated automated unit-test suite.
6. Provider credentials must remain in server-side hosting secrets. No keys belong in client code or repository files.

## First additive build: Human Studio prototype
- Add a dedicated Human Studio workspace entry.
- Add synthetic-presenter concept selection and an authorised-photo local preview path.
- Require an explicit user declaration before displaying a real person's selected photo in the preview.
- Keep the selected photo in browser memory only; do not upload or persist it.
- Add editable script and narration-language setup.
- Clearly label all non-existent capabilities as not connected: facial animation, lip-sync, voice generation, provider rendering and MP4 export.
- Do not add a provider SDK, environment secret, database table, migration, external network request or paid integration.

## Wider AVIDO expansion sequence
Human Studio is the first build, not the full product boundary. Future additive work should reuse existing studios and introduce only missing capabilities:
1. Human Studio — presenter preparation, authorised likeness workflows, then a consent-safe animation engine.
2. Video Production Studio — extend the existing Runway workflow only after server-side authorization, task ownership, spend limits and idempotency are proven.
3. AI Image Studio — connect an image engine only after cost, rights, provenance and safety controls are approved.
4. Fashion & Brand Studio — reuse Poster Studio and Product Innovation assets rather than creating duplicate design tools.
5. Advertising Studio — campaigns, formats, scripts, approved claims and export workflows.
6. Voice & Audio Studio — preserve browser voice tools and the existing owner-gated AVIDO voice route; keep KHESH signature voice separate.
7. Language & Translation Studio — captions, translation and dubbing with review of names, meaning and local language quality.
8. Animation Studio — motion graphics and character animation, with licensed assets and clear provenance.
9. Graphic Design Studio — expand the existing Poster Studio instead of replacing it.
10. Story & Storyboard Studio — reusable scripts, scene plans and shot lists.
11. Business Presentation Studio — proposals, product decks and branded presentations.
12. Education & Training Studio — explainers, learning videos and training materials.
13. Shared asset and campaign services — project organisation, media provenance, permissions, export and cost controls.

Each future module remains separately labelled PLANNED until implemented and tested. This roadmap is not a claim that those capabilities currently exist.

## Consent and media safety requirements for a future engine
Before any real-person animation or voice cloning is enabled:
- Capture and retain a clear, purpose-specific consent record with revocation handling.
- Verify that the person granting consent has authority over the face/voice asset.
- Restrict access to uploaded source media and generated outputs.
- Keep media private by default, with retention and deletion controls.
- Prevent impersonation, deceptive attribution and non-consensual intimate or harmful media.
- Keep generation jobs authenticated, owner/tenant-scoped, rate-limited, idempotent and auditable.
- Require explicit owner approval for any provider that can incur charges.
- Review commercial licences for model code, model weights, dependencies and voice assets separately.

## Build verification
- TypeScript strict mode is enabled.
- Existing CI runs `npm run build` for AVIDO changes on pull requests.
- This branch must pass the repository build before it is considered ready.
- A successful build proves compilation only; it does not prove talking-video generation, provider connectivity or production readiness.

## Release boundary
This branch is not production. Do not merge, deploy, enable providers, or incur provider spend without a separate owner decision after reviewing the draft PR and its checks.
