import { createClient } from "@/lib/supabase/server";
import { APP_REGISTRY, APP_REGISTRY_VERSION } from "@/lib/system/registry";

function ownerIds(): Set<string> {
  return new Set(
    (process.env.INKWENATIVE_OWNER_USER_IDS ?? "")
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean)
  );
}

/** Owner-only inventory endpoint. It does not report live health or enable capabilities. */
export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user }, error } = await supabase.auth.getUser();

    if (error || !user) {
      return Response.json(
        { ok: false, error: "UNAUTHORIZED" },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }

    const allowedOwners = ownerIds();
    if (allowedOwners.size === 0) {
      return Response.json(
        { ok: false, error: "OWNER_ALLOWLIST_NOT_CONFIGURED" },
        { status: 503, headers: { "Cache-Control": "no-store" } }
      );
    }

    if (!allowedOwners.has(user.id)) {
      return Response.json(
        { ok: false, error: "FORBIDDEN" },
        { status: 403, headers: { "Cache-Control": "no-store" } }
      );
    }

    return Response.json(
      {
        ok: true,
        registryVersion: APP_REGISTRY_VERSION,
        generatedAt: new Date().toISOString(),
        mode: "inventory_only",
        apps: APP_REGISTRY
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    // Missing Supabase configuration or auth infrastructure must fail closed.
    return Response.json(
      { ok: false, error: "AUTH_SERVICE_UNAVAILABLE" },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
