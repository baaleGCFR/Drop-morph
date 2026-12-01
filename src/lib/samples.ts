import type { Converter } from '../config/converters';

/**
 * One-click sample files so visitors can try any tool without hunting for a
 * file. Returns null when no realistic sample can be made in this browser.
 */
export function canMakeSample(c: Converter) {
  if (['heic-to-jpg', 'avif-to-jpg', 'gif-to-mp4', 'ppt-to-pdf'].includes(c.slug)) return false;
  if (c.category === 'video') return typeof MediaRecorder !== 'undefined' && typeof HTMLCanvasElement.prototype.captureStream === 'function';
  return true;
}

function drawPoster(ctx: CanvasRenderingContext2D, w: number, h: number, sub: string) {
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#0f172a');
  grad.addColorStop(0.55, '#065f46');
  grad.addColorStop(1, '#10b981');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.arc(w * 0.8, h * 0.22, h * 0.24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${Math.round(h / 12)}px sans-serif`;
  ctx.fillText('DropMorph sample', w * 0.1, h * 0.42);
  ctx.fillStyle = '#a7f3d0';
  ctx.font = `${Math.round(h / 22)}px sans-serif`;
  ctx.fillText(sub, w * 0.1, h * 0.52);
}

const toBlob = (c: HTMLCanvasElement, type: string, q = 0.92) =>
  new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('encode failed'))), type, q));

function wavBlob(durationSec = 2, freq = 440) {
  const sampleRate = 44100;
  const n = Math.floor(sampleRate * durationSec);
  const buf = new ArrayBuffer(44 + n * 2);
  const v = new DataView(buf);
  const w = (o: number, s: string) => [...s].forEach((ch, i) => v.setUint8(o + i, ch.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sampleRate, true); v.setUint32(28, sampleRate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  w(36, 'data'); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) {
    const t = i / sampleRate;
    const env = Math.min(1, t * 8) * Math.min(1, (durationSec - t) * 8);
    const s = (Math.sin(2 * Math.PI * freq * t) * 0.6 + Math.sin(2 * Math.PI * freq * 1.5 * t) * 0.25) * 0.5 * env;
    v.setInt16(44 + i * 2, s * 32767, true);
  }
  return new Blob([buf], { type: 'audio/wav' });
}

async function samplePdf(pages = 3) {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  for (let p = 1; p <= pages; p++) {
    const page = doc.addPage([595, 842]);
    page.drawRectangle({ x: 0, y: 760, width: 595, height: 82, color: rgb(0.02, 0.59, 0.41) });
    page.drawText(`Quarterly report — page ${p}`, { x: 50, y: 790, size: 22, font: bold, color: rgb(1, 1, 1) });
    const lines = [
      'This sample PDF was created in your browser by DropMorph.',
      'Revenue grew 18% compared with the previous quarter.',
      'Customer satisfaction stayed above 92% across all regions.',
      'Next steps: expand to two new markets and hire three engineers.'
    ];
    lines.forEach((l, i) => page.drawText(l, { x: 50, y: 700 - i * 26, size: 13, font, color: rgb(0.1, 0.12, 0.18) }));
    page.drawRectangle({ x: 50, y: 380, width: 495, height: 180, color: rgb(0.9, 0.97, 0.94) });
    [0.5, 0.75, 0.62, 0.9].forEach((h, i) =>
      page.drawRectangle({ x: 90 + i * 110, y: 400, width: 60, height: 140 * h, color: rgb(0.06, 0.73, 0.5) })
    );
  }
  return new Blob([await doc.save()], { type: 'application/pdf' });
}

async function sampleDocx() {
  const { Document, Packer, Paragraph, HeadingLevel, TextRun } = await import('docx');
  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({ text: 'Project proposal', heading: HeadingLevel.HEADING_1 }),
          new Paragraph({ children: [new TextRun('This sample Word document was created in your browser by DropMorph.')] }),
          new Paragraph({ text: 'Goals', heading: HeadingLevel.HEADING_2 }),
          new Paragraph({ text: 'Launch the new website before the end of the quarter.', bullet: { level: 0 } }),
          new Paragraph({ text: 'Grow monthly visitors to 50,000.', bullet: { level: 0 } }),
          new Paragraph({ text: 'Keep page load time under two seconds.', bullet: { level: 0 } }),
          new Paragraph({ text: 'Budget', heading: HeadingLevel.HEADING_2 }),
          new Paragraph('Design and development are covered by the existing team. Hosting costs stay close to zero because conversions run on the visitor’s device.')
        ]
      }
    ]
  });
  return Packer.toBlob(doc);
}

async function sampleVideo(): Promise<Blob> {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 360;
  const ctx = c.getContext('2d')!;
  const stream = c.captureStream(30);
  const mime = ['video/webm;codecs=vp9', 'video/webm', 'video/mp4'].find((m) => MediaRecorder.isTypeSupported(m)) || '';
  const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
  const chunks: Blob[] = [];
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const done = new Promise<void>((r) => (rec.onstop = () => r()));
  rec.start();
  const start = performance.now();
  await new Promise<void>((resolve) => {
    const frame = () => {
      const t = (performance.now() - start) / 1000;
      drawPoster(ctx, 640, 360, `Sample clip • ${t.toFixed(1)}s`);
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(80 + ((t * 200) % 480), 300, 24, 0, Math.PI * 2);
      ctx.fill();
      if (t < 2) requestAnimationFrame(frame);
      else resolve();
    };
    frame();
  });
  rec.stop();
  await done;
  return new Blob(chunks, { type: (mime || 'video/webm').split(';')[0] });
}

export async function makeSampleFile(c: Converter): Promise<File> {
  if (c.category === 'image' || c.slug === 'jpg-to-pdf') {
    if (c.slug === 'svg-to-png') {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#10b981"/><stop offset="100%" stop-color="#0f766e"/></linearGradient></defs><rect x="40" y="40" width="560" height="320" rx="36" fill="url(#g)"/><circle cx="170" cy="200" r="68" fill="#fff" fill-opacity="0.22"/><path d="M145 200 L165 220 L202 178" stroke="#fff" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round"/><text x="265" y="192" font-family="sans-serif" font-size="44" font-weight="700" fill="#fff">DropMorph</text><text x="265" y="236" font-family="sans-serif" font-size="22" fill="#d1fae5">Sample vector logo</text></svg>`;
      return new File([svg], 'sample-logo.svg', { type: 'image/svg+xml' });
    }
    const canvas = document.createElement('canvas');
    canvas.width = 1280;
    canvas.height = 853;
    const ctx = canvas.getContext('2d')!;
    if (c.slug === 'remove-background') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 1280, 853);
      ctx.fillStyle = '#059669';
      ctx.beginPath();
      ctx.arc(640, 426, 240, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(640, 426, 120, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 48px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PRODUCT', 640, 442);
    } else {
      drawPoster(ctx, 1280, 853, `${c.from} → ${c.to} • 1280 × 853 px`);
    }
    const type = c.from === 'PNG' ? 'image/png' : c.from === 'WEBP' ? 'image/webp' : 'image/jpeg';
    const ext = type.split('/')[1].replace('jpeg', 'jpg');
    return new File([await toBlob(canvas, type)], `sample-photo.${ext}`, { type });
  }
  if (c.category === 'pdf') {
    if (c.slug === 'word-to-pdf') {
      return new File([await sampleDocx()], 'sample-proposal.docx', {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      });
    }
    if (c.slug === 'excel-to-pdf') {
      const csv = 'Month,Visitors,Conversions,Revenue\nJanuary,12400,3100,"$1,240"\nFebruary,15800,4020,"$1,610"\nMarch,21300,5480,"$2,190"\nApril,26900,7010,"$2,800"\n';
      return new File([csv], 'sample-sales.csv', { type: 'text/csv' });
    }
    return new File([await samplePdf(3)], 'sample-report.pdf', { type: 'application/pdf' });
  }
  if (c.category === 'audio') return new File([wavBlob(2.5, 523.25)], 'sample-tone.wav', { type: 'audio/wav' });
  const vid = await sampleVideo();
  const ext = vid.type.includes('mp4') ? 'mp4' : 'webm';
  return new File([vid], `sample-clip.${ext}`, { type: vid.type });
}
