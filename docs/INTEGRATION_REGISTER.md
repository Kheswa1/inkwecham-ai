# INKWENATIVE App Integration Register

Updated: 2026-12-27
Status: STAGING PLAN — no production integrations activated.

## System roles
- InkweCham Projects & Trading (Pty) Ltd: legal owner and final approval authority.
- INKWENATIVE: owner administration, app registry, approvals and operational oversight.
- INKWE: policy, identity integration, permissions and execution control plane.
- KHESH: operator-facing coordinator; may request approved actions but cannot grant permissions.
- IC AI CITY: shared workspace/studio experience, not a competing independent agent brain.
- InkweCham Commerce: customer storefront, products, suppliers, quotations, orders and delivery evidence.
- AVIDO: product innovation and creative production workspace.
- NeuralCore: proposed semantic cache, provider routing and cost governance; production contract not verified.
- BALA: separate municipal land-access and field-reporting application; municipal data remains isolated.
- KHESH Toolbox: existing utilities exposed through explicit tool contracts.

## Integration principles
- Preserve existing applications, repositories, databases, deployments and user history.
- Use server-side adapters and least-privilege app-specific authorization.
- Never assume Supabase projects share users, JWT issuers or tenant boundaries.
- Keep Commerce customer/commercial records in Commerce; AVIDO media and provider jobs in AVIDO; BALA municipal records isolated.
- INKWENATIVE stores registry, approval metadata and minimal audit references, not copies of every domain record.
- Read-only capabilities must be separate from write capabilities.
- Owner approval is required for publishing, purchases, payments, supplier orders, production commitments and other consequential writes.
- No secrets in Git, browser bundles, public environment variables or prompts.

## Current source and hosting evidence
| App | Evidence | Honest status |
|---|---|---|
| INKWENATIVE | Existing Floot project | Project present; runtime and authenticated access not verified |
| Commerce | `Kheswa1/inkwecham-ai`, main branch | Source present; production auth/RLS not verified |
| IC AI CITY | `Kheswa1/IC-AI-CITY`; Vercel project discovered | Production availability not verified |
| AVIDO | Existing `video-generator/` workspace in Commerce repository | Source present; Railway service previously observed OFFLINE; no live health recheck |
| NeuralCore | `Kheswa1/NeuralCore` | Source present; service contract not verified |
| BALA | Existing separate Floot project | Project present; cross-app access blocked pending isolation review |
| Toolbox | Existing KHESH utility work | Prior work present; API boundary not verified |

## Release sequence
0. Read-only inventory and source/hosting reconciliation.
1. Owner-only app registry, with no implied health status.
2. Read-only app health and capability adapters with timeouts and evidence.
3. Identity, tenant mapping and least-privilege authorization.
4. KHESH allow-listed tool routing, separating read and write operations.
5. No-cost/mock workflow tests, followed by explicitly approved controlled workflows.
6. Production release only after build, typecheck, tests, security/RLS review, integration tests, mobile checks and owner acceptance.

## Mandatory boundaries
- BALA remains isolated from Commerce customers, orders and financial records.
- AVIDO provider spend remains disabled until owner authorization, explicit approval, spend ceiling, rate limiting, idempotency and audit are verified.
- A source repository, deployment record or saved URL is not proof of live health.
- A generated concept is not a verified product, and an approved concept is not automatically a Commerce listing.

## Change record
- This register is documentation for the reconciled staging branch based on current `main`.
- No database schema, business record, secret, provider configuration or production deployment is changed by this branch.
