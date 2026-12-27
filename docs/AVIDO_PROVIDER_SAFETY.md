# AVIDO provider safety gate

Status: staging source change only. No Railway deployment or provider call is authorised by this change.

Both provider creation and task polling fail closed unless `AVIDO_GENERATION_ENABLED=true`. The example configuration keeps this value false. This flag is a kill switch, not authentication.

Do not enable provider access until all of the following are implemented and tested:

1. Authenticated owner identity or narrowly scoped service-to-service identity.
2. Server-side authorization for create and poll actions.
3. Explicit owner approval for provider spend.
4. Hard spend ceiling, rate limit and idempotency control.
5. Provider credentials stored only in the hosting secret manager.
6. No-cost/mock workflow and auditable job evidence.

The Runway client is lazily initialized so importing the route does not require a configured provider key. The disabled routes make no provider call.

Task polling is also disabled by default. Re-enable it only with an authorization design that prevents arbitrary task-ID lookup and confirms the task belongs to the authorized owner or tenant.
