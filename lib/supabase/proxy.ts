import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return response;
  const supabase = createServerClient(url, key, { cookies: {
    getAll: () => request.cookies.getAll(),
    setAll(values) {
      values.forEach(({name,value}) => request.cookies.set(name,value));
      response = NextResponse.next({ request });
      values.forEach(({name,value,options}) => response.cookies.set(name,value,options));
    }
  }});
  const { data } = await supabase.auth.getClaims();
  const protectedRoute = request.nextUrl.pathname.startsWith("/workspace") || request.nextUrl.pathname.startsWith("/founder");
  if (protectedRoute && !data?.claims) {
    const target = request.nextUrl.clone(); target.pathname = "/auth/login"; target.search = ""; target.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(target);
  }
  return response;
}
