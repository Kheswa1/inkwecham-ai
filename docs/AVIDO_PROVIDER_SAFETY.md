# AVIDO provider safety gate

Status: staging source change only. No Railway deployment has been triggered.

The generation and task-polling routes now fail closed unless `AVIDO_GENERATION_ENABLED=true`. The example configuration sets this to `false`.

This flag is only a final kill switch. It is NOT authentication and must not be enabled until all of the following are implemented and tested:

1. Authenticated owner identity or a narrowly scoped service-to-service identity.
2. Server-side authorization for create and poll actions.
3. Explicit owner approval for real provider spend.
4. A hard spend ceiling, rate limit and idempotency control.
5. Secure storage of `RUNWAYML_API_SECRET` in Railway's secret manager.
6. A successful no-cost/mock workflow and verified audit evidence.

The Runway client is now initialized lazily, so importing the route does not throw just because the provider key is absent. No provider call occurs while the kill switch is false.

Do not set the flag to true merely to make the UI appear operational.
