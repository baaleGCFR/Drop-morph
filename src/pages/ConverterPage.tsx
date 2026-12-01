import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AdSlot } from '../components/AdSlot';
import { AffiliateCard } from '../components/AffiliateCard';
import { ConverterWidget } from '../components/ConverterWidget';
import { ToolCard } from '../components/ToolCard';
import { Breadcrumbs, Container } from '../components/ui';
import { getCategory } from '../config/categories';
import { CONVERTERS, getConverter, type Converter } from '../config/converters';
import { SITE } from '../config/site';

export default function ConverterPage({ converter }: { converter: Converter }) {
  const [openFaq, setOpenFaq] = useState(0);
  const cat = getCategory(converter.category);
  const related = converter.relatedSlugs.map(getConverter).filter(Boolean) as Converter[];
  const siblings = CONVERTERS.filter((c) => c.category === converter.category && c.slug !== converter.slug).slice(0, 8);

  return (
    <Container className="py-6 sm:py-8">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, ...(cat ? [{ label: cat.name, to: `/${cat.slug}` }] : []), { label: converter.h1 }]} />

      <div className="grid items-start gap-8 lg:grid-cols-12">
        <div className="min-w-0 space-y-8 lg:col-span-8 xl:col-span-9">
          <header>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">{converter.h1}</h1>
            <p className="mt-2 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300">{converter.introCopy}</p>
          </header>

          <ConverterWidget converter={converter} />

          <AdSlot placement="in_content" />

          <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-4 text-xl font-bold text-slate-900 dark:text-white">
              How to use the {converter.h1.replace(/ Converter$/, '')} tool
            </h2>
            <ol className="grid gap-3 sm:grid-cols-2">
              {converter.howToSteps.map((step, i) => (
                <li key={i} className="flex gap-3 rounded-xl bg-slate-50 p-3.5 dark:bg-slate-950/50">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-600 text-xs font-bold text-white">{i + 1}</span>
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">{step}</p>
                </li>
              ))}
            </ol>
          </section>

          <article className="prose-dm rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2>Why use {SITE.name} for this?</h2>
            <p>{converter.seoBody.overview}</p>
            <h3>Quality and compatibility</h3>
            <p>{converter.seoBody.whyConvert}</p>
            <h3>Your files stay private</h3>
            <p>{converter.seoBody.privacyGuarantee}</p>
          </article>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-2 text-xl font-bold text-slate-900 dark:text-white">Frequently asked questions</h2>
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {converter.faqs.map((f, i) => (
                <div key={i}>
                  <h3>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                      aria-expanded={openFaq === i}
                      className="flex w-full items-center justify-between gap-4 py-4 text-left text-[15px] font-semibold text-slate-900 dark:text-white"
                    >
                      {f.q}
                      <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition ${openFaq === i ? 'rotate-180 text-brand-600' : ''}`} aria-hidden />
                    </button>
                  </h3>
                  {/* Answers stay in the DOM (hidden) so search engines can read them */}
                  <p hidden={openFaq !== i} className="-mt-1 pb-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {f.a}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {related.length > 0 && (
            <section>
              <h2 className="mb-3 text-lg font-bold text-slate-900 dark:text-white">Related tools</h2>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {related.map((r) => (
                  <ToolCard key={r.slug} tool={r} />
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:col-span-4 xl:col-span-3">
          <div className="hidden lg:block">
            <AdSlot placement="sidebar" />
          </div>
          <AffiliateCard category={converter.category} />
          <nav aria-label={`More ${cat?.shortName ?? ''} tools`} className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">More {cat?.shortName.toLowerCase()} tools</h2>
            <ul className="space-y-0.5">
              {siblings.map((c) => (
                <li key={c.slug}>
                  <Link
                    to={`/${c.slug}`}
                    className="block rounded-lg px-2.5 py-2 text-sm text-slate-700 hover:bg-slate-100 hover:text-brand-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-brand-400"
                  >
                    {c.h1.replace(/ Converter$/, '')}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
      </div>
    </Container>
  );
}
