'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import { getSupabaseBrowserClient } from '@/lib/supabase-browser';
import CreativeTools from './creative-tools';
import ProductInnovationStudio from './product-innovation';
import HumanStudio from './human-studio';

type KheshCreativeTask = { id: string; organization_id: string; status: string; input_snapshot?: { text?: string }; ai_output?: { work_item_state?: string }; created_at: string };

function KheshInbox() {
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);
  const [tasks, setTasks] = useState<KheshCreativeTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [signedOut, setSignedOut] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authMessage, setAuthMessage] = useState('');
  useEffect(() => {
    if (!supabase) { setError('AVIDO sign-in is not configured for this deployment.'); setLoading(false); return; }
    let active = true;
    const load = async () => {
      setLoading(true); setError('');
      const { data: { session } } = await supabase.auth.getSession();
      if (!active) return;
      if (!session?.access_token) { setSignedOut(true); setTasks([]); setLoading(false); return; }
      setSignedOut(false);
      try {
        const response = await fetch('/api/khesh/intake', { headers: { Authorization: 'Bearer ' + session.access_token }, cache: 'no-store' });
        const result = await response.json();
        if (!response.ok || !result.ok) throw new Error(result.error || 'The KHESH inbox could not be reached.');
        if (active) setTasks(Array.isArray(result.tasks) ? result.tasks : []);
      } catch (e) { if (active) setError(e instanceof Error ? e.message : 'The KHESH inbox could not be reached.'); }
      finally { if (active) setLoading(false); }
    };
    void load();
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => { void load(); });
    return () => { active = false; subscription.unsubscribe(); };
  }, [supabase, refreshCount]);
  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setAuthBusy(true); setAuthMessage('');
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    if (signInError) setAuthMessage(signInError.message);
    else { setPassword(''); setAuthMessage('Signed in. Loading your KHESH briefs…'); }
    setAuthBusy(false);
  }
  return <section className="panel khesh-inbox">
    <div className="panel-heading"><div><div className="section-kicker">KHESH → AVIDO</div><h3>Creative work inbox</h3></div><div className="inbox-actions"><span className="output-pill">READ-ONLY BRIDGE</span><button className="secondary inbox-refresh" onClick={() => setRefreshCount(value => value + 1)} disabled={loading}>Refresh</button></div></div>
    <p className="muted">Creative briefs recorded by KHESH appear here through the shared AI task record. This inbox does not start paid media generation.</p>
    {loading ? <p className="empty-history">Checking authenticated KHESH work…</p> : signedOut ? <form className="inbox-signin" onSubmit={signIn}><p className="inbox-notice">Sign in with the same approved InkweCham account used in KHESH to view its creative briefs.</p><label htmlFor="khesh-inbox-email">Email</label><input id="khesh-inbox-email" type="email" autoComplete="username" value={email} onChange={event => setEmail(event.target.value)} required /><label htmlFor="khesh-inbox-password">Password</label><input id="khesh-inbox-password" type="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} required /><button className="primary" disabled={authBusy || !email || !password}>{authBusy ? 'Signing in…' : 'Sign in to AVIDO'}</button>{authMessage && <p className="inbox-notice" role="status">{authMessage}</p>}</form> : error ? <p className="error" role="alert">{error}</p> : tasks.length === 0 ? <p className="empty-history">No KHESH creative briefs are visible yet. New requests will appear here once the KHESH bridge and shared database are available.</p> : <div className="khesh-task-list">{tasks.map(task => <article className="khesh-task" key={task.id}><div className="khesh-task-head"><b>Creative brief</b><span>{task.ai_output?.work_item_state || 'BRIEF_INTAKE'}</span></div><p>{task.input_snapshot?.text || 'Brief text unavailable.'}</p><div className="khesh-task-meta"><span>{new Date(task.created_at).toLocaleString()}</span><span>Task {task.id.slice(0, 8)}</span></div><div className="inbox-reality">STORED · Media not generated · Provider execution disabled</div></article>)}</div>}
  </section>;
}

