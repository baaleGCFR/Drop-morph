const env = import.meta.env;

export const SITE = {
  name: 'DropMorph',
  url: (env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, '') || 'https://dropmorph.com',
  tagline: 'Free, Private File, Image & Document Converter',
  description:
    'Convert images, PDFs, documents, audio and video right in your browser. Free, no sign-up, no watermarks, and your files are never uploaded.',
  privacyPromise: 'Your files are processed in your browser and are never uploaded to any server.',
  contactEmail: (env.VITE_CONTACT_EMAIL as string | undefined) || 'hello@dropmorph.com',
  contactEndpoint: (env.VITE_CONTACT_FORM_ENDPOINT as string | undefined) || '',
  plausibleDomain: (env.VITE_PLAUSIBLE_DOMAIN as string | undefined) || '',
  ga4Id: (env.VITE_GA4_ID as string | undefined) || ''
};
