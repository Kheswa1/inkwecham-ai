import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
function safeNext(value:string|null){return value && value.startsWith("/") && !value.startsWith("//") && !value.includes("\\") ? value : "/workspace";}
export async function GET(request:Request){const url=new URL(request.url);const code=url.searchParams.get("code");const destination=safeNext(url.searchParams.get("next"));if(code){const supabase=await createClient();const{error}=await supabase.auth.exchangeCodeForSession(code);if(error){const fail=new URL("/auth/login",url.origin);fail.searchParams.set("error","recovery_link_invalid");return NextResponse.redirect(fail);}}return NextResponse.redirect(new URL(destination,url.origin));}