const ratios = [
  { label: 'Landscape · 16:9', value: '1280:720' },
  { label: 'Portrait · 9:16', value: '720:1280' },
  { label: 'Square · 1:1', value: '960:960' },
];
const workspaces = [
  { id: 'inbox' as const, title: 'KHESH Inbox', detail: 'Creative briefs from KHESH', state: 'READY', mark: '↔' },
  { id: 'human' as const, title: 'Human Studio', detail: 'Presenter and talking-photo workflows', state: 'PROTOTYPE', mark: '◉' },
  { id: 'product' as const, title: 'Product Innovation', detail: 'Discover, design and evaluate products', state: 'READY', mark: '✧' },
  { id: 'video', title: 'Video', detail: 'Text and image to video', state: 'READY', mark: '▶' },
  { id: 'image', title: 'Images', detail: 'Product and campaign visuals', state: 'PLANNED', mark: '◈' },
  { id: 'design', title: 'Posters & graphics', detail: 'Promotional artwork and layouts', state: 'PLANNED', mark: '▧' },
  { id: 'script', title: 'Scripts', detail: 'Campaign and video scripts', state: 'READY', mark: '✎' },
  { id: 'voice', title: 'Voice & audio', detail: 'Voice previews and local audio', state: 'READY', mark: '◖' },
  { id: 'gif', title: 'GIF maker', detail: 'Create animated GIFs locally', state: 'READY', mark: '▧' },
] as const;

type HistoryItem = { id: string; prompt: string; videoUrl?: string; createdAt: string };

