'use client';

import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { getSupabaseBrowserClient } from '@/lib/supabase-browser';
import PosterStudio from './poster-studio';

type Workspace = 'image' | 'design' | 'script' | 'voice' | 'gif';

const labels: Record<Workspace, string> = {
  image: 'Images', design: 'Posters & graphics', script: 'Scripts', voice: 'Voice & audio', gif: 'GIF maker',
};

function saveTextFile(name: string, value: string) {
  const blob = new Blob([value], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url; link.download = name; link.click();
  URL.revokeObjectURL(url);
}

function palette332() {
  const bytes: number[] = [];
  for (let i = 0; i < 256; i++) {
    const r = (i >> 5) & 7, g = (i >> 2) & 7, b = i & 3;
    bytes.push(Math.round(r * 255 / 7), Math.round(g * 255 / 7), Math.round(b * 255 / 3));
  }
  return bytes;
}

function encodeLzw(indices: Uint8Array) {
  const CLEAR = 256, END = 257;
  let codeSize = 9, nextCode = 258;
  let dict = new Map<string, number>();
  let accumulator = 0, bits = 0;
  const bytes: number[] = [];
  const writeCode = (code: number) => {
    accumulator |= code << bits;
    bits += codeSize;
    while (bits >= 8) { bytes.push(accumulator & 255); accumulator >>>= 8; bits -= 8; }
  };
  const reset = () => { dict = new Map(); codeSize = 9; nextCode = 258; };
  writeCode(CLEAR);
  let prefix = indices[0] ?? 0;
  for (let i = 1; i < indices.length; i++) {
    const value = indices[i];
    const key = prefix + ',' + value;
    const found = dict.get(key);
    if (found !== undefined) { prefix = found; continue; }
    writeCode(prefix);
    if (nextCode < 4096) {
      dict.set(key, nextCode++);
      // The decoder adds each dictionary entry one code later than the encoder.
      // Grow the code width one slot later so GIF readers stay bit-aligned.
      if (nextCode === (1 << codeSize) + 1 && codeSize < 12) codeSize++;
    } else {
      writeCode(CLEAR); reset();
    }
    prefix = value;
  }
  writeCode(prefix); writeCode(END);
  if (bits > 0) bytes.push(accumulator & 255);
  return bytes;
}

function encodeGif(frames: Uint8Array[], width: number, height: number, delayMs: number) {
  const out: number[] = [];
  const ascii = (s: string) => { for (let i = 0; i < s.length; i++) out.push(s.charCodeAt(i)); };
  const word = (n: number) => { out.push(n & 255, (n >> 8) & 255); };
  const blocks = (data: number[]) => {
    for (let i = 0; i < data.length; i += 255) {
      const chunk = data.slice(i, i + 255); out.push(chunk.length, ...chunk);
    }
    out.push(0);
  };
  ascii('GIF89a'); word(width); word(height); out.push(0xF7, 0, 0);
  out.push(...palette332());
  out.push(0x21, 0xFF, 11); ascii('NETSCAPE2.0'); out.push(3, 1, 0, 0, 0);
  const delay = Math.max(2, Math.round(delayMs / 10));
  for (const frame of frames) {
    out.push(0x21, 0xF9, 4, 0); word(delay); out.push(0, 0);
    out.push(0x2C); word(0); word(0); word(width); word(height); out.push(0);
    out.push(8);
    blocks(encodeLzw(frame));
  }
  out.push(0x3B);
  return new Blob([new Uint8Array(out)], { type: 'image/gif' });
}

function ScriptStudio() {
  const [brand, setBrand] = useState('InkweCham');
  const [product, setProduct] = useState('Our Roots Run Deep T-shirt');
  const [platform, setPlatform] = useState('TikTok / Reels');
  const [duration, setDuration] = useState('30 seconds');
  const [angle, setAngle] = useState('Local pride and building jobs');
  const [script, setScript] = useState('');
  const build = () => setScript(
    'TITLE: ' + brand + ' — ' + product + '\nPLATFORM: ' + platform + ' · ' + duration + '\n\n' +
    'HOOK (0–3 sec)\n' + '“' + angle + '.”\n\n' +
    'SCENE 1 — THE OPENING\nShow the product clearly. Use a close-up and natural light.\n' +
    'VOICEOVER: “This is ' + product + ' from ' + brand + '.”\n\n' +
    'SCENE 2 — THE PROOF\nShow the material, detail, fit or real use. Keep every claim factual.\n' +
    'VOICEOVER: “Real quality. Real work. Real delivery.”\n\n' +
    'SCENE 3 — THE OFFER\nShow the product from the front and back. Add the confirmed price and sizes on screen.\n' +
    'VOICEOVER: “Message ' + brand + ' to ask about availability.”\n\n' +
    'CALL TO ACTION\n“Follow ' + brand + ' and enquire today.”\n\n' +
    'PRODUCTION NOTES\nVertical 9:16 · Clear product shots · Captions on · Use only verified prices, stock and claims.'
  );
  return <div className="tool-grid">
    <section className="tool-panel">
      <span className="tool-kicker">LOCAL SCRIPT BUILDER</span><h2>Plan the story before filming.</h2>
      <p className="tool-muted">Build a structured first draft for a product advert or social video. This is a local template, not an AI-generated script service.</p>
      <label>Brand / business<input value={brand} onChange={e => setBrand(e.target.value)} /></label>
      <label>Product or subject<input value={product} onChange={e => setProduct(e.target.value)} /></label>
      <div className="tool-two">
        <label>Platform<select value={platform} onChange={e => setPlatform(e.target.value)}><option>TikTok / Reels</option><option>YouTube</option><option>Facebook</option><option>WhatsApp Status</option></select></label>
        <label>Length<select value={duration} onChange={e => setDuration(e.target.value)}><option>15 seconds</option><option>30 seconds</option><option>60 seconds</option><option>90 seconds</option></select></label>
      </div>
      <label>Main message<input value={angle} onChange={e => setAngle(e.target.value)} /></label>
      <button className="tool-primary" onClick={build}>Build script draft</button>
    </section>
    <section className="tool-panel">
      <div className="tool-head"><div><span className="tool-kicker">SCRIPT DRAFT</span><h3>Your production copy</h3></div><span className="tool-state">LOCAL</span></div>
      <textarea className="script-output" value={script} onChange={e => setScript(e.target.value)} placeholder="Your script draft will appear here. You can edit it before saving." />
      <div className="tool-actions">
        <button className="tool-secondary" disabled={!script} onClick={() => navigator.clipboard?.writeText(script)}>Copy script</button>
        <button className="tool-secondary" disabled={!script} onClick={() => saveTextFile('avido-video-script.txt', script)}>Save .txt</button>
      </div>
    </section>
  </div>;
}

function VoiceStudio() {
  const [text, setText] = useState('Welcome to InkweCham. Real checked. Real delivered.');
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceURI, setVoiceURI] = useState('');
  const [rate, setRate] = useState(1);
  const [audioUrl, setAudioUrl] = useState('');
  const [audioName, setAudioName] = useState('khesh-signature-voice.mp3');
  const [supported, setSupported] = useState(false);
  const [accessToken, setAccessToken] = useState('');
  const [authReady, setAuthReady] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMessage, setAuthMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState('Sign in with your approved InkweCham account to generate a signature voiceover.');
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);

  useEffect(() => {
    const available = 'speechSynthesis' in window;
    setSupported(available);
    if (available) {
      const load = () => setVoices(window.speechSynthesis.getVoices());
      load(); window.speechSynthesis.addEventListener('voiceschanged', load);
      return () => window.speechSynthesis.removeEventListener('voiceschanged', load);
    }
  }, []);

  useEffect(() => {
    if (!supabase) { setAuthReady(true); setAuthMessage('Supabase sign-in is not configured for this AVIDO deployment.'); return; }
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active) { setAccessToken(data.session?.access_token ?? ''); setAuthReady(true); }
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setAccessToken(session?.access_token ?? '');
      setPassword('');
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, [supabase]);

  useEffect(() => () => { if (audioUrl) URL.revokeObjectURL(audioUrl); }, [audioUrl]);
  const selectedVoice = voices.find(v => v.voiceURI === voiceURI);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setAuthMessage('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setAuthMessage(error.message);
    else setAuthMessage('Signed in. Checking voice permissions…');
  }

  async function generateVoice() {
    if (!accessToken || !text.trim()) return;
    setBusy(true); setVoiceMessage('Generating KHESH signature voice with ElevenLabs…');
    try {
      const response = await fetch('/api/voice/speak', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: 'Bearer ' + accessToken },
        body: JSON.stringify({ text }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        const errors: Record<string, string> = {
          UNAUTHORIZED: 'Please sign in again.',
          VOICE_ACCESS_NOT_ALLOWED: 'This account is not on the approved owner voice list.',
          VOICE_PROVIDER_NOT_CONFIGURED: 'ElevenLabs is not configured on this AVIDO deployment.',
          VOICE_GENERATION_DISABLED: 'Voice generation is currently disabled pending owner approval and deployment checks.',
          AUTH_PROVIDER_NOT_CONFIGURED: 'Supabase authentication is not configured on this AVIDO deployment.',
          VOICE_PROVIDER_RATE_LIMITED: 'The voice provider rate limit was reached. Wait before retrying.',
        };
        throw new Error(errors[data.error] ?? 'Voice generation failed.');
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      setAudioUrl(old => { if (old) URL.revokeObjectURL(old); return url; });
      setAudioName('khesh-signature-voice.mp3');
      setVoiceMessage('Voiceover generated · ElevenLabs Eleven v4. Preview it below, then save the MP3.');
    } catch (error) {
      setVoiceMessage(error instanceof Error ? error.message : 'Voice generation failed.');
    } finally { setBusy(false); }
  }

  async function signOut() {
    if (supabase) await supabase.auth.signOut();
    setAccessToken('');
    setVoiceMessage('Signed out. Voice generation is locked.');
  }

  return <div className="tool-grid">
    <section className="tool-panel">
      <span className="tool-kicker">INKWECHAM SIGNATURE VOICE</span><h2>Create a voiceover.</h2>
      <p className="tool-muted">Generate a downloadable MP3 with the approved KHESH / InkweCham voice. The ElevenLabs key stays on the server; only approved owner accounts can generate audio.</p>
      {!accessToken ? (
        <form onSubmit={signIn} style={{display:'grid',gap:10,marginBottom:18}}>
          <label>InkweCham account email<input type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} required /></label>
          <label>Password<input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required /></label>
          <button className="tool-primary" type="submit" disabled={!authReady || !supabase}>{authReady ? 'Sign in to AVIDO voice' : 'Checking sign-in…'}</button>
          {authMessage && <p className="tool-warning" role="alert">{authMessage}</p>}
        </form>
      ) : (
        <div className="tool-state" style={{display:'flex',justifyContent:'space-between',gap:10,alignItems:'center',marginBottom:14}}>
          <span>Signed in · owner access checked when generating</span><button className="tool-secondary" type="button" onClick={()=>void signOut()}>Sign out</button>
        </div>
      )}
      <label>Voiceover text<textarea value={text} onChange={e => setText(e.target.value)} rows={6} maxLength={1500} /></label>
      <div className="tool-actions">
        <button className="tool-primary" type="button" disabled={!accessToken || busy || !text.trim()} onClick={()=>void generateVoice()}>{busy ? 'Generating audio…' : 'Generate MP3 voiceover'}</button>
        {supported && <button className="tool-secondary" type="button" disabled={!text.trim()} onClick={() => { window.speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); if (selectedVoice) u.voice = selectedVoice; u.rate = rate; window.speechSynthesis.speak(u); }}>Local device preview</button>}
        <button className="tool-secondary" type="button" onClick={() => window.speechSynthesis?.cancel()}>Stop preview</button>
      </div>
      <label>Local preview speed · {rate.toFixed(1)}x<input type="range" min="0.7" max="1.3" step="0.1" value={rate} onChange={e => setRate(Number(e.target.value))} /></label>
      <p className="tool-muted" aria-live="polite">{voiceMessage}</p>
      {!supported && <p className="tool-warning">Device speech preview is not supported in this browser.</p>}
    </section>
    <section className="tool-panel">
      <span className="tool-kicker">AUDIO LIBRARY</span><h3>Preview and save audio</h3>
      <p className="tool-muted">Generated MP3 files are created on request and remain in this browser session. Nothing is saved to the cloud by this feature.</p>
      {audioUrl ? <div className="audio-result"><b>{audioName}</b><audio controls src={audioUrl} /><a className="tool-download" href={audioUrl} download={audioName}>Download MP3</a></div> : <div className="tool-empty">No generated voiceover yet.</div>}
      <div style={{marginTop:18,borderTop:'1px solid var(--line)',paddingTop:14}}>
        <h3>Import local audio</h3><p className="tool-muted">Play a recording, soundtrack or sound effect already saved on this device. Files are not uploaded.</p>
        <label className="file-drop">Choose an audio file<input type="file" accept="audio/*" onChange={e => { const file = e.target.files?.[0]; if (file) { setAudioUrl(URL.createObjectURL(file)); setAudioName(file.name); } }} /></label>
      </div>
    </section>
  </div>;
}
function GifStudio() {
  const [files, setFiles] = useState<File[]>([]);
  const [delay, setDelay] = useState(650);
  const [busy, setBusy] = useState(false);
  const [resultUrl, setResultUrl] = useState('');
  const [error, setError] = useState('');
  useEffect(() => () => { if (resultUrl) URL.revokeObjectURL(resultUrl); }, [resultUrl]);
  const makeGif = async () => {
    if (files.length < 2) { setError('Choose at least two images to make an animated GIF.'); return; }
    setBusy(true); setError('');
    try {
      const width = 480, height = 270;
      const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('This browser could not start the GIF canvas.');
      const frames: Uint8Array[] = [];
      for (const file of files.slice(0, 20)) {
        const bitmap = await createImageBitmap(file);
        const scale = Math.max(width / bitmap.width, height / bitmap.height);
        const sw = width / scale, sh = height / scale;
        const sx = (bitmap.width - sw) / 2, sy = (bitmap.height - sh) / 2;
        ctx.clearRect(0, 0, width, height); ctx.drawImage(bitmap, sx, sy, sw, sh, 0, 0, width, height);
        const rgba = ctx.getImageData(0, 0, width, height).data;
        const indexed = new Uint8Array(width * height);
        for (let p = 0, q = 0; p < rgba.length; p += 4, q++) indexed[q] = ((rgba[p] >> 5) << 5) | ((rgba[p + 1] >> 5) << 2) | (rgba[p + 2] >> 6);
        frames.push(indexed); bitmap.close();
      }
      const blob = encodeGif(frames, width, height, delay);
      if (resultUrl) URL.revokeObjectURL(resultUrl);
      setResultUrl(URL.createObjectURL(blob));
    } catch (e) { setError(e instanceof Error ? e.message : 'GIF creation failed.'); }
    finally { setBusy(false); }
  };
  return <div className="tool-grid">
    <section className="tool-panel">
      <span className="tool-kicker">LOCAL GIF MAKER</span><h2>Turn product photos into motion.</h2>
      <p className="tool-muted">Select 2–20 images. AVIDO will make a looping animated GIF in this browser. Images stay on your device.</p>
      <label className="file-drop">Choose image frames<input type="file" accept="image/*" multiple onChange={e => { setFiles(Array.from(e.target.files || []).slice(0, 20)); setResultUrl(''); setError(''); }} /></label>
      <div className="tool-state">{files.length} image frame(s) selected · maximum 20</div>
      <label>Frame speed · {delay} ms<input type="range" min="150" max="1800" step="50" value={delay} onChange={e => setDelay(Number(e.target.value))} /></label>
      <button className="tool-primary" disabled={busy || files.length < 2} onClick={makeGif}>{busy ? 'Creating GIF…' : 'Create animated GIF'}</button>
      {error && <p className="tool-warning">{error}</p>}
    </section>
    <section className="tool-panel">
      <span className="tool-kicker">GIF OUTPUT</span><h3>Preview and save</h3>
      {resultUrl ? <><img className="gif-preview" src={resultUrl} alt="Your animated GIF preview" /><a className="tool-download" href={resultUrl} download="avido-creation.gif">Save animated GIF</a></> : <div className="tool-empty">Your animated GIF will appear here.</div>}
    </section>
  </div>;
}

