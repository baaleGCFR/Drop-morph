/**
 * Ad configuration. Every placement reserves its height up front so the page
 * never jumps when an ad loads (good for Core Web Vitals and for AdSense policy).
 *
 * To go live with Google AdSense:
 *   1. Set VITE_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX in .env
 *   2. Create one ad unit per placement in AdSense and paste its slot ID below
 *   3. Put your publisher line in public/ads.txt
 * Another network? Replace the <ins> markup in src/components/AdSlot.tsx.
 */
const env = import.meta.env;

export const ADS = {
  client: (env.VITE_ADSENSE_CLIENT as string | undefined) || '',
  /** Grey labelled boxes so you can review layout before ads are approved. */
  showPlaceholders: env.DEV || env.MODE === 'preview' || env.VITE_AD_PLACEHOLDERS === 'true'
};

export type PlacementKey =
  | 'header_leaderboard'
  | 'in_content'
  | 'sidebar'
  | 'post_conversion'
  | 'mobile_anchor'
  | 'in_article'
  | 'home_mid'
  | 'footer';

export interface Placement {
  label: string;
  /** AdSense ad-unit slot ID */
  slot: string;
  format: 'auto' | 'rectangle' | 'horizontal' | 'vertical' | 'fluid';
  /** Tailwind classes that reserve space before the ad loads */
  reserve: string;
  /** Lazy placements only request an ad when they scroll near the viewport */
  lazy: boolean;
}

export const PLACEMENTS: Record<PlacementKey, Placement> = {
  header_leaderboard: { label: 'Leaderboard', slot: '1000000001', format: 'horizontal', reserve: 'h-[60px] md:h-[90px]', lazy: false },
  in_content: { label: 'In-content', slot: '1000000002', format: 'auto', reserve: 'min-h-[250px]', lazy: true },
  sidebar: { label: 'Sidebar', slot: '1000000003', format: 'vertical', reserve: 'h-[600px]', lazy: true },
  post_conversion: { label: 'Results', slot: '1000000004', format: 'rectangle', reserve: 'min-h-[250px]', lazy: false },
  mobile_anchor: { label: 'Mobile anchor', slot: '1000000005', format: 'horizontal', reserve: 'h-[50px]', lazy: false },
  in_article: { label: 'In-article', slot: '1000000006', format: 'fluid', reserve: 'min-h-[250px]', lazy: true },
  home_mid: { label: 'Home banner', slot: '1000000007', format: 'horizontal', reserve: 'min-h-[100px] md:h-[90px]', lazy: true },
  footer: { label: 'Footer', slot: '1000000008', format: 'horizontal', reserve: 'min-h-[100px] md:h-[90px]', lazy: true }
};
