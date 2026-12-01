import type { FFmpeg } from '@ffmpeg/ffmpeg';
import { extOf, stripExt } from '../format';
import { result, type ConversionResult, type EngineContext, type ProgressReporter } from './types';

/* ------------------------------------------------------------------ */
/* Audio: decode with the Web Audio API, encode MP3 with LAME (JS)     */
/* ------------------------------------------------------------------ */

const BITRATES = [64, 96, 128, 160, 192, 256, 320];
function kbpsFromQuality(q: number) {
  const idx = Math.round(((q - 15) / 85) * (BITRATES.length - 1));
  return BITRATES[Math.max(0, Math.min(BITRATES.length - 1, idx))];
}

async function decodeAudio(file: File): Promise<AudioBuffer> {
  const Ctx: typeof AudioContext = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new Ctx();
  try {
    return await ctx.decodeAudioData(await file.arrayBuffer());
  } finally {
    ctx.close().catch(() => undefined);
  }
}

async function encodeMp3(buffer: AudioBuffer, kbps: number, onProgress: ProgressReporter) {
  const { Mp3Encoder } = await import('@breezystack/lamejs');
  const channels = Math.min(2, buffer.numberOfChannels);
  const encoder = new Mp3Encoder(channels, buffer.sampleRate, kbps);
  const toInt16 = (f: Float32Array) => {
    const out = new Int16Array(f.length);
    for (let i = 0; i < f.length; i++) {
      const s = Math.max(-1, Math.min(1, f[i]));
      out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    return out;
  };
  const left = toInt16(buffer.getChannelData(0));
  const right = channels > 1 ? toInt16(buffer.getChannelData(1)) : undefined;
  const chunks: Uint8Array[] = [];
  const block = 1152 * 20;
  for (let i = 0; i < left.length; i += block) {
    const l = left.subarray(i, i + block);
    const enc = right ? encoder.encodeBuffer(l, right.subarray(i, i + block)) : encoder.encodeBuffer(l);
    if (enc.length) chunks.push(new Uint8Array(enc));
    if ((i / block) % 20 === 0) {
      onProgress(30 + Math.round((i / left.length) * 65), 'Encoding MP3');
      await new Promise((r) => setTimeout(r, 0)); // keep the page responsive
    }
  }
  const end = encoder.flush();
  if (end.length) chunks.push(new Uint8Array(end));
  return new Blob(chunks as BlobPart[], { type: 'audio/mpeg' });
}

export async function toMp3(file: File, { options, onProgress }: EngineContext): Promise<ConversionResult> {
  const kbps = kbpsFromQuality(options.quality);
  onProgress(10, 'Decoding audio');
  let blob: Blob;
  let meta: string;
  try {
    const buffer = await decodeAudio(file);
    blob = await encodeMp3(buffer, kbps, onProgress);
    meta = `${kbps} kbps • ${Math.round(buffer.duration)}s • MP3`;
  } catch {
    // Browser can't decode this container (e.g. some MOV/MKV): fall back to ffmpeg
    const out = await runFfmpeg(file, 'mp3', ['-vn', '-c:a', 'libmp3lame', '-b:a', `${kbps}k`], onProgress);
    blob = new Blob([out as BlobPart], { type: 'audio/mpeg' });
    meta = `${kbps} kbps • MP3`;
  }
  return result({
    originalName: file.name,
    outputName: `${stripExt(file.name)}.mp3`,
    originalSize: file.size,
    blob,
    previewType: 'audio',
    meta
  });
}

/* ------------------------------------------------------------------ */
/* Video: ffmpeg.wasm, loaded on first use                             */
/* ------------------------------------------------------------------ */

const CORE_BASE = 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/esm';
let ffmpegPromise: Promise<FFmpeg> | null = null;

async function getFfmpeg(onProgress: ProgressReporter) {
  if (!ffmpegPromise) {
    ffmpegPromise = (async () => {
      onProgress(2, 'Downloading video engine (first time only, ~30MB)');
      const [{ FFmpeg }, { toBlobURL }] = await Promise.all([import('@ffmpeg/ffmpeg'), import('@ffmpeg/util')]);
      const ff = new FFmpeg();
      await ff.load({
        coreURL: await toBlobURL(`${CORE_BASE}/ffmpeg-core.js`, 'text/javascript'),
        wasmURL: await toBlobURL(`${CORE_BASE}/ffmpeg-core.wasm`, 'application/wasm')
      });
      return ff;
    })().catch((err) => {
      ffmpegPromise = null;
      throw new Error(`The video engine could not be loaded (${(err as Error)?.message || 'network error'}). Check your connection and try again.`);
    });
  }
  return ffmpegPromise;
}

async function runFfmpeg(file: File, outExt: string, args: string[], onProgress: ProgressReporter, preInput: string[] = []) {
  const ff = await getFfmpeg(onProgress);
  const inName = `input.${extOf(file.name) || 'bin'}`;
  const outName = `output.${outExt}`;
  const { fetchFile } = await import('@ffmpeg/util');
  await ff.writeFile(inName, await fetchFile(file));
  const handler = ({ progress }: { progress: number }) => {
    if (progress >= 0 && progress <= 1) onProgress(5 + Math.round(progress * 93), 'Converting on your device');
  };
  ff.on('progress', handler);
  try {
    const code = await ff.exec([...preInput, '-i', inName, ...args, outName]);
    if (code !== 0) throw new Error(`"${file.name}" could not be converted. The file may be damaged or use an unsupported codec.`);
    const data = (await ff.readFile(outName)) as Uint8Array;
    return data;
  } finally {
    ff.off('progress', handler);
    await ff.deleteFile(inName).catch(() => undefined);
    await ff.deleteFile(outName).catch(() => undefined);
  }
}

export async function convertVideo(file: File, { converter, options, onProgress }: EngineContext): Promise<ConversionResult> {
  // quality 100 → CRF 18 (near-lossless) … quality 15 → CRF 36 (very small)
  const crf = Math.round(36 - ((options.quality - 15) / 85) * 18);
  const even = 'scale=trunc(iw/2)*2:trunc(ih/2)*2';
  let args: string[];
  if (converter.slug === 'gif-to-mp4') {
    args = ['-movflags', '+faststart', '-pix_fmt', 'yuv420p', '-vf', even, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', String(crf), '-an'];
  } else if (converter.slug === 'compress-video') {
    // Cap at 1280px wide for smaller files when quality is below 70
    const vf = options.quality < 70 ? "scale='min(1280,iw)':-2" : even;
    args = ['-vf', vf, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', String(crf), '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart'];
  } else {
    args = ['-vf', even, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', String(crf), '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart'];
  }
  const data = await runFfmpeg(file, 'mp4', args, onProgress);
  const blob = new Blob([data as BlobPart], { type: 'video/mp4' });
  const smaller = converter.slug === 'compress-video' && blob.size >= file.size;
  return result({
    originalName: file.name,
    outputName: `${stripExt(file.name)}${converter.slug === 'compress-video' ? '-compressed' : ''}.mp4`,
    originalSize: file.size,
    blob,
    previewType: 'video',
    meta: `MP4 (H.264) • CRF ${crf}`,
    notice: smaller ? 'This video was already efficiently compressed, so the result is not smaller. Lower the quality slider and try again.' : undefined
  });
}
