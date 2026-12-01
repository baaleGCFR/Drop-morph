import { PDFDocument } from 'pdf-lib';
import { parsePageRange, stripExt, extOf } from '../format';
import { encodeCanvas, loadImage } from './image';
import { openPdf, renderPage } from './pdfjs';
import { result, type ConversionResult, type EngineContext } from './types';

const toBlob = (bytes: Uint8Array, type = 'application/pdf') => new Blob([bytes], { type });

async function loadPdfLib(file: File) {
  try {
    return await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: false });
  } catch (err) {
    if (/encrypt/i.test(String((err as Error)?.message))) {
      throw new Error(`"${file.name}" is password-protected. Remove the password and try again.`);
    }
    throw new Error(`"${file.name}" could not be read as a PDF. It may be damaged.`);
  }
}

/** Images → one PDF, one page per image, sized to the image (fits A4 width). */
export async function imagesToPdf(files: File[], { onProgress }: EngineContext): Promise<ConversionResult[]> {
  const doc = await PDFDocument.create();
  doc.setProducer('DropMorph');
  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    onProgress(Math.round((i / files.length) * 90), `Adding ${f.name}`);
    const bytes = new Uint8Array(await f.arrayBuffer());
    const isPng = extOf(f.name) === 'png' || f.type === 'image/png';
    const isJpg = /jpe?g/.test(extOf(f.name)) || f.type === 'image/jpeg';
    let embedded;
    if (isPng) embedded = await doc.embedPng(bytes);
    else if (isJpg) embedded = await doc.embedJpg(bytes);
    else {
      // Other formats: re-encode through canvas to JPG
      const img = await loadImage(f, f.name);
      const c = document.createElement('canvas');
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0);
      embedded = await doc.embedJpg(new Uint8Array(await (await encodeCanvas(c, 'image/jpeg', 0.92)).arrayBuffer()));
    }
    const scale = Math.min(1, 595.28 / embedded.width);
    const w = embedded.width * scale;
    const h = embedded.height * scale;
    const page = doc.addPage([w, h]);
    page.drawImage(embedded, { x: 0, y: 0, width: w, height: h });
  }
  const bytes = await doc.save();
  const total = files.reduce((a, f) => a + f.size, 0);
  return [
    result({
      originalName: files.length > 1 ? `${files.length} images` : files[0].name,
      outputName: files.length > 1 ? 'dropmorph-images.pdf' : `${stripExt(files[0].name)}.pdf`,
      originalSize: total,
      blob: toBlob(bytes),
      previewType: 'pdf',
      meta: `${files.length} page${files.length > 1 ? 's' : ''} • PDF`
    })
  ];
}

export async function mergePdfs(files: File[], { onProgress }: EngineContext): Promise<ConversionResult[]> {
  if (files.length < 2) throw new Error('Add at least two PDF files to merge.');
  const out = await PDFDocument.create();
  out.setProducer('DropMorph');
  for (let i = 0; i < files.length; i++) {
    onProgress(Math.round((i / files.length) * 90), `Merging ${files[i].name}`);
    const src = await loadPdfLib(files[i]);
    const pages = await out.copyPages(src, src.getPageIndices());
    pages.forEach((p) => out.addPage(p));
  }
  const bytes = await out.save();
  return [
    result({
      originalName: `${files.length} PDFs`,
      outputName: 'dropmorph-merged.pdf',
      originalSize: files.reduce((a, f) => a + f.size, 0),
      blob: toBlob(bytes),
      previewType: 'pdf',
      meta: `${out.getPageCount()} pages • ${files.length} files merged`
    })
  ];
}

export async function splitPdf(file: File, { options }: EngineContext): Promise<ConversionResult> {
  const src = await loadPdfLib(file);
  const total = src.getPageCount();
  const indexes = parsePageRange(options.pageRange, total);
  if (!indexes.length) throw new Error(`No valid pages in "${options.pageRange}". "${file.name}" has ${total} page${total > 1 ? 's' : ''}.`);
  const out = await PDFDocument.create();
  const pages = await out.copyPages(src, indexes);
  pages.forEach((p) => out.addPage(p));
  const bytes = await out.save();
  const label = options.pageRange.replace(/\s+/g, '').replace(/[^0-9,-]/g, '');
  return result({
    originalName: file.name,
    outputName: `${stripExt(file.name)}-pages-${label || 'selection'}.pdf`,
    originalSize: file.size,
    blob: toBlob(bytes),
    previewType: 'pdf',
    meta: `${indexes.length} of ${total} pages`
  });
}

export async function pdfToImages(file: File, { options, onProgress }: EngineContext): Promise<ConversionResult[]> {
  const doc = await openPdf(file);
  const q = Math.max(0.3, options.quality / 100);
  const out: ConversionResult[] = [];
  const base = stripExt(file.name);
  for (let p = 1; p <= doc.numPages; p++) {
    onProgress(Math.round(((p - 1) / doc.numPages) * 100), `Rendering page ${p} of ${doc.numPages}`);
    const { canvas } = await renderPage(doc, p, 2); // 144 DPI
    const blob = await encodeCanvas(canvas, 'image/jpeg', q);
    out.push(
      result({
        originalName: file.name,
        outputName: doc.numPages > 1 ? `${base}-page-${String(p).padStart(2, '0')}.jpg` : `${base}.jpg`,
        originalSize: p === 1 ? file.size : 0,
        blob,
        previewType: 'image',
        meta: `Page ${p} • ${canvas.width} × ${canvas.height} px`
      })
    );
    canvas.width = 0;
  }
  await doc.destroy();
  return out;
}

