import { ArrowRight } from 'lucide-react';
import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { AdSlot } from '../components/AdSlot';
import { Breadcrumbs, Container } from '../components/ui';
import { BLOG_POSTS, type BlogPost } from '../config/blog';
import { getConverter } from '../config/converters';

const fmtDate = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export function BlogIndexPage() {
  return (
    <Container className="max-w-5xl space-y-8 py-8">
      <div>
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Guides' }]} />
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">Guides & file format tips</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-300">Plain-English help with file formats, smaller images and keeping documents private.</p>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        {BLOG_POSTS.map((p) => (
          <Link key={p.slug} to={`/blog/${p.slug}`} className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-brand-500 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              <span className="font-medium text-brand-700 dark:text-brand-400">{p.category}</span> • {fmtDate(p.date)} • {p.readTime}
            </p>
            <h2 className="mt-2 text-lg font-bold text-slate-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-400">{p.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{p.excerpt}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 dark:text-brand-400">
              Read guide <ArrowRight className="h-4 w-4" aria-hidden />
            </span>
          </Link>
        ))}
      </div>
    </Container>
  );
}

export function BlogPostPage({ post }: { post: BlogPost }) {
  const tool = getConverter(post.relatedToolSlug);
  return (
    <Container className="max-w-3xl py-8">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Guides', to: '/blog' }, { label: post.title }]} />
      <article className="prose-dm">
        <p className="!mb-2 text-xs font-medium text-brand-700 dark:text-brand-400">
          {post.category} • {post.readTime}
        </p>
        <h1>{post.title}</h1>
        <p className="!mt-2 text-sm text-slate-500 dark:text-slate-400">Published {fmtDate(post.date)} by the DropMorph team</p>

        {tool && (
          <div className="not-prose my-6 flex flex-col justify-between gap-3 rounded-2xl border border-brand-200 bg-brand-50 p-4 dark:border-brand-900 dark:bg-brand-950/40 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-brand-700 dark:text-brand-400">Free tool</p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">{tool.h1}</p>
            </div>
            <Link to={`/${tool.slug}`} className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
              Open tool <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        )}

        {post.sections.map((s, i) => (
          <Fragment key={i}>
            <h2>{s.heading}</h2>
            <p>{s.body}</p>
            {i === 0 && post.sections.length > 2 && <AdSlot placement="in_article" className="not-prose my-8" />}
          </Fragment>
        ))}
      </article>
      <AdSlot placement="in_content" className="mt-10" />
    </Container>
  );
}
