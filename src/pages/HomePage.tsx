import { ArrowRight, Lock, Search, Sparkles, WifiOff, Zap } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AdSlot } from '../components/AdSlot';
import { ToolCard } from '../components/ToolCard';
import { CategoryIcon, Container } from '../components/ui';
import { BLOG_POSTS } from '../config/blog';
import { CATEGORIES } from '../config/categories';
import { CONVERTERS, POPULAR_SLUGS, getConverter } from '../config/converters';

export default function HomePage() {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<string>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CONVERTERS.filter((c) => {
      if (cat !== 'all' && c.category !== cat) return false;
      if (!q) return true;
      return [c.h1, c.slug, c.from, c.to, c.shortDesc].some((s) => s.toLowerCase().includes(q));
    });
  }, [query, cat]);

  return (
    <>
      <section className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800">
        <div aria-hidden className="hero-grid pointer-events-none absolute inset-0" />
        <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[48rem] -translate-x-1/2 rounded-full bg-brand-400/20 blur-3xl dark:bg-brand-500/10" />
        <Container className="relative py-14 text-center sm:py-20">
          <p className="mx-auto inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1.5 text-xs font-semibold text-brand-700 dark:border-brand-900 dark:bg-brand-950/60 dark:text-brand-300">
            <Lock className="h-3.5 w-3.5" aria-hidden /> Files never leave your device
          </p>
          <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-900 dark:text-white sm:text-6xl">
            Convert any file in seconds.{' '}
            <span className="bg-gradient-to-r from-brand-600 to-teal-500 bg-clip-text text-transparent dark:from-brand-400 dark:to-teal-300">No uploads.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
            {CONVERTERS.length} free tools for images, PDFs, documents, audio and video. Everything runs in your browser, so it’s fast and private. No sign-up, no watermarks.
          </p>

          <div className="relative mx-auto mt-8 max-w-xl">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && document.getElementById('tools')?.scrollIntoView({ behavior: 'smooth' })}
              placeholder="Try “HEIC to JPG”, “compress PDF” or “MP3”"
              aria-label="Search tools"
              className="w-full rounded-2xl border border-slate-300 bg-white py-4 pl-12 pr-4 text-base text-slate-900 shadow-soft placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {POPULAR_SLUGS.map((s) => {
              const c = getConverter(s);
              return c ? (
                <Link
                  key={s}
                  to={`/${s}`}
                  className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-brand-500 hover:text-brand-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-brand-300"
                >
                  {c.h1.replace(/ Converter$/, '')}
                </Link>
              ) : null;
            })}
          </div>
        </Container>
      </section>

      <Container className="space-y-14 py-10">
        <AdSlot placement="header_leaderboard" />

        <section id="tools" className="scroll-mt-24 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">All tools</h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {filtered.length} of {CONVERTERS.length} shown
              </p>
            </div>
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by category">
              {[{ id: 'all', shortName: 'All' }, ...CATEGORIES].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={cat === c.id}
                  onClick={() => setCat(c.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                    cat === c.id
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'border border-slate-200 bg-white text-slate-700 hover:border-brand-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                >
                  {c.id !== 'all' && <CategoryIcon category={c.id} className="h-4 w-4" />}
                  {c.shortName}
                </button>
              ))}
            </div>
          </div>

          {filtered.length ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filtered.map((t) => (
                <ToolCard key={t.slug} tool={t} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 py-14 text-center text-sm text-slate-600 dark:border-slate-700 dark:text-slate-400">
              Nothing matches “{query}”. Try “JPG”, “PDF” or “MP3”, or{' '}
              <Link to="/contact" className="font-semibold text-brand-700 underline dark:text-brand-400">
                request a format
              </Link>
              .
            </div>
          )}
        </section>

        <AdSlot placement="home_mid" />

        <section className="grid gap-5 md:grid-cols-3">
          {[
            { Icon: Lock, title: 'Private by design', body: 'Your photos, contracts and IDs are converted on your own device. Nothing is uploaded, so there is nothing to leak.' },
            { Icon: Zap, title: 'Fast batches', body: 'No upload queue or waiting room. Drop a stack of files, tweak the quality and grab them all in one ZIP.' },
            { Icon: WifiOff, title: 'Works anywhere', body: 'Phone, tablet or laptop, in any modern browser. No app to install and no account to create.' }
          ].map(({ Icon, title, body }) => (
            <div key={title} className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{body}</p>
            </div>
          ))}
        </section>

        <section className="space-y-5">
          <div className="flex items-end justify-between">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Guides & tips</h2>
            <Link to="/blog" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline dark:text-brand-400">
              All guides <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {BLOG_POSTS.map((p) => (
              <Link
                key={p.slug}
                to={`/blog/${p.slug}`}
                className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-brand-500 dark:border-slate-800 dark:bg-slate-900"
              >
                <span className="text-xs font-medium text-brand-700 dark:text-brand-400">
                  {p.category} • {p.readTime}
                </span>
                <h3 className="mt-2 font-semibold leading-snug text-slate-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-400">{p.title}</h3>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{p.excerpt}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="rounded-3xl bg-slate-900 px-6 py-10 text-center text-white dark:bg-slate-900 dark:ring-1 dark:ring-slate-800 sm:px-12">
          <Sparkles className="mx-auto h-6 w-6 text-brand-400" aria-hidden />
          <h2 className="mt-3 text-2xl font-bold">Missing a format?</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-slate-300">Tell us which conversion you need and we’ll add it to the list.</p>
          <Link to="/contact" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-brand-400">
            Request a tool <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </section>
      </Container>
    </>
  );
}
