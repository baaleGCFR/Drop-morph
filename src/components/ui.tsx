import { FileImage, FileText, Film, Layers, Music } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';

export function CategoryIcon({ category, className = 'h-5 w-5' }: { category: string; className?: string }) {
  switch (category) {
    case 'image':
      return <FileImage className={className} aria-hidden />;
    case 'pdf':
      return <FileText className={className} aria-hidden />;
    case 'video':
      return <Film className={className} aria-hidden />;
    case 'audio':
      return <Music className={className} aria-hidden />;
    default:
      return <Layers className={className} aria-hidden />;
  }
}

export function Logo({ small = false }: { small?: boolean }) {
  return (
    <span className="flex items-center gap-2.5 font-extrabold tracking-tight text-slate-900 dark:text-white">
      <svg viewBox="0 0 64 64" className={small ? 'h-7 w-7' : 'h-8 w-8'} aria-hidden>
        <defs>
          <linearGradient id="dm-logo" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#10b981" />
            <stop offset="1" stopColor="#047857" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" fill="url(#dm-logo)" />
        <path d="M20 22h12a12 12 0 0 1 0 24H20z" fill="none" stroke="#fff" strokeWidth="5" strokeLinejoin="round" />
        <path d="M34 34l10-10m0 0h-7m7 0v7" fill="none" stroke="#d1fae5" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className={small ? 'text-base' : 'text-lg'}>
        Drop<span className="text-brand-600 dark:text-brand-400">Morph</span>
      </span>
    </span>
  );
}

export function Breadcrumbs({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 text-xs text-slate-500 dark:text-slate-400">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden className="text-slate-300 dark:text-slate-600">/</span>}
            {it.to ? (
              <Link to={it.to} className="hover:text-brand-600 dark:hover:text-brand-400">
                {it.label}
              </Link>
            ) : (
              <span aria-current="page" className="font-medium text-slate-700 dark:text-slate-200">
                {it.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-slate-200 bg-white shadow-soft dark:border-slate-800 dark:bg-slate-900 ${className}`}>
      {children}
    </div>
  );
}

export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 ${className}`}>{children}</div>;
}
