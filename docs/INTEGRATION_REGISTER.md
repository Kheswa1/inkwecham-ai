# INKWENATIVE App Integration Register

Updated: 2026-12-27
Status: STAGING PLAN — no production integrations have been activated by this register.

## 1. Objective

Connect the existing InkweCham applications through one governed administration and identity layer without replacing apps, merging databases blindly, or moving domain data into an unsafe shared store.

## 2. System roles

- InkweCham Projects & Trading (Pty) Ltd: legal owner and final approval authority.
- INKWENATIVE: owner/admin dashboard, app registry, approvals, audit visibility and operational status.
- INKWE: shared policy, identity integration, permissions and tool-control plane.
- KHESH: operator-facing assistant; it may request approved actions but cannot grant permissions or bypass approvals.
- IC AI CITY: shared experience/studio environment, not a second independent intelligence brain.
- Neutracore / NeuralCore: orchestration and governance services; exact production responsibilities and interfaces must be reconciled before connection.
- InkweCham Commerce: customer storefront, catalogue, contacts, suppliers, quotations, orders and delivery evidence.
- AVIDO: specialist creative/video workspace; generation providers, storage, costs and job evidence remain within its service boundary.
- BALA: separate municipal land-access application. It may later expose a narrowly scoped, read-only status link to INKWENATIVE; municipal lease and land data must remain isolated from Commerce.
- Toolbox: existing utility capabilities; connect through explicit tool contracts, not by copying tools into every app.

## 3. Existing assets discovered

| Asset | Evidence discovered | Current integration status |
|---|---|---|
| INKWENATIVE / IC AI CITY admin | Existing Floot project; project ID recorded in project continuity context | PRESENT; app-to-app API connection not verified |
| InkweCham Commerce foundation | GitHub repository `Kheswa1/inkwecham-ai`; staging branch `integration/inkwecham-ai-foundation`; Supabase SSR/client dependencies in package manifest | PRESENT IN SOURCE; live auth, RLS and production connection not verified |
| IC AI CITY web | GitHub repository `Kheswa1/IC-AI-CITY`; root Next.js 15 / React 19; Vercel project `ic-ai-city` found, deployment reported READY but project reported not live | SOURCE + HOSTING PROJECT PRESENT; public production availability not verified |
| AVIDO | GitHub repository `Kheswa1/video-generator`; Next.js 14 / React 18; Railway project/service found | SOURCE + HOSTING RESOURCE PRESENT; provider keys, storage, health and live generation not verified |
| NeuralCore | GitHub repository `Kheswa1/NeuralCore`; README describes semantic cache and provider governance | SOURCE PRESENT; production service and current contract not verified |
| BALA | Existing separate Floot project | PRESENT; API and access boundary not verified |
| Toolbox | Existing KHESH Toolbox work recorded in continuity context | PRESENT IN PRIOR WORK; service/API boundary not verified |

Repository and deployment discovery is not proof of a working app integration. Each connection requires authenticated health checks and a verified end-to-end test.

## 4. Required integration pattern

Use a central app registry and server-side adapters.

Each registered app should expose only:
- stable app ID and display name;
- environment-specific base URL stored server-side;
- health/status endpoint;
- supported capability manifest;
- authentication method and issuer/audience;
- permission scopes;
- version/build identifier;
- last successful health check;
- evidence/audit correlation ID.

Do not store provider secrets, service-role keys, or bearer tokens in browser code, public configuration, Git, or model prompts.

### Authentication

Preferred target: short-lived, audience-restricted service credentials issued by a central identity service, with app-specific scopes and rotation. Do not assume the existing Supabase projects share users or JWT issuers. First inspect each project's Auth configuration, RLS policies, ownership model, and session behavior. Use explicit per-app identity mapping until a shared identity design is proven.

### Authorization

All calls must be authorized server-side using user identity, tenant/organisation, app scope, action scope, and approval state. Default deny. KHESH and specialist apps may request actions but cannot elevate privileges.

### Data boundaries

- Commerce customer, supplier, product, quote, order and payment evidence stays in Commerce's governed data store.
- BALA municipal land, lease, and field data remains in BALA's isolated store.
- AVIDO media assets, prompts, provider job IDs, cost records and licensing metadata remain under AVIDO's domain controls.
- INKWENATIVE stores app registry, permissions/approvals and cross-app audit references, not copies of all domain records.
- Shared audit records should contain minimal metadata and correlation IDs; avoid copying personal data into central logs.

## 5. Staged connection sequence

### Stage 0 — Inventory (read-only)
- Confirm canonical repository, branch, commit, host project, runtime URL and owner for every app.
- Inspect existing APIs, auth, environment variable names (never values), database schemas, RLS and health endpoints.
- Identify duplicate or historical branches without deleting or merging them.
- Record VERIFIED / PRESENT IN SOURCE / DEMO / PLANNED / BLOCKED / UNKNOWN.

