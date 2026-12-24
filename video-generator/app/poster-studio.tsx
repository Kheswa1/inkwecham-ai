'use client';

import { ChangeEvent, useEffect, useRef, useState } from 'react';

type Format = 'portrait' | 'square';

export default function PosterStudio() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [headline, setHeadline] = useState('OUR ROOTS RUN DEEP');
  const [subline, setSubline] = useState('Wear the story. Build the future.');
  const [price, setPrice] = useState('R350');
  const [imageUrl, setImageUrl] = useState('');
  const [format, setFormat] = useState<Format>('portrait');
  const [imageName, setImageName] = useState('');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = format === 'portrait' ? 720 : 1080;
    const height = format === 'portrait' ? 1280 : 1080;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#F5F0E8';
    ctx.fillRect(0, 0, width, height);
    const photoHeight = Math.round(height * 0.66);
    const drawCopy = () => {
      ctx.fillStyle = '#0F1F3D';
      ctx.fillRect(0, photoHeight, width, height - photoHeight);
      ctx.fillStyle = '#C9A86A';
      ctx.fillRect(0, photoHeight, width, 12);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#E9D5A5';
      ctx.font = '700 23px Arial, sans-serif';
      ctx.fillText('INKWECHAM  ·  REAL CHECKED. REAL DELIVERED.', width / 2, photoHeight + 62);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 ' + (format === 'portrait' ? '54px' : '60px') + ' Arial, sans-serif';
      const words = headline.trim().toUpperCase().split(/\\s+/);
      const lines: string[] = [];
      let line = '';
      for (const word of words) {
        const next = line ? line + ' ' + word : word;
        if (ctx.measureText(next).width > width - 90 && line) { lines.push(line); line = word; }
        else line = next;
      }
      if (line) lines.push(line);
      lines.slice(0, 2).forEach((item, i) => ctx.fillText(item, width / 2, photoHeight + 145 + i * 66));
      ctx.fillStyle = '#D9E6F1';
      ctx.font = '28px Arial, sans-serif';
      ctx.fillText(subline.slice(0, 52), width / 2, photoHeight + 300);
      if (price.trim()) {
        const label = price.trim().slice(0, 18);
        ctx.font = '900 42px Arial, sans-serif';
        const pillWidth = Math.max(150, ctx.measureText(label).width + 64);
        const pillX = (width - pillWidth) / 2;
        ctx.fillStyle = '#C9A86A';
        ctx.beginPath(); ctx.roundRect(pillX, height - 150, pillWidth, 78, 18); ctx.fill();
        ctx.fillStyle = '#0F1F3D';
        ctx.fillText(label, width / 2, height - 98);
      }
      ctx.fillStyle = '#D9E6F1';
      ctx.font = '20px Arial, sans-serif';
      ctx.fillText('MESSAGE INKWECHAM TO ENQUIRE', width / 2, height - 34);
    };

    if (!imageUrl) {
      ctx.fillStyle = '#E8EDF3';
      ctx.fillRect(0, 0, width, photoHeight);
      ctx.fillStyle = '#0F1F3D';
      ctx.textAlign = 'center';
      ctx.font = '700 32px Arial, sans-serif';
      ctx.fillText('ADD YOUR PRODUCT PHOTO', width / 2, photoHeight / 2);
      drawCopy();
      return;
    }
    const image = new Image();
    image.onload = () => {
      const scale = Math.max(width / image.width, photoHeight / image.height);
      const sw = width / scale;
      const sh = photoHeight / scale;
      ctx.drawImage(image, (image.width - sw) / 2, (image.height - sh) / 2, sw, sh, 0, 0, width, photoHeight);
      drawCopy();
    };
    image.onerror = () => drawCopy();
    image.src = imageUrl;
  }, [headline, subline, price, imageUrl, format]);

  function chooseImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setImageUrl(URL.createObjectURL(file));
    setImageName(file.name);
  }

  function download() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'inkwecham-promo-poster.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  return <div className="tool-grid poster-grid">
    <section className="tool-panel">
      <span className="tool-kicker">LOCAL POSTER DESIGNER</span>
      <h2>Create a product advert.</h2>
      <p className="tool-muted">Upload a real product photo, edit the wording and export a branded PNG. Your image stays on this device. Confirm stock and prices before publishing.</p>
      <label>Product photo<input type="file" accept="image/*" onChange={chooseImage} /></label>
      {imageName && <p className="tool-state">Selected: {imageName}</p>}
      <label>Headline<input value={headline} maxLength={70} onChange={e => setHeadline(e.target.value)} /></label>
      <label>Supporting message<input value={subline} maxLength={90} onChange={e => setSubline(e.target.value)} /></label>
      <label>Price / offer<input value={price} maxLength={18} onChange={e => setPrice(e.target.value)} placeholder="Leave blank to hide price" /></label>
      <label>Poster format<select value={format} onChange={e => setFormat(e.target.value as Format)}><option value="portrait">Portrait · 9:16</option><option value="square">Square · 1:1</option></select></label>
      <button className="tool-primary" onClick={download}>Download PNG poster</button>
    </section>
    <section className="tool-panel">
      <div className="tool-head"><div><span className="tool-kicker">LIVE PREVIEW</span><h3>InkweCham campaign artwork</h3></div><span className="tool-state">LOCAL</span></div>
      <canvas ref={canvasRef} className="poster-canvas" aria-label="Poster preview" />
    </section>
  </div>;
}
