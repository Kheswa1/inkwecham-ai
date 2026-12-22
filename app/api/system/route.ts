import {randomUUID} from "node:crypto";
import {createClient} from "@/lib/supabase/server";
import {AuthorizedSystemAdapterImpl} from "@/lib/system/adapter";
function isRecord(v:unknown):v is Record<string,unknown>{return typeof v==="object"&&v!==null&&!Array.isArray(v)}
export async function POST(request:Request){
 const supabase=await createClient();const{data:{user}}=await supabase.auth.getUser();if(!user)return Response.json({ok:false,error:"UNAUTHORIZED"},{status:401});
 const raw=await request.text();if(raw.length>16000)return Response.json({ok:false,error:"REQUEST_TOO_LARGE"},{status:413});let body:unknown;try{body=JSON.parse(raw);}catch{return Response.json({ok:false,error:"INVALID_JSON"},{status:400});}
 if(!isRecord(body)||typeof body.action!=="string"||body.action.trim().length<1||body.action.length>100||!(body.input===undefined||isRecord(body.input)))return Response.json({ok:false,error:"INVALID_REQUEST"},{status:400});
 const requestId=randomUUID();const action=body.action.trim();const input=(body.input??{}) as Record<string,unknown>;
 const initial=await supabase.from("khesh_execution_audit").insert({request_id:requestId,actor_id:user.id,action,event_type:"requested",status:"requested",evidence_kind:"stored",source:"khesh-api",result:null,error:null});
 if(initial.error)return Response.json({ok:false,error:"AUDIT_UNAVAILABLE",requestId},{status:503});
 const result=await new AuthorizedSystemAdapterImpl().execute({action,input,actorId:user.id,requestId});const evidence=result.evidence[0];
 const finalEvent=await supabase.from("khesh_execution_audit").insert({request_id:requestId,actor_id:user.id,action,event_type:result.ok?"completed":"failed",status:result.ok?"completed":"failed",evidence_kind:evidence?.kind??"stored",source:evidence?.source??"khesh-system-boundary",result:result.result,error:result.error??null});
 if(finalEvent.error)return Response.json({ok:false,error:"AUDIT_FINALIZATION_FAILED",requestId,executionOutcome:result.ok?"provider_returned_success":"provider_failed"},{status:503});
 return Response.json(result,{status:result.ok?200:502});
}
