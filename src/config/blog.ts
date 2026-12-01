export interface BlogSection {
  heading: string;
  body: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  metaDescription: string;
  date: string;
  readTime: string;
  category: string;
  relatedToolSlug: string;
  excerpt: string;
  sections: BlogSection[];
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'how-to-open-heic-file-on-windows',
    title: 'How to Open a HEIC File on Windows 11 & 10 (3 Free Methods)',
    metaDescription: 'Stuck with iPhone .heic photos that will not open on your Windows PC? Here are the 3 fastest free ways to view and convert HEIC to JPG privately.',
    date: '2026-11-12',
    readTime: '4 min read',
    category: 'Guides',
    relatedToolSlug: 'heic-to-jpg',
    excerpt: 'Transferred photos from your iPhone to Windows only to see broken thumbnails? Learn why Apple uses HEIC and how to convert batches to JPG without uploading personal photos.',
    sections: [
      {
        heading: 'Why Windows Struggles With iPhone HEIC Photos',
        body: 'Since iOS 11, Apple defaults to HEIC (High Efficiency Image Container) because it stores richer 10-bit color in half the space of JPG. Windows 10 and 11 do not bundle the patented HEVC video codec out of the box—causing the native Photos app to prompt you for a paid Microsoft Store extension.'
      },
      {
        heading: 'Method 1 (Fastest & Private): Convert HEIC to JPG Locally in Your Browser',
        body: 'Instead of installing system codecs or uploading family photos to an unknown cloud server, open DropMorph’s HEIC to JPG tool. Drop your entire folder of .heic files into the browser, convert them locally in memory, and download a single ZIP of universal JPGs that work everywhere.'
      },
      {
        heading: 'Method 2: Change iPhone Settings to Save "Most Compatible" JPGs',
        body: 'On your iPhone, navigate to Settings → Camera → Formats and switch from "High Efficiency" to "Most Compatible". Future photos will be captured as standard JPGs—note that they will take roughly twice as much iCloud storage.'
      },
      {
        heading: 'Method 3: Transfer as Automatic JPG via USB',
        body: 'If you copy photos directly over a Lightning or USB-C cable, go to Settings → Photos → Transfer to Mac or PC and select "Automatic". iOS will transcode HEIC files to JPG on the fly during USB transfers.'
      }
    ]
  },
  {
    slug: 'avif-vs-webp-vs-jpg-core-web-vitals',
    title: 'AVIF vs WebP vs JPG in 2026: Which Format Wins for Core Web Vitals?',
    metaDescription: 'Real-world compression benchmarks comparing AVIF, WebP, and JPG for LCP speed, SEO rankings, and browser compatibility.',
    date: '2026-11-08',
    readTime: '5 min read',
    category: 'Performance SEO',
    relatedToolSlug: 'jpg-to-webp',
    excerpt: 'Hero images often account for 70% of a page’s Largest Contentful Paint (LCP). Here is how to pick between AVIF, WebP, and JPG for maximum search rankings.',
    sections: [
      {
        heading: 'Why Image Format Directly Impacts Google Rankings',
        body: 'Core Web Vitals—specifically Largest Contentful Paint (LCP < 2.0s)—measure how quickly your main above-the-fold visual renders. Cutting a hero banner from 450KB JPG down to 110KB WebP or 75KB AVIF often shaves a full second off mobile 4G load times.'
      },
      {
        heading: 'WebP: The Universal Safe Default',
        body: 'Supported by over 97% of browsers worldwide, WebP cuts JPG payloads by 25–35% and shrinks transparent PNGs by up to 70%. Encoding is lightning fast, making WebP the easiest immediate win for blogs and e-commerce catalogs.'
      },
      {
        heading: 'AVIF: Maximum Compression for Hero Assets',
        body: 'Built on the AV1 codec, AVIF frequently beats JPG by 45–55% at matching visual fidelity. Use AVIF for large photography and hero banners, with WebP or JPG as your <picture> fallback.'
      }
    ]
  },
  {
    slug: 'why-client-side-browser-conversion-is-safer',
    title: 'Why Client-Side File Conversion Is the Future of Document Privacy',
    metaDescription: 'Learn how WebAssembly and browser APIs convert PDFs, images, and audio locally without ever uploading your private data to third-party servers.',
    date: '2026-11-02',
    readTime: '3 min read',
    category: 'Privacy & Tech',
    relatedToolSlug: 'merge-pdf',
    excerpt: 'Most "free" online converters upload your passports, tax PDFs, and contracts to remote servers. Modern WebAssembly eliminates that risk completely.',
    sections: [
      {
        heading: 'The Hidden Risk of Traditional Cloud Converters',
        body: 'When you upload a bank statement or signed lease to a server-based converter, your file traverses the public internet, lands on a cloud bucket, and depends entirely on someone else’s retention scripts to be deleted.'
      },
      {
        heading: 'How WebAssembly Moves the Engine to Your Device',
        body: 'DropMorph ships lightweight, sandboxed conversion engines (Canvas API, pdf-lib, pdf.js, ffmpeg.wasm, Tesseract.js) directly to your browser tab. Your own processor converts the file in memory, and the file itself never crosses the network.'
      }
    ]
  }
];


export function getPost(slug: string) {
  return BLOG_POSTS.find((p) => p.slug === slug);
}
