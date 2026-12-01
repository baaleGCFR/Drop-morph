import { extOf, stripExt } from '../format';
import { result, type ConversionResult, type EngineContext } from './types';

const MIME_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif'
};

const MAX_PIXELS = 40_000_000; // ~40MP keeps canvas inside mobile memory limits

function isHeic(file: File) {
  const e = extOf(file.name);
  return e === 'heic' || e === 'heif' || /image\/hei[cf]/.test(file.type);
}

async function decodeHeic(file: File): Promise<Blob> {
  const { default: heic2any } = await import('heic2any');
  const out = await heic2any({ blob: file, toType: 'image/png' });
  return Array.isArray(out) ? out[0] : out;
}

export async function loadImage(source: Blob, name: string): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(source);
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    await img.decode().catch(
      () =>
        new Promise<void>((resolve, reject) => {
          if (img.complete && img.naturalWidth) return resolve();
          img.onload = () => resolve();
          img.onerror = () => reject(new Error(`Your browser could not open "${name}". It may be damaged or in a format this tool doesn't accept.`));
        })
    );
    return img;
  } finally {
    // Safe to revoke after decode; the bitmap stays in memory.
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }
}

/** Encode a canvas. Returns the blob and the MIME the browser actually produced. */
export function encodeCanvas(canvas: HTMLCanvasElement, mime: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob && blob.size > 0) resolve(blob);
        else reject(new Error('Your browser could not encode this image.'));
      },
      mime,
      quality
    );
  });
}

export async function canvasToBlobWithFallback(canvas: HTMLCanvasElement, mime: string, quality: number) {
  const blob = await encodeCanvas(canvas, mime, quality);
  if (blob.type === mime) return { blob, mime, fellBack: false };
  // Browser lacks this encoder (commonly AVIF) and silently produced PNG; use WebP instead.
  const webp = await encodeCanvas(canvas, 'image/webp', quality);
  const actual = webp.type || 'image/png';
  return { blob: webp, mime: actual, fellBack: true };
}

function hasAlpha(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const step = Math.max(1, Math.floor((w * h) / 250_000));
  const data = ctx.getImageData(0, 0, w, h).data;
  for (let i = 3; i < data.length; i += 4 * step) if (data[i] < 250) return true;
  return false;
}

/** Remove a plain background by flood-filling from the image edges. */
function removeBackground(ctx: CanvasRenderingContext2D, w: number, h: number, tolerance: number) {
  const imageData = ctx.getImageData(0, 0, w, h);
  const d = imageData.data;
  // Average the border to estimate the background colour
  let r = 0, g = 0, b = 0, n = 0;
  const sample = (x: number, y: number) => {
    const i = (y * w + x) * 4;
    r += d[i]; g += d[i + 1]; b += d[i + 2]; n++;
  };
  const stepX = Math.max(1, Math.floor(w / 64));
  const stepY = Math.max(1, Math.floor(h / 64));
  for (let x = 0; x < w; x += stepX) { sample(x, 0); sample(x, h - 1); }
  for (let y = 0; y < h; y += stepY) { sample(0, y); sample(w - 1, y); }
  r /= n; g /= n; b /= n;

  const tol = tolerance;
  const soft = tol * 1.5;
  const dist = (i: number) => {
    const dr = d[i] - r, dg = d[i + 1] - g, db = d[i + 2] - b;
    return Math.sqrt(dr * dr + dg * dg + db * db);
  };
  const visited = new Uint8Array(w * h);
  const stack: number[] = [];
  const push = (p: number) => {
    if (!visited[p]) { visited[p] = 1; stack.push(p); }
  };
  for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }

  while (stack.length) {
    const p = stack.pop()!;
    const i = p * 4;
    const dd = dist(i);
    if (dd >= soft) continue; // part of the subject: stop here
    if (dd < tol) d[i + 3] = 0;
    else d[i + 3] = Math.round(d[i + 3] * ((dd - tol) / (soft - tol))); // feathered edge
    if (dd >= tol) continue; // don't spread through edge pixels
    const x = p % w;
    const y = (p - x) / w;
    if (x > 0) push(p - 1);
    if (x < w - 1) push(p + 1);
    if (y > 0) push(p - w);
    if (y < h - 1) push(p + w);
  }
  ctx.putImageData(imageData, 0, 0);
}