### Stage 1 — Registry in INKWENATIVE
- Add an app registry view with app ID, owner, purpose, environment, URL reference, status, version, health timestamp and capabilities.
- Store secrets only in the hosting platform's secret manager.
- Initial entries are metadata only; no remote actions.

### Stage 2 — Read-only adapters
- Add server-side health and capability-manifest adapters.
- Use short timeouts, safe retries, rate limits and strict response validation.
- Show UNKNOWN or OFFLINE on timeout; never infer healthy from a saved URL.
- Add correlation IDs and redact tokens/PII from logs.

### Stage 3 — Identity and scoped authorization
- Reconcile issuers and tenant mapping.
- Implement least-privilege service identity per app.
- Verify cross-tenant denial, expired-token denial, wrong-audience denial and revoked-scope denial.
- No shared service-role key.

### Stage 4 — KHESH tool routing
- Expose only allow-listed capabilities in each app's manifest.
- Separate read actions from write actions.
- Require owner confirmation for side effects, external messages, publishing, purchases, payments, production changes and data mutation.
- Use idempotency keys and durable evidence for permitted writes.

### Stage 5 — Controlled workflow tests
- Commerce: read product → draft quote → owner approval → test order in a sandbox; payment evidence and applicable deposit gates must be authoritative.
- AVIDO: create a no-cost/mock job first; then verify provider job state, asset storage, provenance and cost controls before real provider spend.
- BALA: read-only status handshake only; verify municipal tenant isolation and no Commerce data access.
- IC AI CITY / NeuralCore: verify one orchestration request with explicit trace and evidence, avoiding a second competing agent brain.

### Stage 6 — Release gate
No production deployment until all relevant builds, typechecks, unit tests, security/RLS checks, integration tests, mobile/web checks and owner acceptance pass. Existing production remains unchanged until separately approved.

## 6. Mandatory acceptance criteria

1. INKWENATIVE can display each app's verified health and capability state.
2. A failed or unauthenticated check is shown as UNKNOWN/BLOCKED, never ONLINE.
3. A user cannot access another organisation's records through an app adapter.
4. KHESH cannot call unregistered tools or invent capabilities.
5. Read-only checks create no business-record mutations.
6. Write actions require explicit authorization and approval, idempotency and audit evidence.
7. BALA remains isolated from Commerce customer and financial data.
8. AVIDO provider spend is disabled until a cost ceiling and owner approval are configured.
9. No secret appears in client bundles, Git history, prompts or logs.
10. Every claimed integration is backed by a timestamped end-to-end test.

## 7. Immediate next engineering tasks

1. Inspect the INKWENATIVE and Commerce app-registry/UI source on the existing staging branch.
2. Inspect Supabase project identity, Auth configuration, schema and RLS without changing data.
3. Inspect IC AI CITY Vercel build/deployment and its server-side API boundary.
4. Inspect AVIDO Railway service configuration and health route without reading secret values.
5. Define one versioned app-manifest contract and implement a read-only adapter in staging.
6. Add tests for offline, unauthorized, stale manifest, wrong tenant and provider timeout cases.

## 8. Change-control record

- This register is documentation committed only to `integration/inkwecham-ai-foundation`.
- No app source was copied or replaced.
- No Supabase schema, user, business record, secret, provider configuration or production deployment was changed.
- The repository's preservation rules and owner approval gates remain authoritative.

## 9. Implementation status — 27 Dec 2026

### Registry foundation
- Added `lib/system/registry.ts` and authenticated `GET /api/registry`.
- Registry access is owner-allowlisted through server-only `INKWENATIVE_OWNER_USER_IDS`.
- The endpoint fails closed if the allowlist is missing or the user is not on it.
- This is an inventory endpoint only. It does not perform remote health checks or enable app capabilities.
- Health and integration remain UNKNOWN unless there is current test evidence.

### IC AI CITY
- Vercel project exists and has READY preview deployments.
- Vercel reports `live=false`; production availability is not verified.
- No cross-app authentication or service handshake has been verified.

### AVIDO
- Existing Railway production service is OFFLINE. Its latest deployment FAILED because the configured `/video-generator` root directory was not present on the deployed `main` branch.
- Railway source selection for `integration/inkwecham-ai-foundation` is STAGED for review only. It has not been accepted or deployed.
- Railway reports no configured service variables.
- Generation and task-polling routes now fail closed unless `AVIDO_GENERATION_ENABLED=true`. This is a kill switch, not authentication; the flag must remain false until owner authorization, spend ceiling, idempotency and audit controls are implemented.
- Runway provider credentials have not been configured or tested.

### Remaining verification blockers
- Supabase Auth, schema and RLS review remains incomplete because the existing linked Supabase connection is not currently accessible.
- The owner allowlist has not been configured; the registry endpoint is therefore not yet operational.
- No build, typecheck or end-to-end test has been run against these latest source changes.
- No production deployment, database mutation, provider call or paid generation was performed.
