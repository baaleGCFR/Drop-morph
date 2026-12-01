import { Link } from 'react-router-dom';
import { CATEGORIES } from '../config/categories';
import { POPULAR_SLUGS, getConverter } from '../config/converters';
import { SITE } from '../config/site';
import { useApp } from '../context/AppContext';
import { AdSlot } from './AdSlot';
import { Container, Logo } from './ui';

const linkCls = 'text-slate-600 transition hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400';

export function Footer() {
  const { reopenConsent } = useApp();
  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-50 pb-20 dark:border-slate-800 dark:bg-slate-950 md:pb-8">
      <Container className="py-10">
        <AdSlot placement="footer" className="mb-10" />
        <div className="grid grid-cols-2 gap-8 text-sm md:grid-cols-4">
          <div className="col-span-2 space-y-3 md:col-span-1">
            <Logo small />
            <p className="max-w-xs text-xs leading-relaxed text-slate-500 dark:text-slate-400">{SITE.privacyPromise}</p>
          </div>
          <div>
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white">Tools</h2>
            <ul className="space-y-2">
              {CATEGORIES.map((c) => (
                <li key={c.slug}>
                  <Link to={`/${c.slug}`} className={linkCls}>
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white">Popular</h2>
            <ul className="space-y-2">
              {POPULAR_SLUGS.map((s) => {
                const c = getConverter(s);
                return c ? (
                  <li key={s}>
                    <Link to={`/${s}`} className={linkCls}>
                      {c.h1.replace(/ Converter$/, '')}
                    </Link>
                  </li>
                ) : null;
              })}
            </ul>
          </div>
          <div>
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white">Company</h2>
            <ul className="space-y-2">
              {[
                ['About', '/about'],
                ['Guides', '/blog'],
                ['Contact', '/contact'],
                ['Privacy Policy', '/privacy-policy'],
                ['Terms of Service', '/terms'],
                ['Cookie Policy', '/cookie-policy']
              ].map(([label, to]) => (
                <li key={to}>
                  <Link to={to} className={linkCls}>
                    {label}
                  </Link>
                </li>
              ))}
              <li>
                <button type="button" onClick={reopenConsent} className={`${linkCls} text-left`}>
                  Cookie preferences
                </button>
              </li>
            </ul>
          </div>
        </div>
        <p className="mt-10 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          © {new Date().getFullYear()} {SITE.name}. Files are converted on your device and never uploaded.
        </p>
      </Container>
    </footer>
  );
}
