# App Registry API — staging

Status: owner-gated, read-only inventory source. No remote app health checks or app capabilities are enabled.

## Endpoint
`GET /api/registry`

- Requires a valid Supabase user session.
- Requires the authenticated user's UUID in the server-only `INKWENATIVE_OWNER_USER_IDS` environment variable (comma-separated UUIDs).
- Unauthenticated: HTTP 401.
- Missing allowlist: HTTP 503.
- Authenticated non-owner: HTTP 403.
- Successful response: static inventory only, with `Cache-Control: no-store`.

## Response semantics
- Presence describes source/project evidence only.
- Integration and health remain UNKNOWN unless current authenticated checks pass.
- Planned capabilities are proposals; enabled capabilities remain empty.
- A saved URL, repository or successful build is not proof of a live app.
- BALA remains blocked from cross-app integration pending a separate municipal tenant and data-boundary review.

## Security
- No provider secrets or service-role keys are used.
- Never place the owner allowlist in a `NEXT_PUBLIC_*` variable.
- Do not configure the allowlist in production until the owner reviews the deployment and access policy.
- This endpoint does not connect apps or mutate business data.
