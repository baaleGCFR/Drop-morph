import type { PDFDocumentProxy } from 'pdfjs-dist';

let loader: Promise<typeof import('pdfjs-dist')> | null = null;

/** Lazily load pdf.js (legacy build for wider browser support) with its worker. */
export function getPdfjs() {
  if (!loader) {
    loader = (async () => {
      const [lib, worker] = await Promise.all([
        import('pdfjs-dist/legacy/build/pdf.mjs') as unknown as Promise<typeof import('pdfjs-dist')>,
        import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url')
      ]);
      lib.GlobalWorkerOptions.workerSrc = (worker as { default: string }).default;
      return lib;
    })();
  }
  return loader;
}

export async function openPdf(file: Blob): Promise<PDFDocumentProxy> {
  const pdfjs = await getPdfjs();
  const data = new Uint8Array(await file.arrayBuffer());
  try {
    return await pdfjs.getDocument({ data, isEvalSupported: false }).promise;
  } catch (err) {
    const msg = (err as Error)?.name === 'PasswordException'
      ? 'This PDF is password-protected. Remove the password and try again.'
      : 'This file could not be read as a PDF. It may be damaged.';
    throw new Error(msg);
  }
}

/** Render one page to a canvas at a given scale (1 = 72 DPI). */
export async function renderPage(doc: PDFDocumentProxy, pageNumber: number, scale: number) {
  const page = await doc.getPage(pageNumber);
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, viewport }).promise;
  const base = page.getViewport({ scale: 1 });
  page.cleanup();
  return { canvas, widthPt: base.width, heightPt: base.height };
}
