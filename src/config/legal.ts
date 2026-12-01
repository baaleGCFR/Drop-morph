/**
 * Trust & legal pages (About, Privacy, Terms, Cookies, Contact).
 * AdSense reviewers look for these, and the privacy policy MUST mention
 * third-party advertising cookies. Have a lawyer review before launch.
 */
export interface LegalSection {
  heading?: string;
  paragraphs: string[];
}

export interface LegalPage {
  path: string;
  title: string;
  description: string;
  updated: string;
  sections: LegalSection[];
}

const UPDATED = '2026-11-20';

export const LEGAL_PAGES: LegalPage[] = [
  {
    path: '/about',
    title: 'About DropMorph',
    description: 'Why DropMorph exists and how it converts your files without uploading them.',
    updated: UPDATED,
    sections: [
      {
        paragraphs: [
          'DropMorph was built around a simple idea: converting a file should take seconds, cost nothing, and never put your privacy at risk.',
          'Most online converters make you upload private photos, invoices and contracts to a server you know nothing about. DropMorph works the other way round. The conversion engines (image codecs, PDF tools, OCR, audio and video encoders) are delivered to your browser, and your own device does the work. Your files never leave it.'
        ]
      },
      {
        heading: 'How we keep the tools free',
        paragraphs: [
          'DropMorph is supported by advertising. Ads are kept away from the upload box and the download buttons, and every ad space has a fixed size so the page never jumps around while you work.'
        ]
      },
      {
        heading: 'Honest limits',
        paragraphs: [
          'Because everything runs on your device, very large files depend on how much memory your phone or computer has. Some tools also simplify things: for example the Word, Excel and PowerPoint to PDF tools keep your text and tables but not every design detail. Each tool says exactly what it does before you start.'
        ]
      }
    ]
  },
  {
    path: '/privacy-policy',
    title: 'Privacy Policy',
    description: 'How DropMorph handles your files, cookies, analytics and advertising.',
    updated: UPDATED,
    sections: [
      {
        heading: 'The short version',
        paragraphs: [
          'Files you convert are processed inside your browser and are never uploaded to us. We do not see, store or keep copies of them.',
          'Like most free websites, we use cookies for advertising and (optionally) anonymous analytics. You can change your choices at any time with the "Cookie preferences" link at the bottom of every page.'
        ]
      },
      {
        heading: 'Your files',
        paragraphs: [
          'All conversions happen on your device using code that runs in your browser tab. Some tools download a conversion engine (for example the OCR or video engine) from a public content delivery network the first time you use them. Only the engine is downloaded; your file is not sent anywhere.'
        ]
      },
      {
        heading: 'Advertising',
        paragraphs: [
          'We use third-party advertising companies, such as Google, to show ads. These companies may use cookies and similar technologies to show ads based on your visits to this and other websites.',
          'Google’s use of advertising cookies enables it and its partners to serve ads based on your visit to this site and/or other sites on the Internet. You can opt out of personalised advertising by visiting Google Ads Settings (https://adssettings.google.com) or www.aboutads.info.',
          'If you decline advertising cookies in our consent banner, we ask ad partners to show only non-personalised ads.'
        ]
      },
      {
        heading: 'Analytics',
        paragraphs: [
          'If you allow analytics, we collect anonymous usage information such as which tools are popular and which pages load slowly. We never record the contents or names of your files.'
        ]
      },
      {
        heading: 'Stored on your device',
        paragraphs: [
          'We save a few small preferences in your browser’s local storage: your light/dark theme choice and your cookie consent choices. They never leave your device.'
        ]
      },
      {
        heading: 'Your rights',
        paragraphs: [
          'Depending on where you live (for example the EU, UK, Nigeria under the NDPA, or California), you may have the right to access, correct or delete personal data and to object to its use. Because we do not hold your files or accounts, most requests can be handled by changing your cookie preferences. For anything else, contact us using the details on our Contact page.'
        ]
      }
    ]
  },
  {
    path: '/terms',
    title: 'Terms of Service',
    description: 'The rules for using DropMorph.',
    updated: UPDATED,
    sections: [
      {
        paragraphs: [
          'By using DropMorph you agree to use the tools only for files that you own or have permission to process, and only for lawful purposes.',
          'DropMorph is provided "as is", without warranties of any kind. Always keep a copy of important original files before converting or compressing them. To the fullest extent allowed by law, we are not liable for any loss arising from use of the tools.',
          'Do not attempt to disrupt the site, scrape it automatically, or interfere with its advertising.',
          'We may update these terms from time to time. The date at the top shows the latest version.'
        ]
      }
    ]
  },
  {
    path: '/cookie-policy',
    title: 'Cookie Policy',
    description: 'Which cookies and local storage DropMorph uses and why.',
    updated: UPDATED,
    sections: [
      {
        heading: 'Essential',
        paragraphs: ['Your theme (light, dark or system) and your consent choices are kept in local storage so the site remembers them. These cannot be switched off because the site needs them to respect your choices.']
      },
      {
        heading: 'Analytics (optional)',
        paragraphs: ['Anonymous statistics that help us see which tools are used and fix problems. Off unless you allow them.']
      },
      {
        heading: 'Advertising (optional for personalisation)',
        paragraphs: [
          'Our advertising partners, such as Google, may set cookies to measure and personalise ads. If you decline, ads are still shown but are not personalised.',
          'You can change your choice at any time with the "Cookie preferences" link in the footer.'
        ]
      }
    ]
  },
  {
    path: '/contact',
    title: 'Contact DropMorph',
    description: 'Report a bug, request a file format, or ask a question.',
    updated: UPDATED,
    sections: [
      {
        paragraphs: ['Found a bug, want a new format, or have a privacy question? Send us a message below and we will get back to you.']
      }
    ]
  }
];
