# INKWENATIVE / INKWE Continuity — InkweCham AI Repository

This repository is one part of the wider INKWENATIVE / INKWE project portfolio. Consolidation must preserve project identity, existing code, data boundaries and branch history. This is an additive integration, not a replacement build.

## Ecosystem structure
- **InkweCham Projects & Trading (Pty) Ltd** — legal business owner.
- **INKWENATIVE** — owner/admin foundation and continuity umbrella.
- **INKWE** — shared intelligence, governance and control plane.
- **KHESH** — conversational coordinator and operator-facing assistant.
- **IC AI CITY Studio** — experience/studio environment, not a separate AI brain.
- **InkweCham Commerce** — customer storefront and commercial operations.

## Existing projects to preserve and integrate
1. **InkweCham storefront and product catalogue** — existing product presentation and product records, including Our Roots Run Deep and the INKWECHAM MENTOR Luxury Edition Tee. Product prices, descriptions, production lead times and deposit terms remain product-specific.
2. **ChamAI / KHESH workspace** — conversational assistant, workspace navigation, voice interaction and business support. Demo responses remain labelled DEMO until a real model/provider is configured and tested.
3. **KHESH execution boundary** — authenticated server-side execution adapter, authorization, fail-closed provider handling, durable audit evidence and human approval gates. No provider credentials in client code.
4. **INKWENATIVE Admin Centre / IC AI CITY** — owner administration, project visibility, capability controls, tasks, history and approvals.
5. **Supplier and contact connections** — supplier directory, customer/contact records, send/receive communication workflow, explicit connection permissions and message history.
6. **Quote, Order and Cash Control** — offline-first quoting, cost/selling/transport calculations, margin/loss warning, deposits, WhatsApp-ready quote copy and order states Paid / Part Paid / Not Paid. Cleared payment evidence is required before a payment state is authoritative.
7. **Documents, analysis and opportunity tools** — document handling, Generate / Check / Analyse / Camera, lead/job/tender research, suppliers, tasks and history.
8. **Video Generator** — preserve nested video-generator source and video-generator-v1 branch as a specialist creative capability; inspect before migration.
9. **BALA** — separate municipal land-access prototype for already-leased municipal land, beginning with Nketoana. Keep it separate from InkweCham Commerce and this repository unless a later explicit integration plan calls for a secure link.

## Branch/source lineage
- main: governance, continuity documents and nested video-generator source.
- feature/inkwecham-ai-workspace-voice: workspace and voice application source.
- rebuild/issue-13-khesh-boundary: KHESH execution-boundary rebuild.
- video-generator-v1: historical video-generator branch.
- integration/inkwecham-ai-foundation: additive staging branch for the reconciled foundation.

## Integration rules
- Inspect source files and commit ancestry before copying or replacing code.
- Preserve original branches and commit history.
- Resolve overlapping app/auth/Supabase files deliberately; do not merge either source branch blindly.
- Reconcile dependency versions and lockfiles; pin versions.
- Preserve the existing product catalogue and product-specific commercial terms.
- Keep INKWE governance/approval central across tools and specialist workspaces.
- No production deployment or real provider execution until build, typecheck, security, database/RLS and end-to-end tests pass.
- Mark each capability VERIFIED, PRESENT IN SOURCE, DEMO, PLANNED, BLOCKED or UNKNOWN. Never describe a planned integration as working.

## Known verification gates
- Real ChamAI model/provider response and server-side secret handling.
- Supabase login, recovery flow, session refresh, ownership and RLS.
- WebAuthn passkey registration and authentication (not merely a button).
- KHESH request validation, provider-response validation, audit-write reliability, idempotency and authorization.
- Supplier/contact permission model and secure message send/receive.
- Quote/order persistence and offline synchronization strategy.
- Product catalogue migration and product-specific pricing/deposit terms.
- Video-generator dependency, storage and provider configuration.
- Automated tests and laptop/mobile end-to-end acceptance.
