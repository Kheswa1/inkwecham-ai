"use client";
import {useEffect,useMemo,useRef,useState} from "react";
type Message={role:"assistant"|"user";text:string};
export default function KheshChat(){
 const[messages,setMessages]=useState<Message[]>([{role:"assistant",text:"Welcome. I am KHESH, coordinating the InkweCham workspace. What business task should we work on?"}]);
 const[input,setInput]=useState(""); const[voices,setVoices]=useState<SpeechSynthesisVoice[]>([]);
 const[speaking,setSpeaking]=useState(false); const[voiceStatus,setVoiceStatus]=useState("Signature voice is disabled pending owner approval.");
 const audioRef=useRef<HTMLAudioElement|null>(null); const audioUrlRef=useRef<string|null>(null);
 useEffect(()=>{if(!("speechSynthesis" in window))return;const load=()=>setVoices(window.speechSynthesis.getVoices());load();window.speechSynthesis.addEventListener("voiceschanged",load);return()=>window.speechSynthesis.removeEventListener("voiceschanged",load);},[]);
 useEffect(()=>()=>{audioRef.current?.pause();if(audioUrlRef.current)URL.revokeObjectURL(audioUrlRef.current);window.speechSynthesis?.cancel();},[]);
 const voice=useMemo(()=>voices.find(v=>/en-ZA|en-GB/i.test(v.lang))??voices[0],[voices]);
 async function speak(text:string){
  if(speaking){audioRef.current?.pause();audioRef.current=null;window.speechSynthesis?.cancel();setSpeaking(false);setVoiceStatus("Speech stopped.");return;}
  setSpeaking(true);setVoiceStatus("Connecting to KHESH signature voice…");
  try{
   const response=await fetch("/api/voice/speak",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({text})});
   if(!response.ok){const data=await response.json().catch(()=>({}));const messages:Record<string,string>={UNAUTHORIZED:"Sign in again to use the signature voice.",VOICE_ACCESS_NOT_ALLOWED:"This account is not approved for owner voice access.",VOICE_GENERATION_DISABLED:"KHESH signature voice is disabled until the owner approves it.",VOICE_PROVIDER_NOT_CONFIGURED:"ElevenLabs is not configured on this deployment yet.",VOICE_PROVIDER_RATE_LIMITED:"Voice provider rate limit reached."};throw new Error(messages[data.error]??"KHESH signature voice is unavailable.");}
   const blob=await response.blob();if(audioUrlRef.current)URL.revokeObjectURL(audioUrlRef.current);const url=URL.createObjectURL(blob);audioUrlRef.current=url;
   const audio=new Audio(url);audioRef.current=audio;audio.onended=()=>{setSpeaking(false);setVoiceStatus("KHESH signature voice · ElevenLabs");};audio.onerror=()=>{setSpeaking(false);setVoiceStatus("Audio playback failed on this device.");};await audio.play();setVoiceStatus("KHESH signature voice · ElevenLabs");
  }catch(error){setSpeaking(false);setVoiceStatus(error instanceof Error?error.message:"Voice playback failed.");}
 }
 function speakLocal(text:string){if(!("speechSynthesis" in window)){setVoiceStatus("Device speech is not supported.");return;}window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);if(voice)u.voice=voice;u.rate=.98;u.onstart=()=>setSpeaking(true);u.onend=()=>setSpeaking(false);u.onerror=()=>setSpeaking(false);setVoiceStatus("Local device preview · not ElevenLabs.");window.speechSynthesis.speak(u);}
 function send(e:React.FormEvent<HTMLFormElement>){e.preventDefault();const text=input.trim();if(!text)return;setMessages(old=>[...old,{role:"user",text},{role:"assistant",text:"This is a DEMO response. The live AI provider is not connected yet, so I have not performed an action or changed any business records. I can help structure this task while the secure model connection is completed."}]);setInput("");}
 return <section className="panel" style={{display:"flex",flexDirection:"column",minHeight:430}}>
  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10}}><div><div className="eyebrow">KHESH · CHAMAI</div><h2 style={{marginBottom:2}}>Business assistant</h2><p className="muted" style={{marginTop:0}}>Live AI connection pending · Signature voice is owner-gated and disabled by default</p></div><span className="pill">DEMO MODE</span></div>
  <div style={{display:"grid",gap:12,margin:"18px 0",maxHeight:290,overflowY:"auto"}}>{messages.map((m,i)=><div key={i} style={{marginLeft:m.role==="user"?28:0,marginRight:m.role==="assistant"?28:0,padding:14,borderRadius:14,background:m.role==="user"?"#eaf3f8":"#f6f2e8",border:"1px solid var(--line)"}}><div className="eyebrow" style={{letterSpacing:".12em"}}>{m.role==="user"?"YOU":"KHESH"}</div><p style={{lineHeight:1.65,margin:"7px 0 0",fontSize:14}}>{m.text}</p>{m.role==="assistant"&&<div style={{display:"flex",gap:8,flexWrap:"wrap",marginTop:10}}><button type="button" className="btn alt" style={{padding:"7px 11px",fontSize:12}} onClick={()=>void speak(m.text)}>{speaking?"Stop voice":"KHESH voice"}</button><button type="button" className="btn alt" style={{padding:"7px 11px",fontSize:12}} onClick={()=>speakLocal(m.text)}>Device preview</button></div>}</div>)}</div>
  <form onSubmit={send} style={{marginTop:"auto",display:"grid",gap:10}}><textarea aria-label="Message KHESH" value={input} onChange={e=>setInput(e.target.value)} placeholder="Describe the task you want KHESH to help with…" rows={3} style={{width:"100%",border:"1px solid var(--line)",borderRadius:12,padding:12,background:"white",color:"var(--ink)"}}/><button className="btn" type="submit" style={{justifyContent:"center"}}>Send message</button></form>
  <p className="muted" aria-live="polite" style={{marginBottom:0}}>{voiceStatus}</p><p className="muted" style={{marginBottom:0}}>Demo chat only: messages are not sent to a model, saved to a database, or sent to suppliers/customers.</p>
 </section>;
}
