import { extOf, stripExt } from '../format';
import { openPdf, renderPage } from './pdfjs';
import { result, type ConversionResult, type EngineContext } from './types';

const MAX_OCR_PAGES = 20;

export async function ocrFile(file: File, { onProgress }: EngineContext): Promise<ConversionResult> {
  onProgress(3, 'Loading OCR engine (first time only)');
  const { createWorker } = await import('tesseract.js');
  let pageLabel = '';
  let base = 0;
  let span = 100;
  const worker = await createWorker('eng', 1, {
    logger: (m: { status: string; progress: number }) => {
      if (m.status === 'recognizing text') onProgress(Math.round(base + m.progress * span), `Reading text${pageLabel}`);
      else if (m.status.includes('loading')) onProgress(5, 'Loading OCR engine (first time only)');
    }
  });

  try {
    const isPdf = extOf(file.name) === 'pdf' || file.type === 'application/pdf';
    const chunks: string[] = [];
    let confidence = 0;
    let pages = 1;
    if (isPdf) {
      const doc = await openPdf(file);
      pages = Math.min(doc.numPages, MAX_OCR_PAGES);
      span = 100 / pages;
      for (let p = 1; p <= pages; p++) {
        base = (p - 1) * span;
        pageLabel = ` • page ${p} of ${pages}`;
        const { canvas } = await renderPage(doc, p, 2.2);
        const { data } = await worker.recognize(canvas);
        chunks.push(pages > 1 ? `— Page ${p} —\n${data.text.trim()}` : data.text.trim());
        confidence += data.confidence;
        canvas.width = 0;
      }
      if (doc.numPages > MAX_OCR_PAGES) chunks.push(`\n[Stopped after ${MAX_OCR_PAGES} pages. Split the PDF to read the rest.]`);
      await doc.destroy();
    } else {
      const { data } = await worker.recognize(file);
      chunks.push(data.text.trim());
      confidence = data.confidence;
    }
    const text = chunks.join('\n\n').trim();
    if (!text) throw new Error(`No readable text was found in "${file.name}". Try a sharper scan or photo.`);
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    return result({
      originalName: file.name,
      outputName: `${stripExt(file.name)}-text.txt`,
      originalSize: file.size,
      blob,
      previewType: 'text',
      previewText: text,
      meta: `${pages} page${pages > 1 ? 's' : ''} • ${Math.round(confidence / pages)}% confidence`
    });
  } finally {
    await worker.terminate();
  }
}
