import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';

/**
 * Minimal text-layout engine on top of pdf-lib, used by the Word, Excel and
 * PowerPoint to PDF tools. Standard PDF fonts only cover Western characters,
 * so anything else is replaced rather than crashing the conversion.
 */

export type Block =
  | { kind: 'h1' | 'h2' | 'h3' | 'p' | 'li' | 'small'; text: string }
  | { kind: 'pagebreak' }
  | { kind: 'table'; title?: string; rows: string[][] };

const A4: [number, number] = [595.28, 841.89];
const MARGIN = 56;

const charCache = new Map<string, boolean>();
export function sanitize(font: PDFFont, text: string) {
  let out = '';
  for (const ch of text.replace(/\t/g, '    ').replace(/[\r\n]+/g, ' ')) {
    let ok = charCache.get(ch);
    if (ok === undefined) {
      try {
        font.encodeText(ch);
        ok = true;
      } catch {
        ok = false;
      }
      charCache.set(ch, ok);
    }
    out += ok ? ch : '?';
  }
  return out;
}

function wrap(font: PDFFont, text: string, size: number, maxWidth: number) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(test, size) <= maxWidth) {
      line = test;
      continue;
    }
    if (line) lines.push(line);
    // Break very long words
    let w = word;
    while (font.widthOfTextAtSize(w, size) > maxWidth && w.length > 1) {
      let cut = w.length - 1;
      while (cut > 1 && font.widthOfTextAtSize(w.slice(0, cut), size) > maxWidth) cut--;
      lines.push(w.slice(0, cut));
      w = w.slice(cut);
    }
    line = w;
  }
  if (line) lines.push(line);
  return lines.length ? lines : [''];
}

export async function layoutPdf(blocks: Block[], title: string): Promise<{ bytes: Uint8Array; pages: number }> {
  const doc = await PDFDocument.create();
  doc.setTitle(title);
  doc.setProducer('DropMorph');
  doc.setCreator('DropMorph (in-browser)');
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);

  let page: PDFPage = doc.addPage(A4);
  let [pw, ph] = A4;
  let y = ph - MARGIN;
  const newPage = (size: [number, number] = A4) => {
    page = doc.addPage(size);
    [pw, ph] = size;
    y = ph - MARGIN;
  };
  const ensure = (h: number) => {
    if (y - h < MARGIN) newPage([pw, ph]);
  };

  const styles = {
    h1: { font: bold, size: 20, gapBefore: 10, gapAfter: 8, color: rgb(0.06, 0.09, 0.16) },
    h2: { font: bold, size: 15, gapBefore: 10, gapAfter: 6, color: rgb(0.06, 0.09, 0.16) },
    h3: { font: bold, size: 12.5, gapBefore: 8, gapAfter: 4, color: rgb(0.06, 0.09, 0.16) },
    p: { font: regular, size: 11, gapBefore: 0, gapAfter: 7, color: rgb(0.13, 0.16, 0.22) },
    li: { font: regular, size: 11, gapBefore: 0, gapAfter: 4, color: rgb(0.13, 0.16, 0.22) },
    small: { font: regular, size: 9, gapBefore: 0, gapAfter: 6, color: rgb(0.4, 0.45, 0.52) }
  } as const;

  let first = true;
  for (const block of blocks) {
    if (block.kind === 'pagebreak') {
      if (!first) newPage();
      continue;
    }
    first = false;

    if (block.kind === 'table') {
      drawTable(block.rows, block.title);
      continue;
    }

    const st = styles[block.kind];
    const indent = block.kind === 'li' ? 16 : 0;
    const lineH = st.size * 1.35;
    const text = sanitize(st.font, block.text.trim());
    if (!text) continue;
    const lines = wrap(st.font, text, st.size, pw - MARGIN * 2 - indent);
    y -= st.gapBefore;
    lines.forEach((ln, i) => {
      ensure(lineH);
      if (block.kind === 'li' && i === 0) {
        page.drawText('•', { x: MARGIN + 4, y: y - st.size, size: st.size, font: regular, color: st.color });
      }
      page.drawText(ln, { x: MARGIN + indent, y: y - st.size, size: st.size, font: st.font, color: st.color });
      y -= lineH;
    });
    y -= st.gapAfter;
  }

  function drawTable(rowsIn: string[][], tableTitle?: string) {
    const rows = rowsIn.filter((r) => r.some((c) => String(c ?? '').trim() !== ''));
    const cols = Math.max(1, ...rows.map((r) => r.length));
    const size = cols > 8 ? 7.5 : 9;
    const pad = 4;
    const rowH = size + pad * 2;
    // Measure natural column widths (capped)
    const natural = Array.from({ length: cols }, (_, ci) =>
      Math.min(
        180,
        Math.max(28, ...rows.slice(0, 200).map((r, ri) => (ri === 0 ? bold : regular).widthOfTextAtSize(sanitize(ri === 0 ? bold : regular, String(r[ci] ?? '')), size) + pad * 2 + 1))
      )
    );
    const totalNatural = natural.reduce((a, b) => a + b, 0);
    const landscape = totalNatural > A4[0] - MARGIN * 2;
    const size2: [number, number] = landscape ? [A4[1], A4[0]] : A4;
    newPageIfNeeded(size2);
    const avail = pw - MARGIN * 2;
    const scale = Math.min(1, avail / totalNatural);
    const widths = natural.map((w) => w * scale);

    if (tableTitle) {
      ensure(24);
      page.drawText(sanitize(bold, tableTitle), { x: MARGIN, y: y - 14, size: 14, font: bold, color: rgb(0.06, 0.09, 0.16) });
      y -= 26;
    }

    rows.forEach((row, ri) => {
      if (y - rowH < MARGIN) newPage([pw, ph]);
      let x = MARGIN;
      const isHeader = ri === 0;
      if (isHeader || ri % 2 === 0) {
        page.drawRectangle({
          x: MARGIN,
          y: y - rowH,
          width: widths.reduce((a, b) => a + b, 0),
          height: rowH,
          color: isHeader ? rgb(0.9, 0.97, 0.94) : rgb(0.97, 0.98, 0.99)
        });
      }
      for (let ci = 0; ci < cols; ci++) {
        const f = isHeader ? bold : regular;
        let txt = sanitize(f, String(row[ci] ?? ''));
        const maxW = widths[ci] - pad * 2;
        if (f.widthOfTextAtSize(txt, size) > maxW) {
          while (txt.length > 1 && f.widthOfTextAtSize(`${txt}…`, size) > maxW) txt = txt.slice(0, -1);
          txt = `${txt}…`;
        }
        page.drawText(txt, { x: x + pad, y: y - pad - size + 1.5, size, font: f, color: rgb(0.13, 0.16, 0.22) });
        x += widths[ci];
      }
      page.drawLine({
        start: { x: MARGIN, y: y - rowH },
        end: { x: MARGIN + widths.reduce((a, b) => a + b, 0), y: y - rowH },
        thickness: 0.4,
        color: rgb(0.85, 0.87, 0.9)
      });
      y -= rowH;
    });
    y -= 16;
  }

  function newPageIfNeeded(size: [number, number]) {
    const fresh = y === ph - MARGIN;
    if (size[0] !== pw || !fresh) newPage(size);
  }

  // Remove a leading empty page if a table forced a new orientation immediately
  if (doc.getPageCount() > 1) {
    const firstPage = doc.getPage(0);
    if (firstPage.node.Contents() === undefined) doc.removePage(0);
  }

  const bytes = await doc.save();
  return { bytes, pages: doc.getPageCount() };
}