export async function convertImage(file: File, { converter, options }: EngineContext): Promise<ConversionResult> {
  const source: Blob = isHeic(file) ? await decodeHeic(file) : file;
  const img = await loadImage(source, file.name);
  const isSvg = extOf(file.name) === 'svg' || file.type === 'image/svg+xml';
  let srcW = img.naturalWidth || 1024;
  let srcH = img.naturalHeight || 1024;
  if (isSvg) {
    // Render vectors at 2× for a crisp PNG
    srcW *= 2;
    srcH *= 2;
  }

  let sx = 0, sy = 0, sw = img.naturalWidth || srcW, sh = img.naturalHeight || srcH;
  let dw = srcW, dh = srcH;

  if (converter.operation === 'image-resize') {
    const targetW = Math.max(16, Math.min(8000, Math.round(options.resizeWidth) || srcW));
    const targetH = options.lockAspect
      ? Math.max(16, Math.round((targetW / srcW) * srcH))
      : Math.max(16, Math.min(8000, Math.round(options.resizeHeight) || srcH));
    dw = targetW;
    dh = targetH;
  } else if (converter.operation === 'image-crop') {
    const ratios = { '1:1': 1, '16:9': 16 / 9, '4:5': 4 / 5, '4:3': 4 / 3 } as const;
    const target = ratios[options.cropRatio] ?? 1;
    if (sw / sh > target) {
      const nw = Math.round(sh * target);
      sx = Math.round((sw - nw) / 2);
      sw = nw;
    } else {
      const nh = Math.round(sw / target);
      sy = Math.round((sh - nh) / 2);
      sh = nh;
    }
    dw = sw;
    dh = sh;
  }

  if (dw * dh > MAX_PIXELS) {
    const scale = Math.sqrt(MAX_PIXELS / (dw * dh));
    dw = Math.floor(dw * scale);
    dh = Math.floor(dh * scale);
  }

  // Decide output format
  let outMime = converter.outputMime;
  const q = Math.max(0.1, Math.min(1, options.quality / 100));
  const canvas = document.createElement('canvas');
  canvas.width = dw;
  canvas.height = dh;
  const ctx = canvas.getContext('2d', { willReadFrequently: converter.operation === 'image-remove-bg' })!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, dw, dh);

  if (converter.operation === 'image-compress') {
    const inExt = extOf(file.name);
    if (inExt === 'webp' || file.type === 'image/webp') outMime = 'image/webp';
    else if ((inExt === 'png' || file.type === 'image/png') && hasAlpha(ctx, dw, dh)) outMime = 'image/webp';
    else outMime = 'image/jpeg';
  } else if (converter.operation === 'image-resize' || converter.operation === 'image-crop') {
    // Keep the original format where the browser can write it
    const inType = isHeic(file) ? 'image/jpeg' : file.type;
    outMime = ['image/jpeg', 'image/png', 'image/webp'].includes(inType) ? inType : 'image/png';
  }

  if (converter.operation === 'image-remove-bg') {
    removeBackground(ctx, dw, dh, options.bgTolerance);
    outMime = 'image/png';
  }

  if (outMime === 'image/jpeg') {
    // JPG has no transparency: paint white behind the image
    const flat = document.createElement('canvas');
    flat.width = dw;
    flat.height = dh;
    const fctx = flat.getContext('2d')!;
    fctx.fillStyle = '#ffffff';
    fctx.fillRect(0, 0, dw, dh);
    fctx.drawImage(canvas, 0, 0);
    canvas.width = 0;
    return finish(flat);
  }
  return finish(canvas);

  async function finish(c: HTMLCanvasElement): Promise<ConversionResult> {
    const { blob, mime, fellBack } = await canvasToBlobWithFallback(c, outMime, q);
    c.width = 0; // free memory
    let notice: string | undefined;
    if (fellBack) {
      notice = `Your browser can't create ${MIME_EXT[outMime]?.toUpperCase() ?? outMime} files, so this was saved as ${MIME_EXT[mime]?.toUpperCase() ?? 'an image'} instead. Try Chrome or Edge on a computer for ${MIME_EXT[outMime]?.toUpperCase()}.`;
    }
    // Compression that doesn't help: hand back the original
    if (converter.operation === 'image-compress' && blob.size >= file.size && !isHeic(file)) {
      return result({
        originalName: file.name,
        outputName: file.name,
        originalSize: file.size,
        blob: file,
        previewType: 'image',
        meta: `${dw} × ${dh} px`,
        notice: 'This image is already well optimised. Re-compressing would have made it bigger, so you get the original back. Lower the quality slider to squeeze it further.'
      });
    }
    const ext = MIME_EXT[mime] ?? 'png';
    return result({
      originalName: file.name,
      outputName: `${stripExt(file.name)}${converter.operation === 'image-compress' ? '-compressed' : converter.operation === 'image-remove-bg' ? '-no-bg' : ''}.${ext}`,
      originalSize: file.size,
      blob,
      previewType: 'image',
      meta: `${dw} × ${dh} px • ${ext.toUpperCase()}`,
      notice
    });
  }
}
