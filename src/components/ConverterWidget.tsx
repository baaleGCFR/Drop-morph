import {
  AlertCircle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Archive,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Info,
  Loader2,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Upload,
  X
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type DragEvent } from 'react';
import { Link } from 'react-router-dom';
import { getConverter, type Converter } from '../config/converters';
import { useApp } from '../context/AppContext';
import { DEFAULT_OPTIONS, type ConversionResult, type ConvertOptions } from '../lib/engines/types';
import { formatBytes, matchesAccept, triggerDownload } from '../lib/format';
import { canMakeSample, makeSampleFile } from '../lib/samples';
import { AdSlot } from './AdSlot';
import { CategoryIcon } from './ui';

const MAX_FILES = 30;
type Status = 'idle' | 'converting' | 'done';

export function ConverterWidget({ converter }: { converter: Converter }) {
  const { track } = useApp();
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState('');
  const [results, setResults] = useState<ConversionResult[]>([]);
  const [zipping, setZipping] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [options, setOptions] = useState<ConvertOptions>(DEFAULT_OPTIONS);
  const [sampleOk, setSampleOk] = useState(false);
  const [sampleLoading, setSampleLoading] = useState(false);

  const multiInput = converter.operation === 'jpg-to-pdf' || converter.operation === 'pdf-merge';
  const maxMB = converter.maxFileSizeMB;

  const revokeAll = useCallback((rs: ConversionResult[]) => rs.forEach((r) => r.previewUrl && URL.revokeObjectURL(r.previewUrl)), []);

  // Reset when switching tools
  useEffect(() => {
    setFiles([]);
    setResults((prev) => {
      revokeAll(prev);
      return [];
    });
    setStatus('idle');
    setProgress(0);
    setError('');
    setOptions(DEFAULT_OPTIONS);
    setSampleOk(canMakeSample(converter));
  }, [converter, revokeAll]);

  const addFiles = useCallback(
    (list: FileList | File[] | null, skipTypeCheck = false) => {
      setError('');
      const incoming = Array.from(list ?? []);
      if (!incoming.length) return;
      const problems: string[] = [];
      const ok: File[] = [];
      for (const f of incoming) {
        if (!skipTypeCheck && !matchesAccept(f, converter.acceptMime)) {
          problems.push(`"${f.name}" isn't a ${converter.from} file.`);
        } else if (f.size > maxMB * 1024 * 1024) {
          problems.push(`"${f.name}" is ${formatBytes(f.size)}, over the ${maxMB}MB limit for this tool.`);
        } else ok.push(f);
      }
      setFiles((prev) => {
        const next = [...prev, ...ok];
        if (next.length > MAX_FILES) problems.push(`You can convert up to ${MAX_FILES} files at a time.`);
        return next.slice(0, MAX_FILES);
      });
      if (problems.length) setError(problems.slice(0, 3).join(' '));
      if (ok.length) {
        setStatus('idle');
        setResults((prev) => {
          revokeAll(prev);
          return [];
        });
      }
    },
    [converter, maxMB, revokeAll]
  );

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  };

  const loadSample = async () => {
    setSampleLoading(true);
    try {
      addFiles([await makeSampleFile(converter)], true);
      track('sample_loaded', { tool: converter.slug });
    } catch {
      setError('A sample file could not be created in this browser. Try one of your own files.');
    } finally {
      setSampleLoading(false);
    }
  };

  const convert = async () => {
    if (!files.length) return;
    setError('');
    setStatus('converting');
    setProgress(2);
    setProgressLabel('Preparing');
    try {
      const { runConversion } = await import('../lib/engines');
      const out = await runConversion(files, converter, options, (p, label) => {
        setProgress((prev) => Math.max(prev, Math.min(100, p)));
        if (label) setProgressLabel(label);
      });
      setResults(out);
      setStatus('done');
      track('conversion_complete', { tool: converter.slug, files: files.length });
    } catch (err) {
      setStatus('idle');
      setProgress(0);
      setError((err as Error)?.message || 'Something went wrong. Please check the file and try again.');
      track('conversion_error', { tool: converter.slug });
    }
  };

  const reset = () => {
    revokeAll(results);
    setFiles([]);
    setResults([]);
    setStatus('idle');
    setProgress(0);
    setError('');
  };

  const downloadZip = async () => {
    setZipping(true);
    try {
      const { zipResults } = await import('../lib/engines');
      triggerDownload(await zipResults(results), `dropmorph-${converter.slug}.zip`);
      track('zip_download', { tool: converter.slug, files: results.length });
    } catch {
      setError('The ZIP file could not be created. Download the files one by one instead.');
    } finally {
      setZipping(false);
    }
  };

  const move = (i: number, dir: -1 | 1) =>
    setFiles((prev) => {
      const next = [...prev];
      const j = i + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  const inBytes = files.reduce((s, f) => s + f.size, 0);
  const outBytes = results.reduce((s, r) => s + r.outputSize, 0);
  const saved = inBytes && outBytes && outBytes < inBytes ? Math.round(((inBytes - outBytes) / inBytes) * 100) : 0;
  const related = converter.relatedSlugs.map(getConverter).filter(Boolean) as Converter[];
  const hasSettings = converter.hasQuality || converter.hasResize || converter.hasCrop || converter.hasTolerance || converter.hasPageRange;

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/80 px-4 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-950/50 sm:px-6">
        <span className="inline-flex items-center gap-1.5 font-medium text-brand-700 dark:text-brand-400">
          <ShieldCheck className="h-4 w-4" aria-hidden /> Runs on your device • files are never uploaded
        </span>
        <span className="text-slate-500 dark:text-slate-400">Up to {maxMB}MB per file</span>
      </div>

      <div className="p-4 sm:p-6">
        {error && (
          <div role="alert" className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
            <span className="flex-1">{error}</span>
            <button type="button" onClick={() => setError('')} aria-label="Dismiss" className="p-0.5 hover:opacity-70">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {status !== 'done' && (
          <>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              onClick={() => inputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  inputRef.current?.click();
                }
              }}
              role="button"
              tabIndex={0}
              aria-label={`Choose ${converter.from} files to convert`}
              className={`group relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition sm:p-12 ${
                dragging
                  ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/30'
                  : 'border-slate-300 bg-slate-50/60 hover:border-brand-500 hover:bg-brand-50/40 dark:border-slate-700 dark:bg-slate-950/40 dark:hover:bg-brand-950/20'
              }`}
            >
              <input
                ref={inputRef}
                type="file"
                multiple
                accept={converter.acceptMime}
                className="hidden"
                onChange={(e) => {
                  addFiles(e.target.files);
                  e.target.value = '';
                }}
              />
              <span className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-brand-600 text-white shadow-lg shadow-brand-600/25 transition group-hover:scale-105">
                <Upload className="h-7 w-7" aria-hidden />
              </span>
              <p className="text-base font-semibold text-slate-900 dark:text-white sm:text-lg">
                Drop {converter.from === 'IMAGE' ? 'images' : `${converter.from} files`} here or{' '}
                <span className="text-brand-600 underline decoration-2 underline-offset-4 dark:text-brand-400">browse</span>
              </p>
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
                {multiInput ? 'Add several files to combine them into one PDF' : 'Add one file or a whole batch'} • No sign-up
              </p>
              {sampleOk && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    loadSample();
                  }}
                  disabled={sampleLoading}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-brand-500 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:text-brand-300"
                >
                  {sampleLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5 text-brand-500" aria-hidden />}
                  No file handy? Try a sample
                </button>
              )}
            </div>

            {converter.note && (
              <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                {converter.note}
              </p>
            )}

            {files.length > 0 && (
              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {files.length} file{files.length > 1 ? 's' : ''} • {formatBytes(inBytes)}
                  </span>
                  <button type="button" onClick={reset} className="font-medium text-slate-500 hover:text-red-600">
                    Clear all
                  </button>
                </div>
                <ul className="max-h-60 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                  {files.map((f, i) => (
                    <li key={`${f.name}-${i}`} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm">
                      <span className="flex min-w-0 items-center gap-2.5">
                        <CategoryIcon category={converter.category} className="h-4 w-4 shrink-0 text-brand-600" />
                        <span className="truncate font-medium text-slate-800 dark:text-slate-200">{f.name}</span>
                        <span className="shrink-0 text-xs text-slate-400">{formatBytes(f.size)}</span>
                      </span>
                      <span className="flex shrink-0 items-center gap-0.5">
                        {multiInput && files.length > 1 && (
                          <>
                            <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${f.name} up`} className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 dark:hover:text-slate-200">
                              <ArrowUp className="h-4 w-4" />
                            </button>
                            <button type="button" onClick={() => move(i, 1)} disabled={i === files.length - 1} aria-label={`Move ${f.name} down`} className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 dark:hover:text-slate-200">
                              <ArrowDown className="h-4 w-4" />
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => setFiles((prev) => prev.filter((_, j) => j !== i))}
                          aria-label={`Remove ${f.name}`}
                          className="p-1 text-slate-400 hover:text-red-500"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {hasSettings && (
              <fieldset className="mt-5 space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50">
                <legend className="flex items-center gap-1.5 px-1 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-brand-600" aria-hidden /> Settings
                </legend>

                {converter.hasQuality && (
                  <div>
                    <div className="mb-1 flex justify-between text-xs">
                      <label htmlFor="q" className="font-medium text-slate-700 dark:text-slate-300">
                        {converter.category === 'audio' ? 'Audio quality' : 'Quality'}
                      </label>
                      <span className="font-semibold text-brand-700 dark:text-brand-400">{options.quality}%</span>
                    </div>
                    <input
                      id="q"
                      type="range"
                      min={15}
                      max={100}
                      value={options.quality}
                      onChange={(e) => setOptions((o) => ({ ...o, quality: Number(e.target.value) }))}
                      className="w-full cursor-pointer accent-brand-600"
                    />
                    <div className="flex justify-between text-[11px] text-slate-400">
                      <span>Smaller file</span>
                      <span>Better quality</span>
                    </div>
                  </div>
                )}

                {converter.hasResize && (
                  <div className="grid grid-cols-2 items-end gap-3 sm:grid-cols-3">
                    <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      Width (px)
                      <input
                        type="number"
                        min={16}
                        max={8000}
                        value={options.resizeWidth}
                        onChange={(e) => setOptions((o) => ({ ...o, resizeWidth: Number(e.target.value) }))}
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                      />
                    </label>
                    <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      Height (px)
                      <input
                        type="number"
                        min={16}
                        max={8000}
                        disabled={options.lockAspect}
                        value={options.resizeHeight}
                        onChange={(e) => setOptions((o) => ({ ...o, resizeHeight: Number(e.target.value) }))}
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900"
                      />
                    </label>
                    <label className="col-span-2 flex cursor-pointer items-center gap-2 pb-2 text-xs font-medium text-slate-700 dark:text-slate-300 sm:col-span-1">
                      <input
                        type="checkbox"
                        checked={options.lockAspect}
                        onChange={(e) => setOptions((o) => ({ ...o, lockAspect: e.target.checked }))}
                        className="h-4 w-4 accent-brand-600"
                      />
                      Keep proportions
                    </label>
                  </div>
                )}

                {converter.hasCrop && (
                  <div role="radiogroup" aria-label="Aspect ratio" className="flex flex-wrap gap-2">
                    {(['1:1', '16:9', '4:5', '4:3'] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        role="radio"
                        aria-checked={options.cropRatio === r}
                        onClick={() => setOptions((o) => ({ ...o, cropRatio: r }))}
                        className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition ${
                          options.cropRatio === r
                            ? 'border-brand-600 bg-brand-600 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-brand-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                        }`}
                      >
                        {r} {{ '1:1': 'Square', '16:9': 'Wide', '4:5': 'Portrait', '4:3': 'Classic' }[r]}
                      </button>
                    ))}
                  </div>
                )}

                {converter.hasTolerance && (
                  <div>
                    <div className="mb-1 flex justify-between text-xs">
                      <label htmlFor="tol" className="font-medium text-slate-700 dark:text-slate-300">
                        Background sensitivity
                      </label>
                      <span className="font-semibold text-brand-700 dark:text-brand-400">{options.bgTolerance}</span>
                    </div>
                    <input
                      id="tol"
                      type="range"
                      min={10}
                      max={120}
                      value={options.bgTolerance}
                      onChange={(e) => setOptions((o) => ({ ...o, bgTolerance: Number(e.target.value) }))}
                      className="w-full cursor-pointer accent-brand-600"
                    />
                    <div className="flex justify-between text-[11px] text-slate-400">
                      <span>Remove less</span>
                      <span>Remove more</span>
                    </div>
                  </div>
                )}

                {converter.hasPageRange && (
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Pages to keep (for example 1-3, 5, 8-)
                    <input
                      type="text"
                      inputMode="numeric"
                      value={options.pageRange}
                      onChange={(e) => setOptions((o) => ({ ...o, pageRange: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 sm:w-60"
                    />
                  </label>
                )}
              </fieldset>
            )}

            {status === 'converting' && (
              <div className="mt-5" aria-live="polite">
                <div className="mb-1.5 flex items-center justify-between gap-3 text-xs font-medium">
                  <span className="flex min-w-0 items-center gap-1.5 text-brand-700 dark:text-brand-400">
                    <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" aria-hidden />
                    <span className="truncate">{progressLabel || 'Converting'}…</span>
                  </span>
                  <span className="text-slate-600 dark:text-slate-300">{progress}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
                  <div className="h-full rounded-full bg-brand-600 transition-all duration-300" style={{ width: `${progress}%` }} />
                </div>
              </div>
            )}

            <button
              type="button"
              disabled={!files.length || status === 'converting' || (converter.operation === 'pdf-merge' && files.length < 2)}
              onClick={convert}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3.5 text-base font-semibold text-white shadow-md shadow-brand-600/20 transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none dark:disabled:bg-slate-800 dark:disabled:text-slate-500"
            >
              {status === 'converting' ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> Converting…
                </>
              ) : files.length ? (
                converter.operation === 'pdf-merge' && files.length < 2 ? (
                  'Add one more PDF to merge'
                ) : (
                  <>
                    Convert {files.length} file{files.length > 1 ? 's' : ''} <ArrowRight className="h-5 w-5" aria-hidden />
                  </>
                )
              ) : (
                `Choose ${converter.from === 'IMAGE' ? 'images' : `${converter.from} files`} to start`
              )}
            </button>
          </>
        )}

        {status === 'done' && (
          <div className="space-y-5">
            <div className="flex flex-col justify-between gap-4 rounded-xl border border-brand-200 bg-brand-50 p-4 dark:border-brand-900 dark:bg-brand-950/40 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-brand-600 dark:text-brand-400" aria-hidden />
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Done! {results.length} file{results.length > 1 ? 's' : ''} ready
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                    {formatBytes(inBytes)} → {formatBytes(outBytes)}
                    {saved > 0 && <span className="ml-2 rounded-full bg-brand-600 px-2 py-0.5 text-[11px] font-bold text-white">{saved}% smaller</span>}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {results.length > 1 && (
                  <button
                    type="button"
                    disabled={zipping}
                    onClick={downloadZip}
                    className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
                  >
                    {zipping ? <Loader2 className="h-4 w-4 animate-spin" /> : <Archive className="h-4 w-4" aria-hidden />}
                    Download all (ZIP)
                  </button>
                )}
                <button
                  type="button"
                  onClick={reset}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden /> Convert more
                </button>
              </div>
            </div>

            <ul className="space-y-3">
              {results.map((r) => (
                <li key={r.id} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-950/40">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex min-w-0 items-center gap-3.5">
                      {r.previewType === 'image' && r.previewUrl ? (
                        <span className="checker grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700">
                          <img src={r.previewUrl} alt="" className="max-h-full max-w-full object-contain" />
                        </span>
                      ) : (
                        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-brand-100 text-brand-700 dark:bg-brand-950/60 dark:text-brand-400">
                          <CategoryIcon category={converter.category} className="h-6 w-6" />
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{r.outputName}</p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {formatBytes(r.outputSize)} • {r.meta}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      {r.previewText && (
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(r.previewText!);
                            setCopied(r.id);
                            setTimeout(() => setCopied(null), 1800);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 hover:border-brand-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                        >
                          {copied === r.id ? <Check className="h-3.5 w-3.5 text-brand-600" /> : <Copy className="h-3.5 w-3.5" />}
                          {copied === r.id ? 'Copied' : 'Copy text'}
                        </button>
                      )}
                      {r.previewType === 'pdf' && r.previewUrl && (
                        <a
                          href={r.previewUrl}
                          target="_blank"
                          rel="noopener"
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 hover:border-brand-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden /> Preview
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          triggerDownload(r.blob, r.outputName);
                          track('file_download', { tool: converter.slug });
                        }}
                        className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
                      >
                        <Download className="h-4 w-4" aria-hidden /> Download
                      </button>
                    </div>
                  </div>
                  {r.previewType === 'audio' && r.previewUrl && <audio controls src={r.previewUrl} className="mt-3 h-9 w-full" />}
                  {r.previewType === 'video' && r.previewUrl && <video controls src={r.previewUrl} className="mt-3 max-h-72 w-full rounded-lg bg-black" />}
                  {r.notice && (
                    <p className="mt-3 flex items-start gap-2 rounded-lg bg-amber-50 p-2.5 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
                      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden /> {r.notice}
                    </p>
                  )}
                </li>
              ))}
            </ul>

            {results.length === 1 && results[0].previewText && (
              <pre className="max-h-72 overflow-auto whitespace-pre-wrap rounded-xl bg-slate-950 p-4 font-mono text-xs text-brand-200">{results[0].previewText}</pre>
            )}

            {/* Results ad sits clearly below the download buttons, never between them */}
            <AdSlot placement="post_conversion" />

            {related.length > 0 && (
              <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">What next?</p>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {related.map((rel) => (
                    <Link
                      key={rel.slug}
                      to={`/${rel.slug}`}
                      className="group flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 text-xs font-semibold text-slate-800 transition hover:border-brand-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                    >
                      {rel.h1.replace(/ Converter$/, '')}
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-brand-500" aria-hidden />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