export default function Home() {
  const [workspace, setWorkspace] = useState<'video' | 'image' | 'design' | 'script' | 'voice' | 'gif' | 'product' | 'human' | 'inbox'>('video');
  const [prompt, setPrompt] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [duration, setDuration] = useState(5);
  const [ratio, setRatio] = useState('1280:720');
  const [taskId, setTaskId] = useState('');
  const [status, setStatus] = useState('idle');
  const [videoUrl, setVideoUrl] = useState('');
  const [error, setError] = useState('');
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    try { setHistory(JSON.parse(localStorage.getItem('avido-history') || '[]')); } catch { setHistory([]); }
  }, []);

  useEffect(() => {
    if (!taskId || !['PENDING', 'RUNNING'].includes(status)) return;
    const timer = setTimeout(async () => {
      try {
        const res = await fetch('/api/generate/' + encodeURIComponent(taskId));
        const task = await res.json();
        if (!res.ok) throw new Error(task.error || 'Could not check generation status');
        setStatus(task.status);
        if (task.status === 'SUCCEEDED' && task.output?.[0]) {
          const url = task.output[0];
          setVideoUrl(url);
          const item = { id: taskId, prompt, videoUrl: url, createdAt: new Date().toISOString() };
          setHistory(prev => {
            const next = [item, ...prev.filter(x => x.id !== taskId)].slice(0, 20);
            try { localStorage.setItem('avido-history', JSON.stringify(next)); } catch {}
            return next;
          });
        }
        if (task.status === 'FAILED' || task.status === 'CANCELED') setError(task.failure || 'The provider did not complete this task.');
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Status check failed');
        setStatus('error');
      }
    }, 5000);
    return () => clearTimeout(timer);
  }, [taskId, status, prompt]);

  async function generate(e: FormEvent) {
    e.preventDefault();
    if (!prompt.trim()) return;
    setError('');
    setVideoUrl('');
    setStatus('creating');
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, imageUrl, model: 'gen4.5', duration, ratio }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Generation could not start');
      setTaskId(data.id);
      setStatus('PENDING');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Generation failed');
      setStatus('error');
    }
  }

  const busy = ['creating', 'PENDING', 'RUNNING'].includes(status);
  const active = workspaces.find(x => x.id === workspace);

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="AVIDO home">
          <span className="brand-mark">IK</span>
          <span><b>AVIDO</b><small>INKWECHAM STUDIO</small></span>
        </a>
        <div className="side-label">WORKSPACE</div>
        <nav aria-label="Creative workspaces">
          {workspaces.map(item => (
            <button key={item.id} className={workspace === item.id ? 'nav-item active' : 'nav-item'} onClick={() => setWorkspace(item.id)}>
              <span className="nav-mark">{item.mark}</span><span className="nav-copy"><b>{item.title}</b><small>{item.detail}</small></span>
              {item.state === 'READY' ? <i className="ready-dot" /> : <span className="planned">{item.state === 'PROTOTYPE' ? 'PROTOTYPE' : 'NEXT'}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <span className="status-dot" /> Studio workspace
          <small>Reality first · No fake outputs</small>
        </div>
      </aside>

      <section className="main-area">
        <header className="topbar">
          <div><span className="crumb">INKWECHAM / CREATIVE</span><h1>{active?.title} studio</h1></div>
          <div className="top-tag"><span className="ready-dot" /> AVIDO V2 · WORKSPACE</div>
        </header>

        {workspace === 'inbox' ? (
          <KheshInbox />
        ) : workspace === 'human' ? (
          <HumanStudio />
        ) : workspace === 'video' ? (
          <div className="content-grid">
            <section className="panel creator">
              <div className="section-kicker">CREATE · VIDEO</div>
              <h2>Bring your idea to life.</h2>
              <p className="muted">Describe the scene. Add a reference image if you have one. AVIDO will send the request to the connected video provider.</p>
              <form onSubmit={generate}>
                <label htmlFor="prompt">Your creative direction</label>
                <textarea id="prompt" value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="Describe the subject, setting, movement, camera style, lighting and mood…" rows={6} disabled={busy} maxLength={1800} />
                <div className="field-foot"><span>Clear, visual instructions work best.</span><span>{prompt.length}/1800</span></div>

                <label htmlFor="image">Reference image URL <span>OPTIONAL</span></label>
                <input id="image" value={imageUrl} onChange={e => setImageUrl(e.target.value)} placeholder="https://your-image-link…" disabled={busy} />

                <div className="settings-grid">
                  <div><label htmlFor="duration">Duration</label><select id="duration" value={duration} onChange={e => setDuration(Number(e.target.value))} disabled={busy}><option value={5}>5 seconds</option><option value={10}>10 seconds</option></select></div>
                  <div><label htmlFor="ratio">Format</label><select id="ratio" value={ratio} onChange={e => setRatio(e.target.value)} disabled={busy}>{ratios.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}</select></div>
                </div>
                <button className="primary" disabled={busy || !prompt.trim()}>{busy ? 'Working on your video…' : 'Generate video  →'}</button>
              </form>
              {status !== 'idle' && <div className="task-status"><span className={busy ? 'pulse' : 'ready-dot'} /> <b>{status === 'creating' ? 'Submitting request' : status}</b>{taskId && <small>Task {taskId}</small>}</div>}
              {error && <div className="error" role="alert">{error}</div>}
              <p className="fine-print">Generation uses a third-party provider and may incur provider charges. Only submit when you are ready.</p>
            </section>

            <aside className="right-column">
              <section className="panel preview">
                <div className="panel-heading"><div><div className="section-kicker">OUTPUT</div><h3>Preview studio</h3></div><span className="output-pill">{videoUrl ? 'READY' : 'AWAITING OUTPUT'}</span></div>
                {videoUrl ? <><video controls playsInline src={videoUrl} /><a className="download" href={videoUrl} target="_blank" rel="noreferrer">Open / download video ↗</a></> : <div className="empty-preview"><div className="preview-icon">▶</div><b>Your creation will appear here</b><span>Start with a prompt to create a video.</span></div>}
              </section>
              <section className="panel guide">
                <div className="section-kicker">CREATIVE CHECKLIST</div>
                <h3>Build a stronger prompt</h3>
                <ul><li>What should the viewer see?</li><li>Where does the scene happen?</li><li>What movement should occur?</li><li>What mood and camera style?</li></ul>
              </section>
            </aside>
          </div>
        ) : workspace === 'product' ? (
          <ProductInnovationStudio />
        ) : (
          <CreativeTools workspace={workspace} onBack={() => setWorkspace('video')} />
        )}

        <section className="panel history-panel">
          <div className="panel-heading"><div><div className="section-kicker">YOUR WORK</div><h3>Recent video creations</h3></div><span className="muted">{history.length} saved locally</span></div>
          {history.length ? history.map(item => <div className="history-row" key={item.id}><div><b>{item.prompt}</b><small>{new Date(item.createdAt).toLocaleString()}</small></div>{item.videoUrl && <a href={item.videoUrl} target="_blank" rel="noreferrer">View output ↗</a>}</div>) : <p className="empty-history">Your completed videos will be listed here. History is currently stored in this browser only.</p>}
        </section>
        <footer>AVIDO · INKWECHAM PROJECTS & TRADING · REAL CHECKED. REAL DELIVERED.</footer>
      </section>

      <style jsx global>{`
        *{box-sizing:border-box}html,body{margin:0;min-height:100%;background:#f5f0e8;color:#102747;font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
        button,input,textarea,select{font:inherit}.app-shell{min-height:100vh;display:grid;grid-template-columns:258px minmax(0,1fr)}
        .sidebar{background:#fffdf9;border-right:1px solid #e4ded3;padding:25px 16px;display:flex;flex-direction:column;min-height:100vh}
        .brand{display:flex;align-items:center;gap:12px;padding:5px 8px 30px;color:#102747;text-decoration:none}.brand-mark{width:43px;height:43px;border-radius:14px;background:#102747;color:#e4c27b;display:grid;place-items:center;font-weight:900;letter-spacing:-2px;border:1px solid #c9a86a}.brand b{display:block;font-size:17px;letter-spacing:.16em}.brand small{display:block;font-size:9px;letter-spacing:.14em;color:#7b8794;margin-top:3px}
        .side-label,.section-kicker,.crumb{font-size:10px;letter-spacing:.16em;font-weight:800;color:#8190a1}.side-label{padding:0 10px 12px}
        nav{display:grid;gap:6px}.nav-item{width:100%;display:flex;align-items:center;gap:10px;text-align:left;padding:12px 10px;border:1px solid transparent;border-radius:12px;background:transparent;color:#183453;cursor:pointer}.nav-item.active{background:#eaf1f7;border-color:#d6e1eb}.nav-mark{width:31px;height:31px;display:grid;place-items:center;background:#f1ede5;border-radius:9px;color:#b28b48;font-size:17px}.nav-copy{min-width:0;flex:1}.nav-copy b{display:block;font-size:12px}.nav-copy small{display:block;font-size:10px;color:#8390a0;margin-top:3px}.ready-dot{width:7px;height:7px;display:inline-block;border-radius:50%;background:#2e9b72;flex-shrink:0}.planned{font-size:8px;letter-spacing:.08em;color:#8a94a0}.sidebar-bottom{margin-top:auto;padding:16px 10px 4px;border-top:1px solid #eee8df;font-size:11px;color:#53677c}.sidebar-bottom small{display:block;color:#929ba5;font-size:10px;margin:8px 0 0 15px}
        .main-area{min-width:0;padding:28px clamp(18px,4vw,54px) 24px;max-width:1600px;width:100%;margin:0 auto}.topbar{display:flex;justify-content:space-between;align-items:center;gap:20px;margin-bottom:25px}.crumb{display:block;margin-bottom:8px}.topbar h1{font-size:25px;letter-spacing:-.04em;margin:0;color:#102747}.top-tag{border:1px solid #e1d7c6;background:#fffdf9;border-radius:30px;padding:9px 13px;font-size:9px;letter-spacing:.1em;color:#607187;white-space:nowrap}.top-tag .ready-dot{margin-right:7px}
        .content-grid{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(290px,.85fr);gap:18px;align-items:start}.panel{background:#fffdf9;border:1px solid #e6dfd4;border-radius:18px;padding:23px;box-shadow:0 8px 28px rgba(28,48,69,.035)}.creator h2,.planned-panel h2{font-size:clamp(25px,3vw,34px);letter-spacing:-.045em;margin:9px 0 8px;color:#102747}.muted{color:#718094;font-size:12px;line-height:1.65}.creator>.muted{max-width:560px;margin:0 0 22px}
        label{display:block;font-size:11px;font-weight:750;color:#28415d;margin:17px 0 7px}label span{font-size:9px;letter-spacing:.1em;color:#9aa4ad;margin-left:6px}textarea,input,select{width:100%;border:1px solid #d9e0e6;background:#fff;color:#17324f;border-radius:10px;padding:12px 13px;outline:none}textarea{resize:vertical;min-height:135px;line-height:1.55}textarea:focus,input:focus,select:focus{border-color:#8daecb;box-shadow:0 0 0 3px rgba(123,164,199,.13)}textarea::placeholder,input::placeholder{color:#a5afb9}.field-foot{display:flex;justify-content:space-between;gap:10px;color:#98a2ac;font-size:9px;margin-top:6px}.settings-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.primary,.secondary{border:0;border-radius:10px;padding:14px 17px;font-weight:750;cursor:pointer}.primary{width:100%;margin-top:20px;background:#102747;color:#f4d99e}.primary:disabled{opacity:.5;cursor:not-allowed}.secondary{margin-top:18px;background:#eaf1f7;color:#17324f}
        .task-status{display:flex;align-items:center;gap:9px;margin-top:16px;color:#52677e;font-size:11px}.task-status small{margin-left:auto;color:#9aa4ad;font-size:9px}.pulse{width:8px;height:8px;border-radius:50%;background:#c99d4e;box-shadow:0 0 0 4px #f6ead4}.error{margin-top:13px;padding:12px;border-radius:10px;background:#fff0ed;border:1px solid #f0c9c1;color:#9b3f32;font-size:12px}.fine-print{font-size:9px;color:#9aa4ad;line-height:1.5;margin:15px 0 0}
        .right-column{display:grid;gap:18px}.panel-heading{display:flex;justify-content:space-between;align-items:center;gap:12px}.panel-heading h3,.guide h3{font-size:17px;letter-spacing:-.025em;margin:6px 0 0}.output-pill{font-size:8px;letter-spacing:.1em;color:#8593a2;border:1px solid #e8e2d9;border-radius:20px;padding:6px 8px}.empty-preview{min-height:250px;margin-top:17px;border:1px dashed #d9dfe3;border-radius:13px;background:linear-gradient(145deg,#f8fafb,#f1f4f6);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:20px}.preview-icon{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:#e4edf4;color:#b28b48;margin-bottom:13px}.empty-preview b{font-size:12px}.empty-preview span{font-size:10px;color:#8d99a5;margin-top:6px}.preview video{display:block;width:100%;margin-top:17px;border-radius:12px;background:#e9edf0}.download{display:inline-block;margin-top:12px;color:#294d70;font-size:11px;font-weight:700}.guide ul{padding-left:17px;margin:15px 0 0;color:#718094;font-size:11px;line-height:2}
        .planned-panel{max-width:760px;min-height:330px}.planned-symbol{font-size:34px;color:#b28b48;margin-bottom:20px}.planned-panel>.muted{max-width:540px}.honesty-note{display:inline-flex;align-items:center;gap:9px;background:#f3f5f5;border:1px solid #e5e9e8;border-radius:9px;padding:10px 12px;color:#687b8b;font-size:10px;margin-top:10px}
        .khesh-inbox{max-width:980px;min-height:260px}.inbox-actions{display:flex;align-items:center;gap:8px}.inbox-refresh{margin:0;padding:8px 11px;font-size:10px}.khesh-inbox>.muted{max-width:650px;margin:14px 0 20px}.khesh-task-list{display:grid;gap:12px}.khesh-task{border:1px solid #e8e1d7;border-radius:13px;padding:15px;background:#fff}.khesh-task-head{display:flex;justify-content:space-between;gap:12px;align-items:center}.khesh-task-head b{font-size:12px}.khesh-task-head span{font-size:8px;letter-spacing:.1em;color:#8b6c39;background:#faf4e9;border-radius:20px;padding:6px 8px}.khesh-task p{font-size:12px;line-height:1.65;color:#304a65;white-space:pre-wrap;overflow-wrap:anywhere}.khesh-task-meta{display:flex;justify-content:space-between;gap:10px;font-size:9px;color:#98a2ac}.inbox-reality,.inbox-notice{margin-top:12px;padding:10px 12px;border-radius:9px;background:#f7f5ef;color:#7a6849;font-size:9px;letter-spacing:.04em}.inbox-notice{font-size:11px;letter-spacing:0}.inbox-signin{max-width:420px}.inbox-signin label{margin-top:13px}.inbox-signin .primary{margin-top:15px}.history-panel{margin-top:18px}.history-row{display:flex;justify-content:space-between;align-items:center;gap:16px;border-top:1px solid #eee9e1;padding:14px 0}.history-row:first-of-type{margin-top:14px}.history-row b{display:block;font-size:11px;font-weight:600;line-height:1.5}.history-row small{display:block;color:#929ca6;font-size:9px;margin-top:5px}.history-row a{font-size:10px;font-weight:700;color:#294d70;white-space:nowrap}.empty-history{font-size:11px;color:#929ca6;padding:13px 0 2px}footer{text-align:center;font-size:9px;letter-spacing:.08em;color:#9aa4ad;padding:23px 0 5px}
        .human-studio-grid{grid-template-columns:minmax(0,1.05fr) minmax(290px,.95fr);align-items:start}
        .human-mode-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:18px 0}
        .human-mode{display:flex;flex-direction:column;align-items:flex-start;gap:7px;text-align:left;border:1px solid #e3ddd3;border-radius:13px;background:#fff;padding:14px;color:#17324f;cursor:pointer}
        .human-mode.active{border-color:#9bb5cc;background:#edf3f8;box-shadow:0 0 0 2px rgba(123,164,199,.10)}
        .human-mode-icon{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:#f2ecdf;color:#a77d3d;font-weight:850}
        .human-mode b{font-size:11px}.human-mode small{font-size:9px;line-height:1.45;color:#8290a0}
        .human-consent-panel{padding:13px;border:1px solid #e5ded2;border-radius:12px;background:#fbf8f2;margin:12px 0}
        .tool-panel .human-consent-check{display:flex;align-items:flex-start;gap:9px;font-size:10px;line-height:1.55;font-weight:600}
        .tool-panel .human-consent-check input{width:16px;height:16px;padding:0;margin:1px 0 0;flex:0 0 16px;border:1px solid #cbd7e0;box-shadow:none}
        .human-legal-note{font-size:9px;line-height:1.5;color:#8c7c68}
        .human-disabled-action{margin-top:18px}
        .human-disabled-action button{width:100%;background:#dce4ea;color:#637487;cursor:not-allowed}
        .human-disabled-action small{display:block;font-size:9px;line-height:1.5;color:#929ca6;margin-top:7px}
        .human-notice{font-size:10px;color:#687b8b;line-height:1.5;margin-top:13px}
        .human-preview-panel h3{font-size:17px;margin:6px 0 0}
        .human-preview-stage{min-height:330px;margin-top:17px;border:1px dashed #d9dfe3;border-radius:13px;background:linear-gradient(145deg,#f8fafb,#edf2f6);display:grid;place-items:center;overflow:hidden}
        .human-synthetic-placeholder{display:flex;flex-direction:column;align-items:center;text-align:center;padding:22px}
        .human-avatar{width:104px;height:104px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(145deg,#dbe7f0,#f1e5cf);border:5px solid #fff;color:#294d70;font-size:24px;font-weight:900;box-shadow:0 8px 24px rgba(28,48,69,.08);margin-bottom:16px}
        .human-synthetic-placeholder b{font-size:12px}.human-synthetic-placeholder span{font-size:9px;color:#8d99a5;margin-top:6px}
        .human-photo-preview{width:100%;height:100%;min-height:330px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:14px}
        .human-photo-preview img{max-width:100%;max-height:290px;object-fit:contain;border-radius:10px}
        .human-photo-preview span{font-size:8px;letter-spacing:.12em;color:#7f8c99}
        .human-brief{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:17px}
        .human-brief>div{padding:11px;border:1px solid #eee8df;border-radius:10px;background:#fff}
        .human-brief small{display:block;font-size:8px;letter-spacing:.1em;color:#8996a3;margin-bottom:5px}
        .human-brief b{font-size:10px;color:#29415c}
        .human-reality-note{margin-top:16px;padding:13px;border:1px solid #e6dfd4;border-radius:11px;background:#f8f5ef}
        .human-reality-note b{font-size:9px;letter-spacing:.1em;color:#8a6a35}
        .human-reality-note p{font-size:10px;line-height:1.6;color:#718094;margin:7px 0 0}
        @media(max-width:900px){.app-shell{grid-template-columns:1fr}.sidebar{min-height:0;border-right:0;border-bottom:1px solid #e4ded3;padding:14px 14px 10px}.brand{padding:0 5px 14px}.side-label{display:none}nav{display:flex;overflow-x:auto;padding-bottom:5px}.nav-item{min-width:155px;width:auto;padding:8px}.nav-copy small{display:none}.sidebar-bottom{display:none}.main-area{padding:22px 15px}.content-grid{grid-template-columns:1fr}.right-column{grid-template-columns:1fr 1fr}}
        @media(max-width:600px){.human-studio-grid{grid-template-columns:1fr}.human-mode-grid{grid-template-columns:1fr 1fr}.human-brief{grid-template-columns:1fr 1fr}.topbar{align-items:flex-start;flex-direction:column}.top-tag{align-self:flex-start}.right-column{grid-template-columns:1fr}.panel{padding:18px}.settings-grid{grid-template-columns:1fr}.history-row{align-items:flex-start}.history-row a{font-size:9px}}
      `}</style>
    </main>
  );
}
