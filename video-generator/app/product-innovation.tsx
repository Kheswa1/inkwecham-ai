'use client';

import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';

type EvidenceItem = {
  id: string;
  kind: 'DEMAND' | 'COMPETITOR' | 'SUPPLIER' | 'COST' | 'MATERIAL' | 'IP' | 'OTHER';
  description: string;
  source: string;
  url: string;
  date: string;
  status: 'UNVERIFIED' | 'OWNER_REVIEWED';
};

type ProductDraft = {
  id: string;
  name: string;
  category: string;
  market: string;
  customer: string;
  problem: string;
  useCase: string;
  budget: string;
  capabilities: string;
  materials: string;
  dimensions: string;
  unitCost: string;
  setupCost: string;
  transport: string;
  sellingPrice: string;
  risks: string;
  nextStep: string;
  status: 'GENERATED';
  createdAt: string;
  updatedAt?: string;
  ipReview?: string;
  evidence?: EvidenceItem[];
  checklist?: Record<string, boolean>;
};

const validationItems = [
  { id: 'customer', label: 'Customer problem and use case documented' },
  { id: 'demand', label: 'Demand and competitor evidence collected' },
  { id: 'specs', label: 'Materials, sizes and specifications confirmed' },
  { id: 'supplier', label: 'Supplier identity and quotation verified' },
  { id: 'costs', label: 'Unit cost, setup and transport checked' },
  { id: 'risks', label: 'Margin, compliance and IP risks reviewed' },
] as const;

const STORAGE_KEY = 'avido-product-innovation-drafts-v1';
const categories = [
  'Fashion & textile', 'Branded products & packaging', 'PPE & workwear',
  'Digital products & templates', 'Digital solutions / app concepts', 'Other',
];

