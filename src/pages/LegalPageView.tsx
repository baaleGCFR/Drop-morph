import { CheckCircle2, Loader2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Breadcrumbs, Container } from '../components/ui';
import type { LegalPage } from '../config/legal';
import { SITE } from '../config/site';

function ContactForm() {
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    if (!SITE.contactEndpoint) {
      // No form backend configured: open the visitor's email app instead
      const subject = encodeURIComponent('DropMorph enquiry');
      const body = encodeURIComponent(`${data.get('message')}\n\nFrom: ${data.get('email')}`);
      window.location.href = `mailto:${SITE.contactEmail}?subject=${subject}&body=${body}`;
      return;
    }
    setState('sending');
    try {
      const res = await fetch(SITE.contactEndpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      setState(res.ok ? 'sent' : 'error');
    } catch {
      setState('error');
    }
  };

  if (state === 'sent') {
    return (
      <p className="flex items-center gap-2 rounded-xl bg-brand-50 p-4 text-sm font-medium text-brand-800 dark:bg-brand-950/50 dark:text-brand-300">
        <CheckCircle2 className="h-5 w-5" aria-hidden /> Thanks! Your message is on its way. We usually reply within two working days.
      </p>
    );
  }
  const field = 'mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15 dark:border-slate-700 dark:bg-slate-950 dark:text-white';
  return (
    <form onSubmit={onSubmit} className="space-y-4 border-t border-slate-200 pt-5 dark:border-slate-800">
      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
        Your email
        <input required name="email" type="email" autoComplete="email" placeholder="you@example.com" className={field} />
      </label>
      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
        Message
        <textarea required name="message" rows={5} placeholder="Tell us about a bug, or a format you'd like added…" className={field} />
      </label>
      {state === 'error' && <p className="text-sm text-red-600">Sorry, that didn’t send. Please email {SITE.contactEmail} directly.</p>}
      <button type="submit" disabled={state === 'sending'} className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
        {state === 'sending' && <Loader2 className="h-4 w-4 animate-spin" />} Send message
      </button>
      <p className="text-xs text-slate-500">Or email us at <a className="underline" href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>.</p>
    </form>
  );
}

export default function LegalPageView({ page }: { page: LegalPage }) {
  return (
    <Container className="max-w-3xl py-8">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: page.title }]} />
      <article className="prose-dm rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        <h1>{page.title}</h1>
        {page.path !== '/contact' && <p className="!mt-1 text-xs text-slate-500">Last updated {page.updated}</p>}
        {page.sections.map((s, i) => (
          <section key={i}>
            {s.heading && <h2>{s.heading}</h2>}
            {s.paragraphs.map((p, j) => (
              <p key={j}>{p}</p>
            ))}
          </section>
        ))}
        {page.path === '/contact' && <ContactForm />}
      </article>
    </Container>
  );
}
