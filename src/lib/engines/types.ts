import type { Converter } from '../../config/converters';

export interface ConvertOptions {
  quality: number; // 15..100
  resizeWidth: number;
  resizeHeight: number;
  lockAspect: boolean;
  cropRatio: '1:1' | '16:9' | '4:5' | '4:3';
  bgTolerance: number;
  pageRange: string;
}

export const DEFAULT_OPTIONS: ConvertOptions = {
  quality: 85,
  resizeWidth: 1200,
  resizeHeight: 800,
  lockAspect: true,
  cropRatio: '1:1',
  bgTolerance: 45,
  pageRange: '1-2'
};

export type PreviewType = 'image' | 'pdf' | 'audio' | 'video' | 'text' | 'file';

export interface ConversionResult {
  id: string;
  originalName: string;
  outputName: string;
  originalSize: number;
  outputSize: number;
  blob: Blob;
  previewType: PreviewType;
  previewUrl?: string;
  previewText?: string;
  meta: string;
  /** Something the user should know about this output (fallbacks etc.) */
  notice?: string;
}

export interface ProgressReporter {
  (percent: number, label?: string): void;
}

export interface EngineContext {
  converter: Converter;
  options: ConvertOptions;
  onProgress: ProgressReporter;
}

let counter = 0;
export function makeId() {
  counter += 1;
  return `r${Date.now().toString(36)}${counter}`;
}

export function result(partial: Omit<ConversionResult, 'id' | 'outputSize'>): ConversionResult {
  const previewUrl =
    partial.previewUrl ??
    (['image', 'audio', 'video', 'pdf'].includes(partial.previewType) ? URL.createObjectURL(partial.blob) : undefined);
  return { ...partial, id: makeId(), outputSize: partial.blob.size, previewUrl };
}
