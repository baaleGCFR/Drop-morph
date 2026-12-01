import type { Converter } from '../../config/converters';
import type { ConversionResult, ConvertOptions, ProgressReporter } from './types';

export * from './types';

/**
 * Runs a batch through the right engine. Each engine is a separate chunk that
 * is only downloaded when a visitor actually converts something, which keeps
 * every page fast (and good for SEO / ad viewability).
 */
export async function runConversion(
  files: File[],
  converter: Converter,
  options: ConvertOptions,
  onProgress: ProgressReporter
): Promise<ConversionResult[]> {
  const ctx = { converter, options, onProgress };
  const op = converter.operation;

  if (op === 'jpg-to-pdf') return (await import('./pdf')).imagesToPdf(files, ctx);
  if (op === 'pdf-merge') return (await import('./pdf')).mergePdfs(files, ctx);

  const results: ConversionResult[] = [];
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    // Map each file's 0-100 progress into its share of the batch
    const sub: ProgressReporter = (p, label) =>
      onProgress(Math.round(((i + p / 100) / files.length) * 100), files.length > 1 ? `${label ?? 'Converting'} (${i + 1}/${files.length})` : label);
    const fileCtx = { ...ctx, onProgress: sub };
    sub(1, `Starting ${file.name}`);

    switch (op) {
      case 'image-convert':
      case 'image-compress':
      case 'image-resize':
      case 'image-crop':
      case 'image-remove-bg':
        results.push(await (await import('./image')).convertImage(file, fileCtx));
        break;
      case 'pdf-to-jpg':
        results.push(...(await (await import('./pdf')).pdfToImages(file, fileCtx)));
        break;
      case 'pdf-to-word':
        results.push(await (await import('./pdf')).pdfToWord(file, fileCtx));
        break;
      case 'pdf-split':
        results.push(await (await import('./pdf')).splitPdf(file, fileCtx));
        break;
      case 'pdf-compress':
        results.push(await (await import('./pdf')).compressPdf(file, fileCtx));
        break;
      case 'doc-to-pdf':
        results.push(await (await import('./office')).officeToPdf(file, fileCtx));
        break;
      case 'pdf-ocr':
        results.push(await (await import('./ocr')).ocrFile(file, fileCtx));
        break;
      case 'audio-extract':
        results.push(await (await import('./media')).toMp3(file, fileCtx));
        break;
      case 'video-convert':
        results.push(await (await import('./media')).convertVideo(file, fileCtx));
        break;
      default:
        throw new Error('This tool is not available yet.');
    }
  }
  onProgress(100, 'Done');
  return results;
}

export async function zipResults(results: ConversionResult[]): Promise<Blob> {
  const { default: JSZip } = await import('jszip');
  const zip = new JSZip();
  const used = new Map<string, number>();
  for (const r of results) {
    let name = r.outputName;
    const n = used.get(name) ?? 0;
    if (n > 0) name = name.replace(/(\.[^.]+)?$/, (ext) => `-${n + 1}${ext}`);
    used.set(r.outputName, n + 1);
    zip.file(name, r.blob);
  }
  return zip.generateAsync({ type: 'blob', compression: 'STORE' });
}
