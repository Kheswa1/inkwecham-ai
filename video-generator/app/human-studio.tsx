'use client';

import { ChangeEvent, useEffect, useState } from 'react';

type PresenterMode = 'synthetic' | 'authorised-photo';

const languages = [
  'English', 'isiZulu', 'isiXhosa', 'Sesotho', 'Setswana',
  'Sepedi', 'Afrikaans', 'Xitsonga', 'siSwati', 'Tshivenda', 'isiNdebele',
];

export default function HumanStudio() {
  const [mode, setMode] = useState<PresenterMode>('synthetic');
  const [script, setScript] = useState('Welcome to InkweCham. Real checked. Real delivered.');
  const [language, setLanguage] = useState('English');
  const [photoUrl, setPhotoUrl] = useState('');
  const [photoName, setPhotoName] = useState('');
  const [consent, setConsent] = useState(false);
  const [notice, setNotice] = useState('Choose a presenter and prepare the production brief.');

  useEffect(() => {
    return () => {
      if (photoUrl.startsWith('blob:')) URL.revokeObjectURL(photoUrl);
    };
  }, [photoUrl]);

  function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setNotice('Please choose an image file.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setNotice('The image must be 10 MB or smaller for this local preview.');
      return;
    }
    if (photoUrl.startsWith('blob:')) URL.revokeObjectURL(photoUrl);
    setPhotoUrl(URL.createObjectURL(file));
    setPhotoName(file.name);
    setConsent(false);
    setNotice('Image loaded into this browser only. Confirm permission before previewing it.');
  }

  function clearPhoto() {
    if (photoUrl.startsWith('blob:')) URL.revokeObjectURL(photoUrl);
    setPhotoUrl('');
    setPhotoName('');
    setConsent(false);
    setNotice('Photo removed from this preview.');
  }

  const canPreviewPhoto = mode === 'authorised-photo' && Boolean(photoUrl) && consent;

  return (
    <div className="tool-grid human-studio-grid">
      <section className="tool-panel">
        <span className="tool-kicker">AVIDO · HUMAN STUDIO</span>
        <h2>Build a presenter-led production.</h2>
        <p className="tool-muted">
          Prepare a presenter, script and language for a future talking-photo or AI-presenter workflow.
          This first release is a local prototype, not a video-generation service.
        </p>

        <div className="human-mode-grid" role="group" aria-label="Presenter type">
          <button type="button" className={mode === 'synthetic' ? 'human-mode active' : 'human-mode'} onClick={() => setMode('synthetic')}>
            <span className="human-mode-icon">AI</span>
            <b>Synthetic presenter</b>
            <small>Concept presenter · no real person's face</small>
          </button>
          <button type="button" className={mode === 'authorised-photo' ? 'human-mode active' : 'human-mode'} onClick={() => setMode('authorised-photo')}>
            <span className="human-mode-icon">▧</span>
            <b>Authorised photo</b>
            <small>Use a photo only with the person's permission</small>
          </button>
        </div>

        {mode === 'authorised-photo' && (
          <div className="human-consent-panel">
            <label>Choose a photo for local preview
              <input type="file" accept="image/*" onChange={choosePhoto} />
            </label>
            {photoName && <p className="tool-state">Selected locally: {photoName}</p>}
            <label className="human-consent-check">
              <input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} disabled={!photoUrl} />
              <span>I confirm that I own this image or have the person's informed permission to use their likeness for this intended creative project, including any future animation or voice synchronisation.</span>
            </label>
            <p className="human-legal-note">This is an owner/user declaration, not independent identity or consent verification. Do not use a person's face or voice without permission.</p>
            {photoName && <button type="button" className="tool-secondary" onClick={clearPhoto}>Remove photo</button>}
          </div>
        )}

        <label htmlFor="human-script">Presenter script</label>
        <textarea id="human-script" value={script} onChange={e => setScript(e.target.value)} rows={6} maxLength={3000} placeholder="Write what the presenter should say…" />
        <div className="field-foot"><span>Use only approved claims and wording.</span><span>{script.length}/3000</span></div>

        <label htmlFor="human-language">Narration language</label>
        <select id="human-language" value={language} onChange={e => setLanguage(e.target.value)}>
          {languages.map(item => <option key={item} value={item}>{item}</option>)}
        </select>

        <div className="human-disabled-action">
          <button type="button" className="tool-primary" disabled>
            Talking-video generation · Not connected
          </button>
          <small>Animation, lip-sync, voice generation and MP4 export are not enabled in this prototype.</small>
        </div>
        <p className="human-notice" role="status">{notice}</p>
      </section>

      <section className="tool-panel human-preview-panel">
        <div className="tool-head">
          <div><span className="tool-kicker">PRESENTER PREVIEW</span><h3>Production setup</h3></div>
          <span className="tool-state">PROTOTYPE</span>
        </div>
        <div className="human-preview-stage">
          {mode === 'synthetic' ? (
            <div className="human-synthetic-placeholder">
              <div className="human-avatar">AI</div>
              <b>Synthetic presenter concept</b>
              <span>Illustrative placeholder · no generated person</span>
            </div>
          ) : canPreviewPhoto ? (
            <div className="human-photo-preview">
              {/* The selected image is displayed locally; it is not uploaded or stored. */}
              <img src={photoUrl} alt="User-selected authorised photo preview" />
              <span>LOCAL PHOTO PREVIEW · NOT ANIMATED</span>
            </div>
          ) : (
            <div className="human-synthetic-placeholder">
              <div className="human-avatar">+</div>
              <b>Photo preview locked</b>
              <span>Select a photo and confirm permission to view it here.</span>
            </div>
          )}
        </div>
        <div className="human-brief">
          <div><small>PRESENTER TYPE</small><b>{mode === 'synthetic' ? 'Synthetic concept' : 'Authorised photo'}</b></div>
          <div><small>LANGUAGE</small><b>{language}</b></div>
          <div><small>SCRIPT STATUS</small><b>{script.trim() ? 'Draft prepared' : 'Awaiting script'}</b></div>
          <div><small>MEDIA STATUS</small><b>{mode === 'authorised-photo' && canPreviewPhoto ? 'Local still image only' : 'No media generated'}</b></div>
        </div>
        <div className="human-reality-note">
          <b>REALITY STATUS: PROTOTYPE</b>
          <p>This screen prepares a production brief and can preview an authorised still image in this browser. It does not create facial movement, lip-sync, synthetic speech or a video file. No image is sent to a provider or saved to a server.</p>
        </div>
      </section>
    </div>
  );
}
