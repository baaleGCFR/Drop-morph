import { useEffect, useRef, useState } from 'react';
import { ADS, PLACEMENTS, type PlacementKey } from '../config/ads';
import { useApp } from '../context/AppContext';

/**
 * A single ad placement. Space is reserved before the ad loads so nothing
 * shifts (CLS ≈ 0). Lazy placements only request an ad near the viewport.
 * Without an AdSense ID, a labelled placeholder is shown in dev/preview
 * builds and nothing at all in production.
 */
export function AdSlot({ placement, className = '' }: { placement: PlacementKey; className?: string }) {
  const p = PLACEMENTS[placement];
  const { consent } = useApp();
  const ref = useRef<HTMLDivElement>(null);
  const pushed = useRef(false);
  const [near, setNear] = useState(!p.lazy);

  useEffect(() => {
    if (near || !ref.current) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: '300px 0px' }
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [near]);

  useEffect(() => {
    if (!ADS.client || !near || !consent.decided || pushed.current) return;
    pushed.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      /* ad blocked or not ready */
    }
  }, [near, consent.decided]);

  if (!ADS.client && !ADS.showPlaceholders) return null;

  return (
    <div ref={ref} className={`w-full ${className}`}>
      <p className="mb-1 text-center text-[10px] font-medium uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
        Advertisement
      </p>
      <div className={`relative w-full overflow-hidden rounded-xl ${p.reserve}`}>
        {ADS.client ? (
          near && consent.decided ? (
            <ins
              className="adsbygoogle"
              style={{ display: 'block', width: '100%', height: '100%' }}
              data-ad-client={ADS.client}
              data-ad-slot={p.slot}
              data-ad-format={p.format === 'fluid' ? 'fluid' : p.format}
              data-full-width-responsive="true"
            />
          ) : null
        ) : (
          <div className="absolute inset-0 grid place-items-center border border-dashed border-slate-300 bg-slate-50 text-[11px] text-slate-400 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-500">
            {p.label} ad space
          </div>
        )}
      </div>
    </div>
  );
}
