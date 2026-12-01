import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Converter } from '../config/converters';
import { CategoryIcon } from './ui';

export function ToolCard({ tool }: { tool: Converter }) {
  return (
    <Link
      to={`/${tool.slug}`}
      className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-brand-500 hover:shadow-soft dark:border-slate-800 dark:bg-slate-900 dark:hover:border-brand-500"
    >
      <div>
        <span className="mb-3 grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white dark:bg-brand-950/60 dark:text-brand-400">
          <CategoryIcon category={tool.category} />
        </span>
        <h3 className="text-[15px] font-semibold text-slate-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-400">
          {tool.h1.replace(/ Converter$/, '')}
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{tool.shortDesc}</p>
      </div>
      <span className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-brand-700 dark:border-slate-800 dark:text-brand-400">
        {tool.from} → {tool.to}
        <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden />
      </span>
    </Link>
  );
}
