import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { ADS } from '../config/ads';
import { getHead } from '../lib/seo';
import { AdSlot } from './AdSlot';
import { ConsentBanner } from './ConsentBanner';
import { Footer } from './Footer';
import { Header } from './Header';

function setMeta(selector: string, attr: string, value: string, create: () => HTMLElement) {
  let el = document.head.querySelector(selector) as HTMLElement | null;
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
}

/** Keeps <title>, description, canonical and JSON-LD in sync on client-side navigation. */
function HeadSync() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const h = getHead(pathname);
    document.title = h.title;
    setMeta('meta[name="description"]', 'content', h.description, () => Object.assign(document.createElement('meta'), { name: 'description' }));
    setMeta('link[rel="canonical"]', 'href', h.canonical, () => Object.assign(document.createElement('link'), { rel: 'canonical' }));
    setMeta('meta[property="og:title"]', 'content', h.title, () => {
      const m = document.createElement('meta');
      m.setAttribute('property', 'og:title');
      return m;
    });
    document.head.querySelectorAll('script[type="application/ld+json"]').forEach((s) => s.remove());
    h.jsonLd.forEach((j) => {
      const s = document.createElement('script');
      s.type = 'application/ld+json';
      s.textContent = JSON.stringify(j);
      document.head.appendChild(s);
    });
  }, [pathname]);

  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0 });
    }
  }, [pathname, hash]);
  return null;
}

function MobileAnchorAd() {
  const [closed, setClosed] = useState(false);
  if (closed || (!ADS.client && !ADS.showPlaceholders)) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-2 pb-[max(4px,env(safe-area-inset-bottom))] pt-1 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95 md:hidden">
      <button
        type="button"
        onClick={() => setClosed(true)}
        aria-label="Close ad"
        className="absolute -top-3 right-2 z-10 grid h-6 w-6 place-items-center rounded-full border border-slate-200 bg-white text-slate-500 shadow dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
      >
        <X className="h-3.5 w-3.5" />
      </button>
      <AdSlot placement="mobile_anchor" className="[&>p]:hidden" />
    </div>
  );
}

export function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-brand-600 focus:px-3 focus:py-2 focus:text-white">
        Skip to content
      </a>
      <HeadSync />
      <Header />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <MobileAnchorAd />
      <ConsentBanner />
    </div>
  );
}
