import { Cookie } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export function ConsentBanner() {
  const { consent, saveConsent } = useApp();
  const [custom, setCustom] = useState(false);
  const [analytics, setAnalytics] = useState(consent.analytics);
  const [ads, setAds] = useState(consent.ads);
  useEffect(() => {
    setAnalytics(consent.analytics);
    setAds(consent.ads);
  }, [consent]);

  if (consent.decided) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      className="fixed inset-x-3 bottom-[68px] z-50 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl dark:border-slate-700 dark:bg-slate-900 md:bottom-5 md:left-auto md:right-5 md:max-w-sm"
    >
      <div className="flex gap-3">
        <Cookie className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden />
        <div className="flex-1 space-y-2">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Cookies keep DropMorph free</h2>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            Your files never leave your device. We use cookies for ads and, if you allow it, anonymous statistics.{' '}
            <Link to="/cookie-policy" className="font-medium text-brand-700 underline dark:text-brand-400">
              Learn more
            </Link>
          </p>
          {custom && (
            <div className="space-y-2 pt-1 text-xs">
              <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
                <span>Essential (theme, consent)</span>
                <span className="font-semibold text-brand-700 dark:text-brand-400">Always on</span>
              </div>
              <label className="flex cursor-pointer items-center justify-between text-slate-700 dark:text-slate-300">
                <span>Anonymous statistics</span>
                <input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} className="h-4 w-4 accent-brand-600" />
              </label>
              <label className="flex cursor-pointer items-center justify-between text-slate-700 dark:text-slate-300">
                <span>Personalised ads</span>
                <input type="checkbox" checked={ads} onChange={(e) => setAds(e.target.checked)} className="h-4 w-4 accent-brand-600" />
              </label>
            </div>
          )}
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => saveConsent({ analytics: true, ads: true })}
              className="rounded-lg bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-700"
            >
              Accept all
            </button>
            {custom ? (
              <button
                type="button"
                onClick={() => saveConsent({ analytics, ads })}
                className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
              >
                Save choices
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setCustom(true)}
                className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
              >
                Customise
              </button>
            )}
            <button
              type="button"
              onClick={() => saveConsent({ analytics: false, ads: false })}
              className="rounded-lg px-2.5 py-2 text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            >
              Reject optional
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
