"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
function safeNext(value:string|null){return value && value.startsWith("/") && !value.startsWith("//") && !value.includes("\\") ? value : "/workspace";}
export default function LoginForm(){
 const router=useRouter(); const params=useSearchParams(); const next=safeNext(params.get("next"));
 const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [error,setError]=useState(""); const [loading,setLoading]=useState(false);
 async function submit(event:React.FormEvent<HTMLFormElement>){event.preventDefault();setLoading(true);setError("");try{const {error}=await createClient().auth.signInWithPassword({email,password});if(error)throw error;router.replace(next);router.refresh();}catch(e){setError(e instanceof Error?e.message:"Sign-in failed.");setLoading(false);}}
 return <form onSubmit={submit} style={{marginTop:24}}>
  <div className="field"><label htmlFor="email">Email</label><input id="email" type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></div>
  <div className="field">
   <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:12}}>
    <label htmlFor="password">Password</label>
    <Link href="/auth/forgot-password" style={{fontSize:13,fontWeight:700,color:"var(--navy)",textDecoration:"underline",textUnderlineOffset:3}}>Forgot password?</Link>
   </div>
   <input id="password" type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/>
  </div>
  {error&&<p className="form-error" role="alert">{error}</p>}
  <button className="btn" style={{width:"100%",justifyContent:"center",marginTop:12}} disabled={loading}>{loading?"Signing in…":"Sign in securely"}</button>
  <p className="muted" style={{marginTop:16}}>Password recovery sends a secure, time-limited link to your account email.</p>
  <p className="muted">Passkey support is a pending WebAuthn implementation, not yet enabled.</p>
 </form>
}
