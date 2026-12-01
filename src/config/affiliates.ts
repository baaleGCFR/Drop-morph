import type { CategoryId } from './converters';

/**
 * Optional contextual affiliate cards (a second revenue stream next to ads).
 * Disabled until you join real programmes: fill in a partner and set enabled: true.
 * Links are marked rel="sponsored" as Google requires.
 */
export interface AffiliateOffer {
  enabled: boolean;
  partner: string;
  headline: string;
  description: string;
  cta: string;
  url: string;
}

export const AFFILIATES: Record<CategoryId, AffiliateOffer> = {
  image: {
    enabled: false,
    partner: 'Your cloud storage partner',
    headline: 'Back up your photos privately',
    description: 'Encrypted cloud storage with HEIC and RAW previews.',
    cta: 'See the offer',
    url: ''
  },
  pdf: {
    enabled: false,
    partner: 'Your e-signature partner',
    headline: 'Need to sign or edit PDFs?',
    description: 'Fill forms and collect legally binding e-signatures in minutes.',
    cta: 'Try it free',
    url: ''
  },
  video: {
    enabled: false,
    partner: 'Your video editor partner',
    headline: 'Edit your clips before you share',
    description: 'Trim, caption and export videos for every platform.',
    cta: 'Try it free',
    url: ''
  },
  audio: {
    enabled: false,
    partner: 'Your audio partner',
    headline: 'Make recordings sound studio-clean',
    description: 'Automatic noise removal and loudness levelling.',
    cta: 'Try it free',
    url: ''
  }
};