const emptyForm = {
  name: '', category: categories[0], market: 'South Africa', customer: '',
  problem: '', useCase: '', budget: '', capabilities: '', materials: '',
  dimensions: '', unitCost: '', setupCost: '', transport: '',
  sellingPrice: '', risks: '', nextStep: '', ipReview: '',
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isProductDraft(value: unknown): value is ProductDraft {
  if (!isRecord(value)) return false;
  const requiredStrings = [
    'id', 'name', 'category', 'market', 'customer', 'problem', 'useCase',
    'budget', 'capabilities', 'materials', 'dimensions', 'unitCost',
    'setupCost', 'transport', 'sellingPrice', 'risks', 'nextStep', 'createdAt',
  ];
  if (!requiredStrings.every(key => typeof value[key] === 'string')) return false;
  if (value.status !== 'GENERATED') return false;
  if (value.updatedAt !== undefined && typeof value.updatedAt !== 'string') return false;
  if (value.ipReview !== undefined && typeof value.ipReview !== 'string') return false;
  if (value.checklist !== undefined) {
    if (!isRecord(value.checklist) || !Object.values(value.checklist).every(mark => typeof mark === 'boolean')) return false;
  }
  if (value.evidence !== undefined) {
    if (!Array.isArray(value.evidence)) return false;
    const kinds = ['DEMAND', 'COMPETITOR', 'SUPPLIER', 'COST', 'MATERIAL', 'IP', 'OTHER'];
    if (!value.evidence.every(entry => isRecord(entry)
      && typeof entry.id === 'string'
      && kinds.includes(String(entry.kind))
      && typeof entry.description === 'string'
      && typeof entry.source === 'string'
      && typeof entry.url === 'string'
      && (!entry.url || (() => {
        try {
          const sourceUrl = new URL(entry.url);
          return sourceUrl.protocol === 'https:' || sourceUrl.protocol === 'http:';
        } catch {
          return false;
        }
      })())
      && typeof entry.date === 'string'
      && (entry.status === 'UNVERIFIED' || entry.status === 'OWNER_REVIEWED'))) return false;
  }
  return true;
}

function money(value: string) {
  if (!value.trim()) return 'Not supplied';
  const number = Number(value);
  return Number.isFinite(number) ? 'R' + number.toFixed(2) : value;
}

function conceptText(item: ProductDraft) {
  return [
    'AVIDO · INKWECHAM PRODUCT INNOVATION STUDIO',
    'PRODUCT CONCEPT — GENERATED DRAFT (NOT VERIFIED)',
    '',
    'Product: ' + item.name,
    'Category: ' + item.category,
    'Target market: ' + item.market,
    'Target customer: ' + item.customer,
    '',
    'Customer problem: ' + item.problem,
    'Proposed use case: ' + (item.useCase || 'Not supplied'),
    'Reason to explore: This concept is a response to the customer problem described above. Demand has not been validated.',
    '',
    'DESIGN / PRODUCTION NOTES',
    'Materials: ' + (item.materials || 'UNKNOWN — requires verification'),
    'Dimensions / sizes: ' + (item.dimensions || 'UNKNOWN — requires verification'),
    'Current capabilities: ' + (item.capabilities || 'Not supplied'),
    '',
    'COMMERCIAL INPUTS (USER-SUPPLIED, NOT VERIFIED)',
    'Budget: ' + (item.budget || 'Not supplied'),
    'Estimated unit cost: ' + money(item.unitCost),
    'Setup cost: ' + money(item.setupCost),
    'Transport: ' + money(item.transport),
    'Proposed selling price: ' + money(item.sellingPrice),
    '',
    'IP / licensing review: ' + (item.ipReview || 'NOT REVIEWED — check originality, trademarks, artwork and licensing.'),
    'Evidence register:',
    ...((item.evidence || []).length ? (item.evidence || []).map(entry => `- ${entry.kind} | ${entry.status} | ${entry.description} | Source: ${entry.source || 'Not supplied'} | URL: ${entry.url || 'Not supplied'} | Date: ${entry.date || 'Not supplied'}`) : ['- No evidence records supplied.']),
    'VALIDATION CHECKLIST (USER-MARKED ONLY)',
    ...validationItems.map(check => `- [${item.checklist?.[check.id] ? 'x' : ' '}] ${check.label}`),
    'Checklist marks are user-entered tracking notes, not proof of verification or approval.',
    'Created: ' + item.createdAt,
    'Last updated: ' + (item.updatedAt || item.createdAt),
    'Risks / checks: ' + (item.risks || 'Supplier feasibility, demand, IP and full costs still need checking.'),
    'Next validation step: ' + (item.nextStep || 'Obtain evidence and validate the customer need before spending.'),
    '',
    'REALITY STATUS: GENERATED',
    'This is a structured local draft, not AI research, a supplier quote, a verified cost, a production commitment or an approved listing.',
    'Owner approval and Commerce publishing are not enabled in this first release.',
  ].join('\n');
}

export default function ProductInnovationStudio() {
  const [form, setForm] = useState(emptyForm);
  const [drafts, setDrafts] = useState<ProductDraft[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [editingId, setEditingId] = useState('');
  const [evidenceForm, setEvidenceForm] = useState({ kind: 'OTHER' as EvidenceItem['kind'], description: '', source: '', url: '', date: '', status: 'UNVERIFIED' as EvidenceItem['status'] });
  const [notice, setNotice] = useState('Drafts are stored only in this browser on this device.');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (Array.isArray(saved)) setDrafts(saved);
    } catch {
      setNotice('Saved drafts could not be read. Your existing browser data has not been changed.');
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts));
    } catch {
      setNotice('Browser storage is unavailable or full. Export important drafts before leaving this page.');
    }
  }, [drafts, hydrated]);

  const selected = useMemo(
    () => drafts.find(item => item.id === selectedId) || drafts[0] || null,
    [drafts, selectedId],
  );

  function update<K extends keyof typeof emptyForm>(key: K, value: string) {
    setForm(current => ({ ...current, [key]: value }));
  }

  function createDraft(event: FormEvent) {
    event.preventDefault();
    if (!form.name.trim() || !form.customer.trim() || !form.problem.trim()) return;
    const now = new Date().toISOString();
    if (editingId) {
      setDrafts(current => current.map(item => item.id === editingId ? { ...item, ...form, updatedAt: now } : item));
      setSelectedId(editingId);
      setNotice('Draft updated and saved locally. Its reality status remains GENERATED.');
      setEditingId('');
    } else {
      const item: ProductDraft = {
        ...form,
        id: globalThis.crypto?.randomUUID?.() || String(Date.now()),
        status: 'GENERATED',
        createdAt: now,
        updatedAt: now,
        evidence: [],
      };
      setDrafts(current => [item, ...current]);
      setSelectedId(item.id);
      setNotice('Concept draft created and saved locally. No market or supplier verification has taken place.');
    }
    setForm(emptyForm);
  }

  function beginEditing(item: ProductDraft) {
    setForm({ ...emptyForm, ...item });
    setEditingId(item.id);
    setNotice('Editing a local draft. Changes are saved when you select Update product concept.');
  }

  function toggleChecklist(itemId: string, checkId: string, checked: boolean) {
    const now = new Date().toISOString();
    setDrafts(current => current.map(item => item.id === itemId
      ? { ...item, checklist: { ...(item.checklist || {}), [checkId]: checked }, updatedAt: now }
      : item));
    setNotice('Checklist note updated locally. A user-marked item is not independently verified or approved.');
  }

  function addEvidence(event: FormEvent) {
    event.preventDefault();
    if (!selected || !evidenceForm.description.trim()) return;
    const entry: EvidenceItem = { ...evidenceForm, id: globalThis.crypto?.randomUUID?.() || String(Date.now()) };
    const now = new Date().toISOString();
    setDrafts(current => current.map(item => item.id === selected.id ? { ...item, evidence: [...(item.evidence || []), entry], updatedAt: now } : item));
    setEvidenceForm({ kind: 'OTHER', description: '', source: '', url: '', date: '', status: 'UNVERIFIED' });
    setNotice('Evidence note saved locally. UNVERIFIED records remain unverified until independently checked.');
  }

  function exportSelected() {
    if (!selected) return;
    const blob = new Blob([conceptText(selected)], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'avido-product-concept-' + selected.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.txt';
    link.click();
    URL.revokeObjectURL(url);
  }

  function exportBackup() {
    const backup = {
      format: 'avido-product-innovation-backup',
      version: 1,
      exportedAt: new Date().toISOString(),
      drafts,
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'avido-product-drafts-backup.json';
    link.click();
    URL.revokeObjectURL(url);
    setNotice('A JSON backup of all local product drafts was exported. Keep it somewhere safe.');
  }

  async function importBackup(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setNotice('Backup rejected: the file is larger than 5 MB.');
      return;
    }
    try {
      const parsed: unknown = JSON.parse(await file.text());
      if (!isRecord(parsed) || parsed.format !== 'avido-product-innovation-backup'
        || parsed.version !== 1 || !Array.isArray(parsed.drafts)
        || !parsed.drafts.every(isProductDraft)) {
        setNotice('Backup rejected: the file format or one or more product records are invalid. Existing drafts were not changed.');
        return;
      }
      const imported = parsed.drafts.map(item => ({
        ...item,
        id: globalThis.crypto?.randomUUID?.() || String(Date.now()) + Math.random().toString(16).slice(2),
      }));
      setDrafts(current => [...imported, ...current]);
      if (imported[0]) setSelectedId(imported[0].id);
      setNotice(imported.length
        ? imported.length + ' draft(s) imported as copies. Existing drafts were preserved; all imported statuses remain GENERATED.'
        : 'The backup is valid but contains no drafts. Existing drafts were not changed.');
    } catch {
      setNotice('Backup could not be read as valid JSON. Existing drafts were not changed.');
    }
  }

  function deleteSelected() {
    if (!selected) return;
    setDrafts(current => current.filter(item => item.id !== selected.id));
    setSelectedId('');
    setNotice('Draft deleted from this browser.');
  }

  return (
    <div className="innovation">
      <div className="innovation-hero">
        <div>
          <span className="innovation-kicker">AVIDO · INKWECHAM PRODUCT INNOVATION STUDIO</span>
          <h2>Turn business opportunities into product concepts.</h2>
          <p>Capture an idea, shape its design brief and prepare the facts needed for a commercial decision. Start with evidence, not assumptions.</p>
        </div>
        <div className="innovation-count"><strong>{drafts.length}</strong><span>Local drafts</span></div>
      </div>

      <div className="innovation-notice"><b>REALITY CHECK</b> {notice} AI research, image generation, supplier verification and Commerce publishing are not connected in this workspace yet.</div>

      <div className="innovation-layout">
        <section className="innovation-card">
          <div className="innovation-card-head"><div><span className="innovation-kicker">01 · PRODUCT BRIEF</span><h3>{editingId ? 'Edit product idea' : 'Capture a product idea'}</h3></div><span className="innovation-tag">LOCAL DRAFT</span></div>
          <form onSubmit={createDraft}>
            <label>Product name *<input required value={form.name} onChange={e => update('name', e.target.value)} placeholder="e.g. Heritage work jacket" maxLength={100} /></label>
            <div className="innovation-two">
              <label>Category<select value={form.category} onChange={e => update('category', e.target.value)}>{categories.map(value => <option key={value}>{value}</option>)}</select></label>
              <label>Target market<select value={form.market} onChange={e => update('market', e.target.value)}><option>South Africa</option><option>International</option><option>South Africa and international</option></select></label>
            </div>
            <label>Target customer *<input required value={form.customer} onChange={e => update('customer', e.target.value)} placeholder="Who would use or buy this?" maxLength={180} /></label>
            <label>Customer problem / need *<textarea required rows={3} value={form.problem} onChange={e => update('problem', e.target.value)} placeholder="What practical problem should this product solve?" maxLength={1200} /></label>
            <label>Proposed use case<textarea rows={2} value={form.useCase} onChange={e => update('useCase', e.target.value)} placeholder="When, where and how would it be used?" maxLength={800} /></label>
            <label>Available budget<input value={form.budget} onChange={e => update('budget', e.target.value)} placeholder="e.g. R2,000 or not yet known" maxLength={100} /></label>
            <label>Current capabilities<input value={form.capabilities} onChange={e => update('capabilities', e.target.value)} placeholder="What can InkweCham currently design, source or produce?" maxLength={300} /></label>
            <div className="innovation-subhead">Design and commercial inputs</div>
            <div className="innovation-two">
              <label>Materials<input value={form.materials} onChange={e => update('materials', e.target.value)} placeholder="Unknown if not checked" /></label>
              <label>Dimensions / sizes<input value={form.dimensions} onChange={e => update('dimensions', e.target.value)} placeholder="Unknown if not checked" /></label>
              <label>Estimated unit cost (R)<input inputMode="decimal" value={form.unitCost} onChange={e => update('unitCost', e.target.value)} placeholder="Not verified" /></label>
              <label>Setup cost (R)<input inputMode="decimal" value={form.setupCost} onChange={e => update('setupCost', e.target.value)} placeholder="Not verified" /></label>
              <label>Transport (R)<input inputMode="decimal" value={form.transport} onChange={e => update('transport', e.target.value)} placeholder="Not verified" /></label>
              <label>Proposed selling price (R)<input inputMode="decimal" value={form.sellingPrice} onChange={e => update('sellingPrice', e.target.value)} placeholder="Not validated" /></label>
            </div>
            <label>Risks / checks to investigate<textarea rows={2} value={form.risks} onChange={e => update('risks', e.target.value)} placeholder="Supplier, quality, compliance, IP, demand..." /></label>
            <label>Next validation step<input value={form.nextStep} onChange={e => update('nextStep', e.target.value)} placeholder="What evidence should be collected next?" /></label>
            <label>IP / licensing review<input value={form.ipReview} onChange={e => update('ipReview', e.target.value)} placeholder="Not reviewed — record checks or leave unknown" maxLength={500} /></label>
            <button className="innovation-primary" type="submit">{editingId ? 'Update product concept →' : 'Create product concept draft →'}</button>
            {editingId && <button className="innovation-secondary" type="button" onClick={() => { setEditingId(''); setForm(emptyForm); }}>Cancel editing</button>}
            <p className="innovation-footnote">* Required. Unknown information may remain blank. Blank fields are not treated as verified.</p>
          </form>
        </section>

        <div className="innovation-right">
          <section className="innovation-card">
            <div className="innovation-card-head"><div><span className="innovation-kicker">02 · IDEA LIBRARY</span><h3>Saved concepts</h3></div><span className="innovation-tag">{drafts.length} SAVED</span></div>
            <div className="innovation-backup">
              <button className="innovation-secondary" type="button" onClick={exportBackup} disabled={drafts.length === 0}>Export all drafts</button>
              <label className="innovation-import">Import backup (adds copies)
                <input type="file" accept="application/json,.json" onChange={importBackup} />
              </label>
              <p className="innovation-footnote">Backups include product briefs, evidence notes and checklist marks. Imported drafts remain GENERATED and are not approved or verified.</p>
            </div>
            {drafts.length === 0 ? <div className="innovation-empty">Your product concepts will appear here after you save your first brief.</div> : <div className="innovation-drafts">{drafts.map(item => <button key={item.id} className={'innovation-draft ' + (selected?.id === item.id ? 'chosen' : '')} onClick={() => setSelectedId(item.id)}><span><b>{item.name}</b><small>{item.category} · {item.market}</small></span><i>GENERATED</i></button>)}</div>}
          </section>

          <section className="innovation-card">
            <div className="innovation-card-head"><div><span className="innovation-kicker">03 · COMMERCIAL GATE</span><h3>Validation checklist</h3></div><span className="innovation-tag">{selected ? `${validationItems.filter(check => selected.checklist?.[check.id]).length}/${validationItems.length} MARKED` : 'NO DRAFT SELECTED'}</span></div>
            {selected ? <div className="innovation-checklist">{validationItems.map(check => <label className="innovation-checkrow" key={check.id}><input type="checkbox" checked={Boolean(selected.checklist?.[check.id])} onChange={event => toggleChecklist(selected.id, check.id, event.target.checked)} /><span>{check.label}</span></label>)}</div> : <div className="innovation-empty">Create or select a product concept to track its validation steps.</div>}
            <p className="innovation-footnote">These are user-entered tracking marks only. They do not verify evidence, confirm supplier claims, approve a product or unlock Commerce.</p>
          </section>

          {selected && <section className="innovation-card">
            <div className="innovation-card-head"><div><span className="innovation-kicker">04 · SPECIFICATION PREVIEW</span><h3>{selected.name}</h3></div><span className="innovation-status">GENERATED</span></div>
            <div className="innovation-spec"><b>Customer</b><span>{selected.customer}</span><b>Problem</b><span>{selected.problem}</span><b>Materials</b><span>{selected.materials || 'UNKNOWN'}</span><b>Dimensions</b><span>{selected.dimensions || 'UNKNOWN'}</span><b>Unit cost</b><span>{money(selected.unitCost)}</span><b>Setup / transport</b><span>{money(selected.setupCost)} / {money(selected.transport)}</span><b>Proposed price</b><span>{money(selected.sellingPrice)}</span></div>
            <div className="innovation-actions"><button className="innovation-secondary" onClick={() => beginEditing(selected)}>Edit draft</button><button className="innovation-secondary" onClick={exportSelected}>Export concept sheet</button><button className="innovation-danger" onClick={deleteSelected}>Delete draft</button></div>
            <div className="innovation-subhead">Evidence register</div>
            <form onSubmit={addEvidence}>
              <div className="innovation-two">
                <label>Evidence type<select value={evidenceForm.kind} onChange={e => setEvidenceForm(v => ({ ...v, kind: e.target.value as EvidenceItem['kind'] }))}>{['DEMAND','COMPETITOR','SUPPLIER','COST','MATERIAL','IP','OTHER'].map(v => <option key={v}>{v}</option>)}</select></label>
                <label>Evidence status<select value={evidenceForm.status} onChange={e => setEvidenceForm(v => ({ ...v, status: e.target.value as EvidenceItem['status'] }))}><option>UNVERIFIED</option><option>OWNER_REVIEWED</option></select></label>
              </div>
              <label>What does this evidence say? *<textarea required rows={2} value={evidenceForm.description} onChange={e => setEvidenceForm(v => ({ ...v, description: e.target.value }))} maxLength={1000} placeholder="Record the observation, quote or finding" /></label>
              <div className="innovation-two">
                <label>Source / organisation<input value={evidenceForm.source} onChange={e => setEvidenceForm(v => ({ ...v, source: e.target.value }))} maxLength={180} placeholder="Who supplied this information?" /></label>
                <label>Source date<input type="date" value={evidenceForm.date} onChange={e => setEvidenceForm(v => ({ ...v, date: e.target.value }))} /></label>
              </div>
              <label>Evidence link<input type="url" value={evidenceForm.url} onChange={e => setEvidenceForm(v => ({ ...v, url: e.target.value }))} placeholder="https://..." /></label>
              <button className="innovation-secondary" type="submit">Add evidence record</button>
            </form>
            {(selected.evidence || []).length > 0 ? <ul className="innovation-checks">{(selected.evidence || []).map(entry => <li key={entry.id}><b>{entry.kind} · {entry.status}</b> — {entry.description} <span>{entry.source ? `(${entry.source})` : ''} {entry.date ? `· ${entry.date}` : ''} {entry.url ? <a href={entry.url} target="_blank" rel="noreferrer">Source link</a> : ''}</span></li>)}</ul> : <p className="innovation-footnote">No evidence recorded yet. Adding a record does not automatically verify it.</p>}
            <div className="innovation-footnote">Created: {selected.createdAt} · Updated: {selected.updatedAt || selected.createdAt}</div>
            <div className="innovation-approval"><b>OWNER APPROVAL REQUIRED</b><span>Approval and publishing are intentionally locked until authenticated owner authorization and the Commerce product schema are verified.</span></div>
          </section>}
        </div>
      </div>

      <style jsx>{`
        .innovation{color:#102747}.innovation-hero{display:flex;justify-content:space-between;align-items:center;gap:20px;padding:24px 26px;border:1px solid #dfe5e9;border-radius:18px;background:linear-gradient(120deg,#fffdf9,#eaf2f8);margin-bottom:16px}.innovation-kicker{font-size:9px;letter-spacing:.15em;font-weight:850;color:#8b9aab}.innovation-hero h2{font-size:clamp(23px,3vw,32px);letter-spacing:-.045em;line-height:1.12;margin:9px 0;color:#102747;max-width:650px}.innovation-hero p{font-size:12px;line-height:1.65;color:#6d7e91;margin:0;max-width:650px}.innovation-count{min-width:90px;text-align:center;padding:13px;border:1px solid #e5d8bd;border-radius:14px;background:#fffdf9}.innovation-count strong{display:block;font-size:28px;color:#b18a49}.innovation-count span{font-size:9px;color:#7a8795}.innovation-notice{padding:12px 15px;border:1px solid #eadfc9;border-radius:11px;background:#fffaf0;color:#65758a;font-size:11px;line-height:1.55;margin-bottom:16px}.innovation-notice b{color:#9b793e;letter-spacing:.08em;font-size:9px;margin-right:6px}.innovation-layout{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(280px,.92fr);gap:16px;align-items:start}.innovation-card{background:#fffdf9;border:1px solid #e6dfd4;border-radius:16px;padding:19px;margin-bottom:15px;min-width:0}.innovation-card-head{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:14px}.innovation-card h3{font-size:17px;letter-spacing:-.025em;margin:5px 0 0}.innovation-tag,.innovation-status{font-size:8px;letter-spacing:.1em;font-weight:850;border-radius:20px;padding:7px 9px;background:#edf3f7;color:#59718a;white-space:nowrap}.innovation-status{background:#fff2d9;color:#946f2e}.innovation label{display:block;font-size:10px;font-weight:750;color:#314a65;margin:12px 0 0}.innovation input,.innovation textarea,.innovation select{display:block;width:100%;margin-top:6px;border:1px solid #dce2e7;border-radius:9px;background:#fff;color:#17324f;padding:10px 11px;font:inherit;font-size:11px;outline:none;min-width:0}.innovation textarea{resize:vertical;line-height:1.5}.innovation input:focus,.innovation textarea:focus,.innovation select:focus{border-color:#8daecb;box-shadow:0 0 0 3px #eaf2f8}.innovation-two{display:grid;grid-template-columns:1fr 1fr;gap:0 11px}.innovation-subhead{margin-top:19px;padding-top:14px;border-top:1px solid #eee8df;font-size:10px;font-weight:850;letter-spacing:.08em;color:#9b793e;text-transform:uppercase}.innovation-primary,.innovation-secondary,.innovation-danger{border:0;border-radius:9px;padding:12px 14px;font-size:10px;font-weight:800;cursor:pointer}.innovation-primary{width:100%;margin-top:18px;background:#102747;color:#f4d99e}.innovation-secondary{background:#eaf1f7;color:#17324f}.innovation-danger{background:#fff0ed;color:#9b5146}.innovation-footnote{font-size:9px;line-height:1.55;color:#98a2ad;margin:10px 0 0}.innovation-empty{padding:18px;border:1px dashed #d9e0e6;border-radius:10px;color:#8a98a7;font-size:11px;line-height:1.6}.innovation-backup{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:13px}.innovation-import{display:inline-flex!important;align-items:center;gap:7px;margin:0!important;padding:10px 12px;border-radius:9px;background:#eaf1f7;color:#17324f!important;font-size:10px!important;font-weight:800!important;cursor:pointer}.innovation-import input{width:150px!important;margin:0!important;padding:0!important;border:0!important;background:transparent!important;font-size:9px!important}.innovation-drafts{display:grid;gap:7px}.innovation-draft{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;text-align:left;border:1px solid #e5e9ed;border-radius:10px;padding:11px;background:#fff;color:#17324f;cursor:pointer}.innovation-draft.chosen{border-color:#9bb8d0;background:#eef4f8}.innovation-draft b,.innovation-draft small{display:block}.innovation-draft b{font-size:11px}.innovation-draft small{font-size:9px;color:#8290a0;margin-top:4px}.innovation-draft i{font-style:normal;font-size:8px;color:#9a783b;white-space:nowrap}.innovation-checks{padding-left:17px;margin:0;color:#617388;font-size:10px;line-height:2}.innovation-checklist{display:grid;gap:8px}.innovation-checkrow{display:flex!important;align-items:flex-start;gap:9px;margin:0!important;padding:9px 10px;border:1px solid #e7ebee;border-radius:9px;background:#fff}.innovation-checkrow input{width:15px!important;height:15px!important;margin:1px 0 0!important;flex:0 0 15px;accent-color:#527b9e}.innovation-checkrow span{font-size:10px;font-weight:650;line-height:1.5;color:#405a73}.innovation-spec{display:grid;grid-template-columns:110px minmax(0,1fr);gap:9px 10px;font-size:10px;line-height:1.5}.innovation-spec b{color:#65768a}.innovation-spec span{color:#203b58;overflow-wrap:anywhere}.innovation-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:15px}.innovation-approval{display:grid;gap:5px;padding:11px;margin-top:14px;border:1px solid #eadfc9;border-radius:9px;background:#fffaf0}.innovation-approval b{font-size:8px;letter-spacing:.1em;color:#9b793e}.innovation-approval span{font-size:9px;line-height:1.55;color:#7a8795}@media(max-width:900px){.innovation-layout{grid-template-columns:1fr}}@media(max-width:560px){.innovation-hero{padding:18px;align-items:flex-start}.innovation-count{min-width:70px}.innovation-two{grid-template-columns:1fr}.innovation-card{padding:15px}.innovation-spec{grid-template-columns:95px minmax(0,1fr)}}
      `}</style>
    </div>
  );
}
