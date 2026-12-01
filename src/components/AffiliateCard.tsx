import { ExternalLink } from 'lucide-react';
import { AFFILIATES } from '../config/affiliates';
import type { CategoryId } from '../config/converters';

export function AffiliateCard({ category }: { category: CategoryId }) {
  const offer = AFFILIATES[category];
  if (!offer?.enabled || !offer.url) return null;
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Sponsored • {offer.partner}</p>
      <h3 className="mt-1.5 text-sm font-bold text-slate-900 dark:text-white">{offer.headline}</h3>
      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{offer.description}</p>
      <a
        href={offer.url}
        target="_blank"
        rel="sponsored noopener noreferrer"
        className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:opacity-90 dark:bg-slate-100 dark:text-slate-900"
      >
        {offer.cta} <ExternalLink className="h-3.5 w-3.5" aria-hidden />
      </a>
    </div>
  );
}