export default function CreativeTools({ workspace, onBack }: { workspace: Workspace; onBack: () => void }) {
  const title = labels[workspace];
  const ready = workspace === 'script' || workspace === 'voice' || workspace === 'gif' || workspace === 'design';
  const subtitle = useMemo(() => workspace === 'script' ? 'Prepare campaign scripts and shot lists.' : workspace === 'voice' ? 'Preview spoken copy and work with local audio.' : workspace === 'gif' ? 'Create animated GIFs from your own images.' : workspace === 'image' ? 'Image generation is not connected yet.' : 'Poster and graphic generation is not connected yet.', [workspace]);
  return <section className="creative-tools">
    <div className="tool-intro"><div><span className="tool-kicker">AVIDO CREATIVE WORKSPACE · {ready ? 'AVAILABLE LOCALLY' : 'PLANNED'}</span><h2>{title}</h2><p>{subtitle}</p></div><button className="tool-secondary" onClick={onBack}>Back to video studio</button></div>
    {workspace === 'script' ? <ScriptStudio /> : workspace === 'voice' ? <VoiceStudio /> : workspace === 'gif' ? <GifStudio /> : workspace === 'design' ? <PosterStudio /> : <section className="tool-panel planned-tool"><h3>{title} is planned.</h3><p className="tool-muted">AI image generation is not connected to a production service. AVIDO will not show sample output as a real result.</p></section>}
    <style jsx global>{`
      .creative-tools{display:grid;gap:16px}.tool-intro{display:flex;justify-content:space-between;align-items:center;gap:18px;padding:4px 0 8px}.tool-intro h2,.tool-panel h2{font-size:26px;letter-spacing:-.04em;margin:7px 0;color:#102747}.tool-intro p,.tool-muted{font-size:12px;line-height:1.65;color:#718094}.tool-kicker{font-size:9px;letter-spacing:.15em;font-weight:800;color:#8190a1}.tool-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px}.tool-panel{background:#fffdf9;border:1px solid #e6dfd4;border-radius:16px;padding:21px;min-width:0}.tool-panel h3{font-size:17px;margin:7px 0 12px;color:#102747}.tool-panel label{display:block;margin:15px 0 7px;font-size:11px;font-weight:750;color:#28415d}.tool-panel input:not([type=file]):not([type=range]),.tool-panel select,.tool-panel textarea{display:block;width:100%;border:1px solid #d9e0e6;background:#fff;color:#17324f;border-radius:9px;padding:11px;font:inherit;margin-top:6px}.tool-panel textarea{resize:vertical;line-height:1.5}.tool-panel input[type=range]{width:100%;accent-color:#294d70}.tool-two{display:grid;grid-template-columns:1fr 1fr;gap:12px}.tool-primary,.tool-secondary{border:0;border-radius:9px;padding:12px 15px;font-size:11px;font-weight:750;cursor:pointer}.tool-primary{background:#102747;color:#f4d99e}.tool-secondary{background:#eaf1f7;color:#17324f}.tool-primary:disabled,.tool-secondary:disabled{opacity:.45;cursor:not-allowed}.tool-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.script-output{min-height:310px!important}.tool-head{display:flex;justify-content:space-between;align-items:center}.tool-state{font-size:10px;color:#78899b;margin-top:10px}.tool-empty{min-height:160px;display:grid;place-items:center;border:1px dashed #d9dfe3;border-radius:12px;color:#8d99a5;font-size:11px;margin-top:15px;padding:20px;text-align:center}.tool-warning{font-size:11px;color:#9b3f32;background:#fff0ed;padding:10px;border-radius:8px}.file-drop{display:block;padding:18px;border:1px dashed #cbd7e0;border-radius:12px;background:#f8fafb}.file-drop input{display:block;margin-top:12px;font-size:11px;max-width:100%}.audio-result{display:grid;gap:12px;margin-top:15px;font-size:11px}.audio-result audio{width:100%}.gif-preview{display:block;width:100%;border-radius:10px;margin:14px 0;background:#eef2f4}.poster-canvas{display:block;width:100%;max-height:760px;object-fit:contain;background:#e8edf3;border-radius:12px;margin-top:12px;border:1px solid #d9e0e6}.tool-download{display:inline-block;color:#294d70;font-weight:750;font-size:11px;margin-top:5px}.planned-tool{max-width:700px}.tool-intro .tool-secondary{white-space:nowrap}@media(max-width:760px){.tool-grid{grid-template-columns:1fr}.tool-intro{align-items:flex-start;flex-direction:column}.tool-two{grid-template-columns:1fr 1fr}}@media(max-width:430px){.tool-two{grid-template-columns:1fr}}
    `}</style>
  </section>;
}
