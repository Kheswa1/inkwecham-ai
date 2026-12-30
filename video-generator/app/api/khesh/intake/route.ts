import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Read-only KHESH -> AVIDO bridge.
 * Identity is verified with Supabase Auth and ai_tasks RLS enforces
 * active organisation membership. No service-role key or provider is used.
 */
export async function GET(request: Request) {
  const authorization = request.headers.get("authorization") || "";
  const token = authorization.match(/^Bearer\\s+(.+)$/i)?.[1]?.trim();
  if (!token) {
    return NextResponse.json({ ok: false, error: "UNAUTHORIZED" }, { status: 401 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.json(
      { ok: false, error: "SUPABASE_NOT_CONFIGURED" },
      { status: 503 },
    );
  }

  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: { user }, error: authError } = await supabase.auth.getUser(token);
  if (authError || !user) {
    return NextResponse.json({ ok: false, error: "UNAUTHORIZED" }, { status: 401 });
  }

  const query = new URLSearchParams({
    select: "id,organization_id,requested_by,task_type,status,input_snapshot,ai_output,created_at",
    task_type: "eq.KHESH_AVIDO_CREATIVE",
    order: "created_at.desc",
    limit: "50",
  });

  const response = await fetch(
    `${supabaseUrl.replace(/\\/$/, "")}/rest/v1/ai_tasks?${query.toString()}`,
    {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      cache: "no-store",
    },
  );

  if (!response.ok) {
    // Do not expose PostgREST details or organisation data in error responses.
    return NextResponse.json(
      { ok: false, error: response.status === 401 || response.status === 403
        ? "AVIDO_INBOX_ACCESS_DENIED"
        : "AVIDO_INBOX_UNAVAILABLE" },
      { status: response.status === 401 || response.status === 403 ? response.status : 503 },
    );
  }

  const tasks = await response.json();
  if (!Array.isArray(tasks)) {
    return NextResponse.json({ ok: false, error: "AVIDO_INBOX_RESPONSE_INVALID" }, { status: 502 });
  }

  return NextResponse.json(
    { ok: true, source: "shared_ai_tasks", reality: "STORED", execution: "INTAKE_ONLY", tasks },
    { headers: { "Cache-Control": "private, no-store, max-age=0" } },
  );
}
