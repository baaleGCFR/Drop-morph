import { extOf, stripExt } from '../format';
import { layoutPdf, type Block } from './pdfText';
import { result, type ConversionResult, type EngineContext } from './types';

const pdfBlob = (bytes: Uint8Array) => new Blob([bytes], { type: 'application/pdf' });

function htmlToBlocks(html: string): Block[] {
  const dom = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html');
  const blocks: Block[] = [];
  const walk = (el: Element) => {
    for (const node of Array.from(el.children)) {
      const tag = node.tagName.toLowerCase();
      const text = (node.textContent || '').replace(/\s+/g, ' ').trim();
      if (tag === 'h1') blocks.push({ kind: 'h1', text });
      else if (tag === 'h2') blocks.push({ kind: 'h2', text });
      else if (/^h[3-6]$/.test(tag)) blocks.push({ kind: 'h3', text });
      else if (tag === 'p') blocks.push({ kind: 'p', text });
      else if (tag === 'ul' || tag === 'ol') {
        node.querySelectorAll(':scope > li').forEach((li) => blocks.push({ kind: 'li', text: (li.textContent || '').replace(/\s+/g, ' ').trim() }));
      } else if (tag === 'table') {
        const rows = Array.from(node.querySelectorAll('tr')).map((tr) =>
          Array.from(tr.querySelectorAll('td,th')).map((td) => (td.textContent || '').replace(/\s+/g, ' ').trim())
        );
        if (rows.length) blocks.push({ kind: 'table', rows });
      } else if (node.children.length) walk(node);
      else if (text) blocks.push({ kind: 'p', text });
    }
  };
  walk(dom.body);
  return blocks;
}

function textToBlocks(text: string, markdown: boolean): Block[] {
  const blocks: Block[] = [];
  let para: string[] = [];
  const flush = () => {
    if (para.length) blocks.push({ kind: 'p', text: para.join(' ') });
    para = [];
  };
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trimEnd();
    if (!line.trim()) { flush(); continue; }
    if (markdown) {
      const h = line.match(/^(#{1,3})\s+(.*)$/);
      if (h) { flush(); blocks.push({ kind: (['h1', 'h2', 'h3'] as const)[h[1].length - 1], text: h[2] }); continue; }
      const li = line.match(/^\s*(?:[-*+]|\d+\.)\s+(.*)$/);
      if (li) { flush(); blocks.push({ kind: 'li', text: li[1] }); continue; }
    }
    para.push(line.trim());
  }
  flush();
  return blocks;
}

async function wordToBlocks(file: File): Promise<Block[]> {
  const ext = extOf(file.name);
  if (ext === 'txt' || ext === 'md' || file.type.startsWith('text/')) {
    return textToBlocks(await file.text(), ext === 'md');
  }
  if (ext === 'doc') {
    throw new Error(`"${file.name}" is an old .doc file. Open it in Word or Google Docs, save it as .docx, then try again.`);
  }
  const mammoth = await import('mammoth');
  try {
    const { value } = await mammoth.convertToHtml({ arrayBuffer: await file.arrayBuffer() });
    return htmlToBlocks(value);
  } catch {
    throw new Error(`"${file.name}" could not be read as a Word .docx document.`);
  }
}

async function sheetToBlocks(file: File): Promise<Block[]> {
  const XLSX = await import('xlsx');
  let wb;
  try {
    wb = XLSX.read(new Uint8Array(await file.arrayBuffer()), { type: 'array', cellDates: true });
  } catch {
    throw new Error(`"${file.name}" could not be read as a spreadsheet.`);
  }
  const blocks: Block[] = [];
  wb.SheetNames.forEach((name, i) => {
    const rows = XLSX.utils.sheet_to_json<unknown[]>(wb.Sheets[name], { header: 1, raw: false, defval: '' }) as unknown[][];
    if (!rows.length) return;
    if (i > 0) blocks.push({ kind: 'pagebreak' });
    blocks.push({ kind: 'table', title: wb.SheetNames.length > 1 ? name : undefined, rows: rows.map((r) => r.map((c) => String(c ?? ''))) });
  });
  if (!blocks.length) throw new Error(`"${file.name}" has no data in any sheet.`);
  return blocks;
}

async function slidesToBlocks(file: File): Promise<Block[]> {
  if (extOf(file.name) === 'ppt') {
    throw new Error(`"${file.name}" is an old .ppt file. Open it in PowerPoint or Google Slides, save it as .pptx, then try again.`);
  }
  const { default: JSZip } = await import('jszip');
  let zip;
  try {
    zip = await JSZip.loadAsync(await file.arrayBuffer());
  } catch {
    throw new Error(`"${file.name}" could not be read as a PowerPoint .pptx file.`);
  }
  const slideFiles = Object.keys(zip.files)
    .filter((p) => /^ppt\/slides\/slide\d+\.xml$/.test(p))
    .sort((a, b) => parseInt(a.match(/(\d+)\.xml$/)![1], 10) - parseInt(b.match(/(\d+)\.xml$/)![1], 10));
  if (!slideFiles.length) throw new Error(`No slides found in "${file.name}".`);
  const A = 'http://schemas.openxmlformats.org/drawingml/2006/main';
  const blocks: Block[] = [{ kind: 'small', text: `${stripExt(file.name)} • ${slideFiles.length} slides • text handout` }];
  for (let i = 0; i < slideFiles.length; i++) {
    const xml = await zip.file(slideFiles[i])!.async('string');
    const dom = new DOMParser().parseFromString(xml, 'application/xml');
    const paras = Array.from(dom.getElementsByTagNameNS(A, 'p'))
      .map((p) => Array.from(p.getElementsByTagNameNS(A, 't')).map((t) => t.textContent || '').join('').trim())
      .filter(Boolean);
    if (i > 0) blocks.push({ kind: 'pagebreak' });
    blocks.push({ kind: 'small', text: `Slide ${i + 1} of ${slideFiles.length}` });
    if (!paras.length) {
      blocks.push({ kind: 'p', text: '(This slide has no text.)' });
      continue;
    }
    blocks.push({ kind: 'h2', text: paras[0] });
    paras.slice(1).forEach((t) => blocks.push({ kind: 'li', text: t }));
  }
  return blocks;
}

export async function officeToPdf(file: File, { converter, onProgress }: EngineContext): Promise<ConversionResult> {
  onProgress(20, `Reading ${file.name}`);
  const blocks =
    converter.slug === 'excel-to-pdf'
      ? await sheetToBlocks(file)
      : converter.slug === 'ppt-to-pdf'
      ? await slidesToBlocks(file)
      : await wordToBlocks(file);
  if (!blocks.length) throw new Error(`"${file.name}" looks empty.`);
  onProgress(70, 'Laying out PDF pages');
  const { bytes, pages } = await layoutPdf(blocks, stripExt(file.name));
  return result({
    originalName: file.name,
    outputName: `${stripExt(file.name)}.pdf`,
    originalSize: file.size,
    blob: pdfBlob(bytes),
    previewType: 'pdf',
    meta: `${pages} page${pages > 1 ? 's' : ''} • PDF`
  });
}