export async function compressPdf(file: File, { options, onProgress }: EngineContext): Promise<ConversionResult> {
  const doc = await openPdf(file);
  const q = Math.max(0.2, Math.min(0.92, options.quality / 100));
  // Lower quality also lowers resolution: 150 DPI at top, ~90 DPI at bottom
  const scale = 1.25 + (q - 0.2) * 1.1;
  const out = await PDFDocument.create();
  out.setProducer('DropMorph');
  for (let p = 1; p <= doc.numPages; p++) {
    onProgress(Math.round(((p - 1) / doc.numPages) * 95), `Compressing page ${p} of ${doc.numPages}`);
    const { canvas, widthPt, heightPt } = await renderPage(doc, p, scale);
    const jpg = await encodeCanvas(canvas, 'image/jpeg', q);
    canvas.width = 0;
    const img = await out.embedJpg(new Uint8Array(await jpg.arrayBuffer()));
    const page = out.addPage([widthPt, heightPt]);
    page.drawImage(img, { x: 0, y: 0, width: widthPt, height: heightPt });
  }
  const pages = doc.numPages;
  await doc.destroy();
  const bytes = await out.save();
  if (bytes.length >= file.size) {
    return result({
      originalName: file.name,
      outputName: file.name,
      originalSize: file.size,
      blob: file,
      previewType: 'pdf',
      meta: `${pages} pages`,
      notice: 'This PDF is already compact (it is probably mostly text). Compressing would have made it bigger, so you get the original back.'
    });
  }
  return result({
    originalName: file.name,
    outputName: `${stripExt(file.name)}-compressed.pdf`,
    originalSize: file.size,
    blob: toBlob(bytes),
    previewType: 'pdf',
    meta: `${pages} pages • quality ${options.quality}%`
  });
}

/** Extract text lines from every page, grouping glyph runs by baseline. */
export async function extractPdfText(file: File, onPage?: (p: number, total: number) => void) {
  const doc = await openPdf(file);
  const pages: string[][] = [];
  for (let p = 1; p <= doc.numPages; p++) {
    onPage?.(p, doc.numPages);
    const page = await doc.getPage(p);
    const content = await page.getTextContent();
    type Item = { str: string; transform: number[]; height: number; hasEOL?: boolean };
    const items = (content.items as Item[]).filter((i) => 'str' in i);
    const lines: { y: number; h: number; parts: { x: number; s: string }[] }[] = [];
    for (const it of items) {
      if (!it.str) continue;
      const y = it.transform[5];
      const x = it.transform[4];
      const h = it.height || Math.abs(it.transform[3]) || 10;
      const line = lines.find((l) => Math.abs(l.y - y) < h * 0.5);
      if (line) line.parts.push({ x, s: it.str });
      else lines.push({ y, h, parts: [{ x, s: it.str }] });
    }
    lines.sort((a, b) => b.y - a.y);
    // Insert blank lines where the vertical gap suggests a new paragraph
    const out: string[] = [];
    lines.forEach((l, i) => {
      const text = l.parts.sort((a, b) => a.x - b.x).map((pp) => pp.s).join(' ').replace(/\s+/g, ' ').trim();
      if (i > 0 && lines[i - 1].y - l.y > l.h * 1.9) out.push('');
      out.push(text);
    });
    pages.push(out);
    page.cleanup();
  }
  await doc.destroy();
  return pages;
}

export async function pdfToWord(file: File, { onProgress }: EngineContext): Promise<ConversionResult> {
  const pages = await extractPdfText(file, (p, t) => onProgress(Math.round((p / t) * 70), `Reading page ${p} of ${t}`));
  const hasText = pages.some((pg) => pg.some((l) => l.trim().length > 0));
  if (!hasText) {
    throw new Error(`"${file.name}" has no selectable text (it is probably a scan). Use the PDF OCR tool to read scanned pages.`);
  }
  onProgress(80, 'Building Word document');
  const { Document, Packer, Paragraph, TextRun, PageBreak } = await import('docx');
  const children: InstanceType<typeof Paragraph>[] = [];
  pages.forEach((lines, pi) => {
    // Merge consecutive lines into paragraphs separated by blank lines
    let buf: string[] = [];
    const flush = () => {
      if (buf.length) children.push(new Paragraph({ children: [new TextRun(buf.join(' '))], spacing: { after: 160 } }));
      buf = [];
    };
    lines.forEach((l) => (l === '' ? flush() : buf.push(l)));
    flush();
    if (pi < pages.length - 1) children.push(new Paragraph({ children: [new PageBreak()] }));
  });
  const docx = new Document({
    creator: 'DropMorph',
    title: stripExt(file.name),
    styles: { default: { document: { run: { font: 'Calibri', size: 22 } } } },
    sections: [{ children }]
  });
  const blob = await Packer.toBlob(docx);
  const preview = pages
    .map((ls, i) => `— Page ${i + 1} —\n${ls.join('\n')}`)
    .join('\n\n')
    .slice(0, 4000);
  return result({
    originalName: file.name,
    outputName: `${stripExt(file.name)}.docx`,
    originalSize: file.size,
    blob,
    previewType: 'text',
    previewText: preview,
    meta: `${pages.length} page${pages.length > 1 ? 's' : ''} • Word .docx`
  });
}
