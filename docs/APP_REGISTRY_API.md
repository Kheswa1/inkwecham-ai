# App Registry API — staging

Status: implemented as an owner-gated, read-only inventory endpoint. No remote app health checks or app capabilities are enabled.

## Endpoint

`GET /api/registry`

Authentication:
- Requires a valid Supabase user session.
- Requires that the authenticated user's UUID is in the server-only `INKWENATIVE_OWNER_USER_IDS` environment variable (comma-separated UUIDs).
- Missing owner allowlist fails closed with HTTP 503.
- Non-owner receives HTTP 403.
- Unauthenticated requests receive HTTP 401.

## Response semantics

- `presence` describes source/project evidence only.
- `integration` remains UNKNOWN until an authenticated, scoped handshake passes.
- `health` remains UNKNOWN until a live health check passes.
- `plannedCapabilities` are proposals only.
- `enabledCapabilities` remains empty until each capability has an approved contract and end-to-end test.
- `lastSuccessfulCheck` remains null until a real health check is implemented and verified.
- BALA is BLOCKED from cross-app integration pending a separate municipal tenant and data-boundary review.

## Security and deployment

- No provider secrets or service-role keys are used by this endpoint.
- Do not add the owner UUID allowlist to a `NEXT_PUBLIC_*` variable.
- Do not configure this variable in production until the owner has reviewed the deployment and access policy.
- This endpoint is a staging inventory only. It does not connect apps or change business data.
