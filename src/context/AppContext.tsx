import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { SITE } from '../config/site';
import { ADS } from '../config/ads';

/* ------------------------------ Theme ------------------------------ */
export type ThemePref = 'light' | 'dark' | 'system';
const THEME_KEY = 'dm-theme';

function readPref(): ThemePref {
  if (typeof window === 'undefined') return 'system';
  try {
    const v = localStorage.getItem(THEME_KEY);
    return v === 'light' || v === 'dark' ? v : 'system';
  } catch {
    return 'system';
  }
}

function systemDark() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches;
}

/* ----------------------------- Consent ----------------------------- */
export interface Consent {
  decided: boolean;
  analytics: boolean;
  ads: boolean; // personalised ads
}
const CONSENT_KEY = 'dm-consent';

function readConsent(): Consent {
  if (typeof window === 'undefined') return { decided: true, analytics: false, ads: false };
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (raw) return { ...JSON.parse(raw), decided: true };
  } catch {
    /* ignore */
  }
  return { decided: false, analytics: false, ads: false };
}

/* ------------------------------ Context ---------------------------- */
interface AppState {
  theme: ThemePref;
  resolvedTheme: 'light' | 'dark';
  setTheme: (t: ThemePref) => void;
  consent: Consent;
  saveConsent: (c: Omit<Consent, 'decided'>) => void;
  reopenConsent: () => void;
  track: (event: string, props?: Record<string, string | number | boolean>) => void;
}

const Ctx = createContext<AppState | null>(null);

declare global {
  interface Window {
    adsbygoogle?: unknown[] & { requestNonPersonalizedAds?: number; pauseAdRequests?: number };
    plausible?: (e: string, o?: { props?: Record<string, unknown> }) => void;
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

function injectScript(src: string, attrs: Record<string, string> = {}) {
  if (document.querySelector(`script[src="${src}"]`)) return;
  const s = document.createElement('script');
  s.async = true;
  s.src = src;
  Object.entries(attrs).forEach(([k, v]) => s.setAttribute(k, v));
  document.head.appendChild(s);
}

export function AppProvider({ children }: { children: ReactNode }) {
  // Start from neutral values so server and client render the same markup,
  // then read the visitor's stored choices after hydration.
  const [theme, setThemeState] = useState<ThemePref>('system');
  const [isDark, setIsDark] = useState(false);
  const [consent, setConsent] = useState<Consent>({ decided: true, analytics: false, ads: false });

  useEffect(() => {
    setThemeState(readPref());
    setConsent(readConsent());
  }, []);

  // Apply theme to <html> and follow the OS setting while on "system"
  useEffect(() => {
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && systemDark());
      setIsDark(dark);
      const root = document.documentElement;
      root.classList.toggle('dark', dark);
      root.style.colorScheme = dark ? 'dark' : 'light';
    };
    apply();
    if (theme !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener?.('change', apply);
    return () => mq.removeEventListener?.('change', apply);
  }, [theme]);

  const setTheme = useCallback((t: ThemePref) => {
    setThemeState(t);
    try {
      if (t === 'system') localStorage.removeItem(THEME_KEY);
      else localStorage.setItem(THEME_KEY, t);
    } catch {
      /* private mode: theme still applies for this visit */
    }
  }, []);

  const saveConsent = useCallback((c: Omit<Consent, 'decided'>) => {
    const next = { ...c, decided: true };
    setConsent(next);
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify({ analytics: c.analytics, ads: c.ads }));
    } catch {
      /* ignore */
    }
  }, []);

  const reopenConsent = useCallback(() => setConsent((c) => ({ ...c, decided: false })), []);

  // Load the ad script once the visitor has made a consent choice
  useEffect(() => {
    if (!consent.decided || !ADS.client) return;
    window.adsbygoogle = window.adsbygoogle || [];
    window.adsbygoogle.requestNonPersonalizedAds = consent.ads ? 0 : 1;
    injectScript(`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADS.client}`, { crossorigin: 'anonymous' });
  }, [consent]);

  // Optional analytics, only with consent
  useEffect(() => {
    if (!consent.decided || !consent.analytics) return;
    if (SITE.plausibleDomain) injectScript('https://plausible.io/js/script.tagged-events.js', { 'data-domain': SITE.plausibleDomain, defer: '' });
    if (SITE.ga4Id) {
      injectScript(`https://www.googletagmanager.com/gtag/js?id=${SITE.ga4Id}`);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function gtag(...args: unknown[]) {
        window.dataLayer!.push(args);
      };
      window.gtag('js', new Date());
      window.gtag('config', SITE.ga4Id, { anonymize_ip: true });
    }
  }, [consent]);

  const track = useCallback(
    (event: string, props?: Record<string, string | number | boolean>) => {
      if (!consent.analytics) return;
      window.plausible?.(event, { props });
      window.gtag?.('event', event, props);
    },
    [consent.analytics]
  );

  const value = useMemo<AppState>(
    () => ({ theme, resolvedTheme: isDark ? 'dark' : 'light', setTheme, consent, saveConsent, reopenConsent, track }),
    [theme, isDark, setTheme, consent, saveConsent, reopenConsent, track]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp must be used inside AppProvider');
  return v;
}
