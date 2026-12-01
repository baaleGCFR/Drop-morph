/**
 * Converter registry — the single source of truth for every tool page.
 *
 * Adding a converter = adding ONE object to RAW_CONVERTERS. The tool page,
 * sitemap, JSON-LD, category hubs and related links are all generated from it.
 * `operation` decides which conversion engine runs (see src/lib/engines).
 */

export type CategoryId = 'image' | 'pdf' | 'video' | 'audio';

export type Operation =
  | 'image-convert'
  | 'image-compress'
  | 'image-resize'
  | 'image-crop'
  | 'image-remove-bg'
  | 'jpg-to-pdf'
  | 'pdf-to-jpg'
  | 'pdf-to-word'
  | 'doc-to-pdf'
  | 'pdf-merge'
  | 'pdf-split'
  | 'pdf-compress'
  | 'pdf-ocr'
  | 'audio-extract'
  | 'video-convert';

export interface Faq {
  q: string;
  a: string;
}

export interface SeoBody {
  overview: string;
  whyConvert: string;
  privacyGuarantee: string;
}

export interface Converter {
  slug: string;
  from: string;
  to: string;
  category: CategoryId;
  title: string;
  metaDescription: string;
  h1: string;
  shortDesc: string;
  introCopy: string;
  seoBody: SeoBody;
  howToSteps: string[];
  faqs: Faq[];
  relatedSlugs: string[];
  engine: 'client';
  wasmEngine: string;
  maxFileSizeMB: number;
  acceptMime: string;
  outputMime: string;
  outputExt: string;
  operation: Operation;
  popular: boolean;
  hasQuality?: boolean;
  hasResize?: boolean;
  hasCrop?: boolean;
  hasTolerance?: boolean;
  hasPageRange?: boolean;
  /** Shown under the tool so users know the limits up front. */
  note?: string;
}

const buildSeoCopy = (name: string, fromFmt: string, toFmt: string, useCase: string, techNote: string): SeoBody => ({
  overview: `Converting ${fromFmt} to ${toFmt} shouldn't require uploading private documents to an unknown remote server or installing bloated desktop software. DropMorph's ${name} runs directly inside your modern browser tab using ${techNote}. Because every byte stays in local memory on your phone, tablet, or laptop, conversion starts immediately with zero upload queues and zero bandwidth waste.`,
  whyConvert: `Whether you are preparing web assets for faster Core Web Vitals, ensuring compatibility across Windows, macOS, iOS, and Android, or meeting strict attachment limits for email and portals, ${toFmt} delivers the reliability you need. ${useCase}`,
  privacyGuarantee: `Unlike legacy cloud converters that copy your files onto third-party buckets, DropMorph's client-side architecture keeps your files on your own device. Close the tab and the temporary copy in memory is gone. There is no account, no upload queue and nothing stored on our side.`
});

const buildStandardFaqs = (fromFmt: string, toFmt: string, _slug: string, _engine: string, maxMB: number): Faq[] => [
  {
    q: `Is it safe to convert ${fromFmt} to ${toFmt} on DropMorph?`,
    a: `Yes. The whole ${fromFmt} to ${toFmt} conversion runs inside your browser on your own device. Your files are never uploaded to a server, so nobody else can see them.`
  },
  {
    q: `What is the maximum file size for ${fromFmt} to ${toFmt}?`,
    a: `You can convert files up to ${maxMB}MB each, several at a time, completely free with no account and no watermark. Very large files depend on your device's memory, so a phone may struggle where a laptop is fine.`
  },
  {
    q: `Will converting ${fromFmt} to ${toFmt} reduce quality?`,
    a: `DropMorph keeps as much quality as the target format allows. When the format supports compression, a quality slider appears above the Convert button so you can balance sharpness against file size.`
  },
  {
    q: `Can I convert multiple ${fromFmt} files at once?`,
    a: `Yes. Drop several files into the box together. When they are done you can download each one or grab them all in a single ZIP file.`
  },
  {
    q: `Does this tool work on iPhone, Android, Mac and Windows?`,
    a: `Yes. DropMorph works in current versions of Chrome, Safari, Firefox and Edge on phones, tablets and computers. There is nothing to install.`
  },
  {
    q: `Why is the first conversion sometimes slower?`,
    a: `Some tools (video, OCR and PDF rendering) download their conversion engine the first time you use them. After that your browser caches it, so later conversions start immediately.`
  }
];

const RAW_CONVERTERS: Converter[] = [
  // -------------------- IMAGE CONVERTERS (14) --------------------
  {
    slug: 'jpg-to-png',
    from: 'JPG',
    to: 'PNG',
    category: 'image',
    title: 'JPG to PNG Converter — Free, Private & Lossless | DropMorph',
    metaDescription: 'Convert JPG to PNG instantly in your browser with zero uploads. Lossless quality, batch ZIP downloads, and 100% private client-side processing.',
    h1: 'JPG to PNG Converter',
    shortDesc: 'Turn JPEG photos into lossless PNG images instantly.',
    introCopy: 'Convert JPG and JPEG photos into lossless PNG files directly in your browser. Ideal for editing, crisp graphics, and workflows requiring non-destructive re-saving.',
    seoBody: buildSeoCopy('JPG to PNG converter', 'JPG', 'PNG', 'PNG uses lossless DEFLATE compression, meaning repeated edits and saves will never introduce fresh JPEG artifacting or blockiness around sharp edges and text.', 'the native HTML5 Canvas API'),
    howToSteps: [
      'Drop one or more JPG/JPEG images into the DropMorph dropzone above (or click "Try Sample File").',
      'Optional: Adjust output settings if needed—PNG output is lossless by default.',
      'Click "Convert Now" to transcode all files instantaneously in browser memory.',
      'Preview the output and download each PNG individually or as a single ZIP archive.'
    ],
    faqs: buildStandardFaqs('JPG', 'PNG', 'jpg-to-png', 'client', 100),
    relatedSlugs: ['png-to-jpg', 'jpg-to-webp', 'compress-image', 'remove-background'],
    engine: 'client',
    wasmEngine: 'Canvas API (Native)',
    maxFileSizeMB: 100,
    acceptMime: 'image/jpeg,.jpg,.jpeg',
    outputMime: 'image/png',
    outputExt: 'png',
    operation: 'image-convert',
    popular: true
  },
  {
    slug: 'png-to-jpg',
    from: 'PNG',
    to: 'JPG',
    category: 'image',
    title: 'PNG to JPG Converter — Fast, Smaller Files, No Upload | DropMorph',
    metaDescription: 'Convert PNG to JPG online free right in your browser. Shrink heavy PNG screenshots by up to 80% with custom quality control and instant ZIP download.',
    h1: 'PNG to JPG Converter',
    shortDesc: 'Shrink bulky PNG screenshots into lightweight JPGs.',
    introCopy: 'Convert large PNG images into fast-loading JPG files with customizable compression quality. Transparent areas are cleanly filled with crisp white.',
    seoBody: buildSeoCopy('PNG to JPG converter', 'PNG', 'JPG', 'High-resolution PNG screenshots and photos often weigh several megabytes. Converting them to JPG routinely reduces file size by 60–85% while looking visually identical to the human eye.', 'the browser Canvas 2D encoder'),
    howToSteps: [
      'Select or drag your PNG files into the upload area.',
      'Set your preferred JPG Quality slider (85% is the sweet spot for sharp visuals and small size).',
      'Press "Convert Now" to render your JPGs locally in milliseconds.',
      'Save your newly compressed JPG files individually or in a ZIP bundle.'
    ],
    faqs: buildStandardFaqs('PNG', 'JPG', 'png-to-jpg', 'client', 100),
    relatedSlugs: ['jpg-to-png', 'compress-image', 'png-to-webp', 'jpg-to-pdf'],
    engine: 'client',
    wasmEngine: 'Canvas API (Native)',
    maxFileSizeMB: 100,
    acceptMime: 'image/png,.png',
    outputMime: 'image/jpeg',
    outputExt: 'jpg',
    operation: 'image-convert',
    hasQuality: true,
    popular: true
  },
  {
    slug: 'webp-to-jpg',
    from: 'WEBP',
    to: 'JPG',
    category: 'image',
    title: 'WEBP to JPG Converter — Instant Local Conversion | DropMorph',
    metaDescription: 'Convert WebP images saved from the web into universally compatible JPG files. 100% browser-based, private, fast, and supports batch ZIP downloads.',
    h1: 'WEBP to JPG Converter',
    shortDesc: 'Turn web-saved WEBP images into universal JPGs.',
    introCopy: 'Downloaded a .webp image that refuses to open in your editor or upload portal? Convert WEBP to universal JPG locally in under a second.',
    seoBody: buildSeoCopy('WEBP to JPG converter', 'WEBP', 'JPG', 'While WebP powers modern web performance, many legacy desktop tools, print shops, and government upload forms still strictly require .jpg files.', 'native browser WebP decoding + Canvas JPEG encoding'),
    howToSteps: [
      'Drop your .webp files onto the converter dropzone.',
      'Pick your target JPG quality (default 90% preserves crisp detail).',
      'Click "Convert Now" to decode and re-encode locally.',
      'Download your compatible JPG images immediately.'
    ],
    faqs: buildStandardFaqs('WEBP', 'JPG', 'webp-to-jpg', 'client', 100),
    relatedSlugs: ['webp-to-png', 'jpg-to-webp', 'heic-to-jpg', 'compress-image'],
    engine: 'client',
    wasmEngine: 'Canvas API (Native)',
    maxFileSizeMB: 100,
    acceptMime: 'image/webp,.webp',
    outputMime: 'image/jpeg',
    outputExt: 'jpg',
    operation: 'image-convert',
    hasQuality: true,
    popular: true
  },
  {
    slug: 'jpg-to-webp',
    from: 'JPG',
    to: 'WEBP',
    category: 'image',
    title: 'JPG to WEBP Converter — Boost Page Speed & Core Web Vitals | DropMorph',
    metaDescription: 'Convert JPG to WebP in your browser to slash image sizes by 30%+ for faster websites and better SEO Core Web Vitals. Free batch conversion.',
    h1: 'JPG to WEBP Converter',
    shortDesc: 'Optimize JPG photos into next-gen WebP for fast sites.',
    introCopy: 'Transform heavy JPG photos into modern WebP images that load up to 34% smaller—perfect for WordPress, Shopify, Next.js, and SEO Core Web Vitals.',
    seoBody: buildSeoCopy('JPG to WEBP converter', 'JPG', 'WEBP', 'Google PageSpeed Insights explicitly recommends serving next-gen formats like WebP to improve Largest Contentful Paint (LCP). Batch convert entire product galleries locally with zero server wait.', 'native WebP Canvas encoding'),
    howToSteps: [
      'Upload one or dozens of JPG photos at once.',
      'Dial in your desired WebP quality (80% delivers huge savings with crisp clarity).',
      'Click "Convert Now" and inspect exact kilobytes saved.',
      'Download all optimized WebP files in a single ZIP.'
    ],
    faqs: buildStandardFaqs('JPG', 'WEBP', 'jpg-to-webp', 'client', 100),
    relatedSlugs: ['png-to-webp', 'webp-to-jpg', 'jpg-to-avif', 'compress-image'],
    engine: 'client',
    wasmEngine: 'Canvas WebP Codec',
    maxFileSizeMB: 100,
    acceptMime: 'image/jpeg,.jpg,.jpeg',
    outputMime: 'image/webp',
    outputExt: 'webp',
    operation: 'image-convert',
    hasQuality: true,
    popular: true
  },
  {
    slug: 'png-to-webp',
    from: 'PNG',
    to: 'WEBP',
    category: 'image',
    title: 'PNG to WEBP Converter — Keep Transparency, Slash Size | DropMorph',
    metaDescription: 'Convert PNG to WebP while preserving alpha transparency. Shrink transparent logos and UI assets by up to 70% right in your browser.',
    h1: 'PNG to WEBP Converter',
    shortDesc: 'Convert transparent PNGs to tiny WebP web graphics.',
    introCopy: 'Keep crisp alpha transparency while slashing PNG file weights by up to 70%. Runs 100% locally in your browser.',
    seoBody: buildSeoCopy('PNG to WEBP converter', 'PNG', 'WEBP', 'Unlike JPG, WebP natively supports full alpha channel transparency—making it the gold standard replacement for heavy transparent PNG icons, hero illustrations, and product cutouts.', 'native alpha-preserving WebP encoding'),
    howToSteps: [
      'Drop transparent or standard PNG files into DropMorph.',
      'Choose your WebP quality target.',
      'Convert locally with alpha transparency intact.',
      'Download your lightweight WebP files or ZIP.'
    ],
    faqs: buildStandardFaqs('PNG', 'WEBP', 'png-to-webp', 'client', 100),
    relatedSlugs: ['webp-to-png', 'jpg-to-webp', 'svg-to-png', 'compress-image'],
    engine: 'client',
    wasmEngine: 'Canvas WebP Codec',
    maxFileSizeMB: 100,
    acceptMime: 'image/png,.png',
    outputMime: 'image/webp',
    outputExt: 'webp',
    operation: 'image-convert',
    hasQuality: true,
    popular: false
  },
  {
    slug: 'webp-to-png',
    from: 'WEBP',
    to: 'PNG',
    category: 'image',
    title: 'WEBP to PNG Converter — Preserve Transparency Losslessly | DropMorph',
    metaDescription: 'Convert WebP to transparent PNG instantly in your browser. Zero upload, lossless output, and full support for stickers, logos, and graphics.',
    h1: 'WEBP to PNG Converter',
    shortDesc: 'Convert WEBP graphics into lossless transparent PNGs.',
    introCopy: 'Convert WebP images back into lossless PNG format while preserving every transparent pixel—ideal for PowerPoint, Photoshop, and print workflows.',
    seoBody: buildSeoCopy('WEBP to PNG converter', 'WEBP', 'PNG', 'When you grab a transparent logo or graphic in WebP format, converting to PNG guarantees universal compatibility with video editors, Office suites, and design tools without losing transparency.', 'native Canvas RGBA decoding'),
    howToSteps: [
      'Drag your WebP images into the dropzone.',
      'Click "Convert Now" for lossless RGBA rendering.',
      'Inspect the transparent preview.',
      'Download individual PNGs or a ZIP archive.'
    ],
    faqs: buildStandardFaqs('WEBP', 'PNG', 'webp-to-png', 'client', 100),
    relatedSlugs: ['webp-to-jpg', 'png-to-webp', 'jpg-to-png', 'remove-background'],
    engine: 'client',
    wasmEngine: 'Canvas API (Native)',
    maxFileSizeMB: 100,
    acceptMime: 'image/webp,.webp',
    outputMime: 'image/png',
    outputExt: 'png',
    operation: 'image-convert',
    popular: false
  },
  {
    slug: 'avif-to-jpg',
    from: 'AVIF',
    to: 'JPG',
    category: 'image',
    title: 'AVIF to JPG Converter — Fix Unopenable AVIF Images | DropMorph',
    metaDescription: 'Convert modern AVIF photos to universally supported JPG files locally in your browser. Fast, private, batch-ready, and free.',
    h1: 'AVIF to JPG Converter',
    shortDesc: 'Convert next-gen AVIF images to classic JPGs.',
    introCopy: 'Can’t open an .avif photo in your desktop app or social media uploader? Convert AVIF to standard JPG instantaneously without uploading a byte.',
    seoBody: buildSeoCopy('AVIF to JPG converter', 'AVIF', 'JPG', 'AVIF achieves remarkable compression using AV1 keyframes, but older operating systems, CMS platforms, and print services still require JPG. DropMorph bridges that gap locally.', 'browser AVIF decode + Canvas JPEG export'),
    howToSteps: [
      'Drop one or more .avif images into the box.',
      'Select your desired JPG quality level.',
      'Click "Convert Now" to decode locally.',
      'Download your ready-to-share JPGs.'
    ],
    faqs: buildStandardFaqs('AVIF', 'JPG', 'avif-to-jpg', 'client', 100),
    relatedSlugs: ['jpg-to-avif', 'webp-to-jpg', 'heic-to-jpg', 'png-to-jpg'],
    engine: 'client',
    wasmEngine: 'Browser AVIF / Squoosh Codec',
    maxFileSizeMB: 100,
    acceptMime: 'image/avif,.avif',
    outputMime: 'image/jpeg',
    outputExt: 'jpg',
    operation: 'image-convert',
    hasQuality: true,
    popular: false
  },
  {
    slug: 'jpg-to-avif',
    from: 'JPG',
    to: 'AVIF',
    category: 'image',
    title: 'JPG to AVIF Converter — Ultra-Small Next-Gen Web Images | DropMorph',
    metaDescription: 'Convert JPG to AVIF for up to 50% smaller files than JPEG. Built for developers and SEO pros chasing 100/100 Core Web Vitals.',
    h1: 'JPG to AVIF Converter',
    shortDesc: 'Compress JPGs into ultra-compact AVIF images.',
    introCopy: 'Encode JPG photos into AVIF—the smallest modern web image format, routinely cutting file weight in half compared to standard JPEG.',
    seoBody: buildSeoCopy('JPG to AVIF converter', 'JPG', 'AVIF', 'Backed by the Alliance for Open Media, AVIF delivers sharper gradients and up to 50% smaller files than JPG—giving content-heavy blogs and e-commerce stores massive LCP gains.', 'Canvas AVIF / Squoosh WASM fallback'),
    howToSteps: [
      'Drop JPG photos you want to super-compress for the web.',
      'Choose a quality value (70–80% matches 90% JPG clarity).',
      'Click "Convert Now" to encode locally.',
      'Download your ultra-compact AVIF files.'
    ],
    faqs: buildStandardFaqs('JPG', 'AVIF', 'jpg-to-avif', 'client', 100),
    relatedSlugs: ['avif-to-jpg', 'jpg-to-webp', 'compress-image', 'resize-image'],
    engine: 'client',
    wasmEngine: 'Canvas AVIF / Squoosh WASM',
    maxFileSizeMB: 100,
    acceptMime: 'image/jpeg,.jpg,.jpeg',
    outputMime: 'image/avif',
    outputExt: 'avif',
    operation: 'image-convert',
    hasQuality: true,
    popular: false
  },
  {
    slug: 'heic-to-jpg',
    from: 'HEIC',
    to: 'JPG',
    category: 'image',
    title: 'HEIC to JPG Converter — Convert iPhone Photos Privately | DropMorph',
    metaDescription: 'Convert Apple iPhone HEIC/HEIF photos to JPG directly in your browser. Your personal photos never leave your device. Fast batch conversion.',
    h1: 'HEIC to JPG Converter',
    shortDesc: 'Convert Apple iPhone HEIC photos to universal JPG.',
    introCopy: 'Turn iPhone and iPad .heic photos into universally readable JPG files right inside your browser—your personal camera roll never touches a remote server.',
    seoBody: buildSeoCopy('HEIC to JPG converter', 'HEIC', 'JPG', 'Apple saves iOS photos in HEIC (High Efficiency Image Container) by default, which often breaks when sharing to Windows PCs, job applications, or online portals. Converting locally protects family and ID photos completely.', 'heic2any WebAssembly decoder'),
    howToSteps: [
      'Select your .heic or .heif iPhone photos (supports batch selection).',
      'Adjust JPG quality if you want smaller email attachments.',
      'Click "Convert Now" to decode HEIC frames locally.',
      'Save individual JPGs or download the full album as a ZIP.'
    ],
    faqs: buildStandardFaqs('HEIC', 'JPG', 'heic-to-jpg', 'client', 100),
    relatedSlugs: ['jpg-to-png', 'webp-to-jpg', 'compress-image', 'jpg-to-pdf'],
    engine: 'client',
    wasmEngine: 'heic2any (WASM)',
    maxFileSizeMB: 100,
    acceptMime: '.heic,.heif,image/heic,image/heif,image/*',
    outputMime: 'image/jpeg',
    outputExt: 'jpg',
    operation: 'image-convert',
    hasQuality: true,
    popular: true
  },
  {
    slug: 'svg-to-png',
    from: 'SVG',
    to: 'PNG',
    category: 'image',
    title: 'SVG to PNG Converter — Crisp Retina Vector Rasterizer | DropMorph',
    metaDescription: 'Convert scalable SVG logos and icons into sharp high-resolution PNG files with transparency. Instant client-side rendering at 1x, 2x, or custom sizes.',
    h1: 'SVG to PNG Converter',
    shortDesc: 'Rasterize vector SVG logos into crisp transparent PNGs.',
    introCopy: 'Render SVG vector illustrations and brand logos into sharp, transparent PNG images at any resolution—perfect for social media avatars, slides, and favicons.',
    seoBody: buildSeoCopy('SVG to PNG converter', 'SVG', 'PNG', 'Scalable Vector Graphics look razor-sharp in code, but social platforms, email signatures, and slide decks require raster PNGs. DropMorph renders SVGs onto a crisp high-DPI canvas with full alpha transparency.', 'native browser SVG DOM + Canvas rasterizer'),
    howToSteps: [
      'Drop one or more .svg vector files into DropMorph.',
      'Optionally set custom output pixel dimensions.',
      'Click "Convert Now" to rasterize with full transparency.',
      'Download your razor-sharp PNG graphics.'
    ],
    faqs: buildStandardFaqs('SVG', 'PNG', 'svg-to-png', 'client', 50),
    relatedSlugs: ['png-to-webp', 'resize-image', 'png-to-jpg', 'compress-image'],
    engine: 'client',
    wasmEngine: 'SVG DOM + Canvas API',
    maxFileSizeMB: 50,
    acceptMime: 'image/svg+xml,.svg',
    outputMime: 'image/png',
    outputExt: 'png',
    operation: 'image-convert',
    popular: false
  },
  {
    slug: 'compress-image',
    from: 'IMAGE',
    to: 'COMPRESSED',
    category: 'image',
    title: 'Image Compressor — Reduce JPG, PNG & WebP File Size Free | DropMorph',
    metaDescription: 'Compress images by up to 80% without visible quality loss. Runs 100% in your browser with instant before/after file size comparison.',
    h1: 'Compress Image Online',
    shortDesc: 'Shrink JPG, PNG & WebP file sizes up to 80% locally.',
    introCopy: 'Drastically reduce image file sizes for faster websites, email attachments, and forms—with real-time byte savings and zero uploads.',
    seoBody: buildSeoCopy('Image Compressor', 'large photos', 'web-optimized images', 'Oversized images are the #1 cause of slow mobile pages and rejected form uploads. Our smart quality slider lets you dial in exact compression targets while keeping faces, products, and text crisp.', 'client-side Canvas & Squoosh codecs'),
    howToSteps: [
      'Drop JPG, PNG, or WebP images into the compressor.',
      'Slide the Compression Quality control (70%–80% gives massive reduction).',
      'Click "Convert Now" to compress every image in parallel.',
      'Review exact percentage saved and download individually or as a ZIP.'
    ],
    faqs: buildStandardFaqs('Images', 'Compressed Images', 'compress-image', 'client', 100),
    relatedSlugs: ['resize-image', 'jpg-to-webp', 'png-to-jpg', 'compress-pdf'],
    engine: 'client',
    wasmEngine: 'Canvas / Squoosh Codecs',
    maxFileSizeMB: 100,
    acceptMime: 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp',
    outputMime: 'image/jpeg',
    outputExt: 'jpg',
    operation: 'image-compress',
    hasQuality: true,
    popular: true
  },
  {
    slug: 'resize-image',
    from: 'IMAGE',
    to: 'RESIZED',
    category: 'image',
    title: 'Resize Image Online — Exact Pixels & Aspect Ratio Lock | DropMorph',
    metaDescription: 'Resize JPG, PNG, and WebP photos to exact pixel width and height in your browser. Aspect-ratio lock, batch support, and zero quality artifacts.',
    h1: 'Resize Image Online',
    shortDesc: 'Scale images to exact pixel widths or social sizes.',
    introCopy: 'Resize photos for Instagram, YouTube thumbnails, Shopify listings, or passport portals with exact pixel control and automatic aspect-ratio locking.',
    seoBody: buildSeoCopy('Image Resizer', 'full-resolution photos', 'exact-dimension images', 'Uploading 4000px camera photos to a 1200px blog container wastes bandwidth and slows down every visitor. Resizing to exact display dimensions cuts payload instantly.', 'high-quality bicubic Canvas resampling'),
    howToSteps: [
      'Upload one or multiple images.',
      'Enter your target Width or Height in pixels (keep Lock Aspect Ratio enabled to avoid stretching).',
      'Click "Convert Now" to resample cleanly in browser memory.',
      'Download your resized images.'
    ],
    faqs: buildStandardFaqs('Images', 'Resized Images', 'resize-image', 'client', 100),
    relatedSlugs: ['crop-image', 'compress-image', 'jpg-to-webp', 'svg-to-png'],
    engine: 'client',
    wasmEngine: 'Canvas High-Quality Resampler',
    maxFileSizeMB: 100,
    acceptMime: 'image/*',
    outputMime: 'image/png',
    outputExt: 'png',
    operation: 'image-resize',
    hasResize: true,
    popular: true
  },
  {
    slug: 'crop-image',
    from: 'IMAGE',
    to: 'CROPPED',
    category: 'image',
    title: 'Crop Image Online — 1:1, 16:9, 4:5 Presets, Free & Private | DropMorph',
    metaDescription: 'Crop JPG, PNG, and WebP images to perfect 1:1 square, 16:9 widescreen, or 4:5 portrait ratios right in your browser with zero uploads.',
    h1: 'Crop Image Online',
    shortDesc: 'Trim images to 1:1, 16:9, 4:5, or custom frames.',
    introCopy: 'Frame your photos cleanly for profile avatars, blog headers, and social feeds using instant aspect-ratio presets—all processed privately on your device.',
    seoBody: buildSeoCopy('Image Cropper', 'raw images', 'framed crops', 'Consistent aspect ratios make storefronts, newsletters, and social carousels look professionally designed. Choose 1:1 square, 16:9 widescreen, 4:3 classic, or 4:5 portrait and crop batches in one click.', 'client-side Canvas geometry cropping'),
    howToSteps: [
      'Drop your image files into DropMorph.',
      'Pick a target aspect ratio preset (1:1, 16:9, 4:5, or 4:3).',
      'Click "Convert Now" to center-crop cleanly.',
      'Preview and download your cropped results.'
    ],
    faqs: buildStandardFaqs('Images', 'Cropped Images', 'crop-image', 'client', 100),
    relatedSlugs: ['resize-image', 'remove-background', 'compress-image', 'jpg-to-png'],
    engine: 'client',
    wasmEngine: 'Canvas Crop Engine',
    maxFileSizeMB: 100,
    acceptMime: 'image/*',
    outputMime: 'image/png',
    outputExt: 'png',
    operation: 'image-crop',
    hasCrop: true,
    popular: false
  },
  {
    slug: 'remove-background',
    from: 'IMAGE',
    to: 'PNG',
    category: 'image',
    title: 'Remove Background from Image Free — Transparent PNG | DropMorph',
    metaDescription: 'Remove solid or light image backgrounds right in your browser to create transparent PNG cutouts. No signup, no watermark, 100% private.',
    h1: 'Remove Image Background',
    shortDesc: 'Create transparent PNG cutouts right in your browser.',
    introCopy: 'Strip away backgrounds from logos, signatures, and product photos to produce clean transparent PNGs—computed 100% locally on your device.',
    seoBody: buildSeoCopy('Background Remover', 'standard images', 'transparent PNG cutouts', 'Creating transparent signatures, e-commerce product shots, and stickers usually requires paid subscriptions. DropMorph samples edge background colors and applies adjustable alpha feathering directly inside your browser.', 'Client-side Pixel Alpha & Edge Flood-Fill Engine'),
    howToSteps: [
      'Upload a logo, signature, or product photo with a distinct background.',
      'Adjust the Edge Tolerance slider to fine-tune background detection.',
      'Click "Convert Now" to generate a transparent PNG cutout.',
      'Preview over the transparency checkerboard and download.'
    ],
    faqs: buildStandardFaqs('Images', 'Transparent PNGs', 'remove-background', 'client', 50),
    relatedSlugs: ['png-to-webp', 'crop-image', 'jpg-to-png', 'resize-image'],
    engine: 'client',
    wasmEngine: 'Client Edge-Alpha Segmentation',
    maxFileSizeMB: 50,
    acceptMime: 'image/*',
    outputMime: 'image/png',
    outputExt: 'png',
    operation: 'image-remove-bg',
    hasTolerance: true,
    popular: true
  },

  // -------------------- PDF & DOCUMENT CONVERTERS (10) --------------------
  {
    slug: 'jpg-to-pdf',
    from: 'JPG',
    to: 'PDF',
    category: 'pdf',
    title: 'JPG to PDF Converter — Combine Photos into One PDF Free | DropMorph',
    metaDescription: 'Convert one or multiple JPG/PNG images into a clean, print-ready PDF document in your browser. Zero upload, instant merge, no watermark.',
    h1: 'JPG to PDF Converter',
    shortDesc: 'Turn one or multiple photos into a clean PDF file.',
    introCopy: 'Combine scanned receipts, ID photos, or slides into a single crisp PDF document right in your browser—never uploaded to any server.',
    seoBody: buildSeoCopy('JPG to PDF converter', 'JPG images', 'PDF documents', 'Government portals, expense trackers, and academic submissions routinely require a single PDF rather than loose image attachments. DropMorph embeds your JPEG streams directly into a standards-compliant PDF 1.4 container locally.', 'pure client-side PDF stream builder / pdf-lib'),
    howToSteps: [
      'Drop one or multiple JPG or PNG images into the upload box.',
      'Review the file order in your queue.',
      'Click "Convert Now" to assemble your multi-page PDF locally.',
      'Download your watermark-free PDF immediately.'
    ],
    faqs: buildStandardFaqs('JPG', 'PDF', 'jpg-to-pdf', 'client', 100),
    relatedSlugs: ['pdf-to-jpg', 'merge-pdf', 'compress-pdf', 'heic-to-jpg'],
    engine: 'client',
    wasmEngine: 'Pure JS PDF / pdf-lib',
    maxFileSizeMB: 100,
    acceptMime: 'image/jpeg,image/png,.jpg,.jpeg,.png',
    outputMime: 'application/pdf',
    outputExt: 'pdf',
    operation: 'jpg-to-pdf',
    popular: true
  },
  {
    slug: 'pdf-to-jpg',
    from: 'PDF',
    to: 'JPG',
    category: 'pdf',
    title: 'PDF to JPG Converter — Extract PDF Pages as Images | DropMorph',
    metaDescription: 'Convert PDF pages into crisp high-resolution JPG images inside your browser. Private client-side rendering with batch ZIP download.',
    h1: 'PDF to JPG Converter',
    shortDesc: 'Render PDF document pages into shareable JPG images.',
    introCopy: 'Turn PDF pages, flyers, and invoices into crisp JPG images ready for messaging apps, presentations, or social media—processed privately on your device.',
    seoBody: buildSeoCopy('PDF to JPG converter', 'PDF documents', 'JPG images', 'When you need to embed a single chart, certificate, or brochure page into a slide deck or social post, converting PDF pages into high-DPI JPGs is the fastest workflow.', 'pdf.js Canvas renderer'),
    howToSteps: [
      'Drop your PDF document into DropMorph.',
      'Set your desired JPG image quality.',
      'Click "Convert Now" to rasterize pages locally.',
      'Download individual JPGs or all pages bundled in a ZIP.'
    ],
    faqs: buildStandardFaqs('PDF', 'JPG', 'pdf-to-jpg', 'client', 100),
    relatedSlugs: ['jpg-to-pdf', 'split-pdf', 'pdf-to-word', 'compress-pdf'],
    engine: 'client',
    wasmEngine: 'pdf.js + Canvas',
    maxFileSizeMB: 100,
    acceptMime: 'application/pdf,.pdf',
    outputMime: 'image/jpeg',
    outputExt: 'jpg',
    operation: 'pdf-to-jpg',
    hasQuality: true,
    popular: true
  },
  {
    slug: 'pdf-to-word',
    from: 'PDF',
    to: 'DOCX',
    category: 'pdf',
    title: 'PDF to Word Converter — Free Editable DOCX Online | DropMorph',
    metaDescription: 'Convert PDF to editable Word (DOCX) documents fast with zero signup. Extracts clean paragraphs and formatting while respecting your privacy.',
    h1: 'PDF to Word Converter',
    shortDesc: 'Convert locked PDFs into editable Word documents.',
    introCopy: 'Extract readable, editable Word (.docx/.doc) text and layout from PDF contracts, resumes, and reports in seconds—no registration required.',
    seoBody: buildSeoCopy('PDF to Word converter', 'PDF files', 'editable Word documents', 'PDFs are designed for fixed visual presentation, making edits painful. Converting back to Word lets you update resumes, redline agreements, and reuse report paragraphs effortlessly.', 'client-side pdf.js text extraction + DOCX builder'),
    howToSteps: [
      'Select or drop your PDF file above.',
      'Click "Convert Now" to extract text structure and paragraphs.',
      'Wait a moment while the editable Word document is assembled.',
      'Download your editable document immediately.'
    ],
    faqs: buildStandardFaqs('PDF', 'Word (DOCX)', 'pdf-to-word', 'client', 50),
    relatedSlugs: ['word-to-pdf', 'pdf-ocr', 'merge-pdf', 'compress-pdf'],
    engine: 'client',
    wasmEngine: 'pdf.js + Document Builder',
    maxFileSizeMB: 50,
    acceptMime: 'application/pdf,.pdf',
    outputMime: 'application/msword',
    outputExt: 'doc',
    operation: 'pdf-to-word',
    popular: true
  },
  {
    slug: 'word-to-pdf',
    from: 'DOCX',
    to: 'PDF',
    category: 'pdf',
    title: 'Word to PDF Converter — Free, Private DOCX to PDF | DropMorph',
    metaDescription: 'Convert Word DOCX and text files to PDF free in your browser. Headings, paragraphs and lists are kept, and your document is never uploaded.',
    h1: 'Word to PDF Converter',
    shortDesc: 'Turn Word DOCX documents into fixed-layout PDFs.',
    introCopy: 'Convert Microsoft Word (.docx, .doc) resumes, proposals, and manuals into universal PDFs with faithful layout preservation. Files auto-delete after 30 minutes.',
    seoBody: buildSeoCopy('Word to PDF converter', 'Word DOCX', 'PDF', 'Sharing a raw .docx file risks broken fonts and shifting margins across macOS, Windows, and mobile viewers. Converting to PDF locks your typography and page breaks before sending to clients or recruiters.', 'mammoth.js preview + ephemeral LibreOffice serverless route'),
    howToSteps: [
      'Drop your .docx or .doc file into the upload zone.',
      'Complete the automatic invisible Turnstile bot check (zero CAPTCHAs for humans).',
      'Click "Convert Now" to generate a print-ready PDF.',
      'Download your PDF—temporary server copies are purged automatically within 30 minutes.'
    ],
    faqs: buildStandardFaqs('Word (DOCX)', 'PDF', 'word-to-pdf', 'client', 25),
    relatedSlugs: ['pdf-to-word', 'excel-to-pdf', 'ppt-to-pdf', 'compress-pdf'],
    engine: 'client',
    wasmEngine: 'Serverless Isolated Queue (30m Auto-Delete)',
    maxFileSizeMB: 25,
    acceptMime: '.doc,.docx,.txt,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain',
    outputMime: 'application/pdf',
    outputExt: 'pdf',
    operation: 'doc-to-pdf',
    popular: true
  },
  {
    slug: 'merge-pdf',
    from: 'PDF',
    to: 'MERGED PDF',
    category: 'pdf',
    title: 'Merge PDF Online Free — Combine PDFs Privately in Browser | DropMorph',
    metaDescription: 'Combine multiple PDF files into one organized document right in your browser using pdf-lib. No uploads, no watermarks, unlimited free merges.',
    h1: 'Merge PDF Files',
    shortDesc: 'Combine multiple PDFs into one tidy document locally.',
    introCopy: 'Stitch invoices, chapters, onboarding packets, or scanned pages into a single ordered PDF—processed 100% locally in your browser.',
    seoBody: buildSeoCopy('Merge PDF tool', 'separate PDFs', 'a single combined PDF', 'Sending five separate PDF attachments creates confusion for recipients. DropMorph merges documents in memory without ever transmitting confidential financial or legal paperwork online.', 'pdf-lib client-side page assembler'),
    howToSteps: [
      'Drag two or more PDF files into the DropMorph dropzone.',
      'Verify the document order in the file list.',
      'Click "Convert Now" to stitch all pages into one PDF locally.',
      'Download your combined PDF immediately.'
    ],
    faqs: buildStandardFaqs('multiple PDFs', 'one merged PDF', 'merge-pdf', 'client', 150),
    relatedSlugs: ['split-pdf', 'compress-pdf', 'jpg-to-pdf', 'pdf-to-word'],
    engine: 'client',
    wasmEngine: 'pdf-lib (Client-Side)',
    maxFileSizeMB: 150,
    acceptMime: 'application/pdf,.pdf',
    outputMime: 'application/pdf',
    outputExt: 'pdf',
    operation: 'pdf-merge',
    popular: true
  },
  {
    slug: 'split-pdf',
    from: 'PDF',
    to: 'SPLIT PDF',
    category: 'pdf',
    title: 'Split PDF Online — Extract Specific PDF Pages Privately | DropMorph',
    metaDescription: 'Split large PDF documents or extract specific page ranges locally in your browser. Zero upload, zero signup, instant download.',
    h1: 'Split PDF Pages',
    shortDesc: 'Extract specific pages or divide large PDFs locally.',
    introCopy: 'Pull out the exact signature page, chapter, or invoice you need from a bulky PDF—100% client-side with zero uploads.',
    seoBody: buildSeoCopy('Split PDF tool', 'multi-page PDFs', 'extracted PDF segments', 'Need just pages 1–3 of a 120-page contract? Specify your page range and DropMorph slices out a crisp standalone PDF directly in browser RAM.', 'pdf-lib client-side page extractor'),
    howToSteps: [
      'Upload the PDF you want to split.',
      'Enter your target page range (e.g., "1-3" or "all").',
      'Click "Convert Now" to extract those pages locally.',
      'Download your new streamlined PDF.'
    ],
    faqs: buildStandardFaqs('a PDF', 'split PDF pages', 'split-pdf', 'client', 150),
    relatedSlugs: ['merge-pdf', 'compress-pdf', 'pdf-to-jpg', 'pdf-to-word'],
    engine: 'client',
    wasmEngine: 'pdf-lib (Client-Side)',
    maxFileSizeMB: 150,
    acceptMime: 'application/pdf,.pdf',
    outputMime: 'application/pdf',
    outputExt: 'pdf',
    operation: 'pdf-split',
    hasPageRange: true,
    popular: false
  },
  {
    slug: 'compress-pdf',
    from: 'PDF',
    to: 'SMALL PDF',
    category: 'pdf',
    title: 'Compress PDF Online Free — Shrink PDF Size in Browser | DropMorph',
    metaDescription: 'Reduce PDF file size for email and upload limits without uploading sensitive documents. Fast, private client-side PDF optimizer.',
    h1: 'Compress PDF File',
    shortDesc: 'Shrink heavy PDFs to beat email & portal size limits.',
    introCopy: 'Make oversized PDFs lighter for Gmail, job portals, and government forms without sacrificing text clarity—right inside your browser.',
    seoBody: buildSeoCopy('PDF Compressor', 'bloated PDFs', 'lightweight PDFs', 'Many scanned PDFs exceed 10MB or 25MB email caps due to redundant metadata and uncompressed embedded streams. DropMorph optimizes object streams locally so private contracts stay private.', 'pdf-lib object stream compaction'),
    howToSteps: [
      'Drop your oversized PDF into DropMorph.',
      'Choose your target compression level (Balanced vs Maximum).',
      'Click "Convert Now" to optimize locally.',
      'Review the size reduction and download your slim PDF.'
    ],
    faqs: buildStandardFaqs('large PDFs', 'compressed PDFs', 'compress-pdf', 'client', 150),
    relatedSlugs: ['merge-pdf', 'split-pdf', 'compress-image', 'jpg-to-pdf'],
    engine: 'client',
    wasmEngine: 'pdf-lib Optimizer',
    maxFileSizeMB: 150,
    acceptMime: 'application/pdf,.pdf',
    outputMime: 'application/pdf',
    outputExt: 'pdf',
    operation: 'pdf-compress',
    hasQuality: true,
    popular: true
  },
  {
    slug: 'excel-to-pdf',
    from: 'XLSX',
    to: 'PDF',
    category: 'pdf',
    title: 'Excel to PDF Converter — Clean Spreadsheet PDFs | DropMorph',
    metaDescription: 'Convert Excel XLSX, XLS, CSV and ODS spreadsheets into clean PDF tables free in your browser. One section per sheet, nothing uploaded.',
    h1: 'Excel to PDF Converter',
    shortDesc: 'Turn XLSX & CSV spreadsheets into clean PDF reports.',
    introCopy: 'Convert Excel budgets, invoices, and CSV tables into clean read-only PDFs so formulas and column layouts stay locked when shared.',
    seoBody: buildSeoCopy('Excel to PDF converter', 'Excel spreadsheets', 'PDF reports', 'Sending raw spreadsheets exposes internal formulas and often breaks formatting on mobile screens. Converting XLSX to PDF creates a clean executive-ready snapshot.', 'isolated serverless spreadsheet renderer'),
    howToSteps: [
      'Upload your .xlsx, .xls, or .csv spreadsheet.',
      'Verify Turnstile protection automatically in the background.',
      'Click "Convert Now" to render fitted landscape/portrait PDF pages.',
      'Download your PDF—ephemeral files auto-purge within 30 minutes.'
    ],
    faqs: buildStandardFaqs('Excel (XLSX)', 'PDF', 'excel-to-pdf', 'client', 25),
    relatedSlugs: ['word-to-pdf', 'ppt-to-pdf', 'merge-pdf', 'compress-pdf'],
    engine: 'client',
    wasmEngine: 'Serverless Isolated Queue (30m Auto-Delete)',
    maxFileSizeMB: 25,
    acceptMime: '.xlsx,.xls,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv',
    outputMime: 'application/pdf',
    outputExt: 'pdf',
    operation: 'doc-to-pdf',
    popular: false
  },
  {
    slug: 'ppt-to-pdf',
    from: 'PPTX',
    to: 'PDF',
    category: 'pdf',
    title: 'PowerPoint to PDF Handout — Free PPTX Slide Text to PDF | DropMorph',
    metaDescription: 'Turn PowerPoint PPTX decks into a lightweight PDF handout with one slide of text per page. Free, private and processed in your browser.',
    h1: 'PPT to PDF Converter',
    shortDesc: 'Lock PowerPoint slides into crisp shareable PDF decks.',
    introCopy: 'Convert PowerPoint (.pptx, .ppt) pitch decks and lecture slides into lightweight PDF handouts that look identical on every screen.',
    seoBody: buildSeoCopy('PowerPoint to PDF converter', 'PowerPoint decks', 'PDF handouts', 'Investors and clients view pitch decks on phones where custom PowerPoint fonts rarely exist. Exporting to PDF guarantees pixel-accurate slide rendering.', 'isolated serverless presentation engine'),
    howToSteps: [
      'Drop your .pptx or .ppt presentation file.',
      'Click "Convert Now" to render each slide faithfully.',
      'Preview and download your finished PDF deck.'
    ],
    faqs: buildStandardFaqs('PowerPoint (PPTX)', 'PDF', 'ppt-to-pdf', 'client', 35),
    relatedSlugs: ['word-to-pdf', 'excel-to-pdf', 'compress-pdf', 'pdf-to-jpg'],
    engine: 'client',
    wasmEngine: 'Serverless Isolated Queue (30m Auto-Delete)',
    maxFileSizeMB: 35,
    acceptMime: '.ppt,.pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation',
    outputMime: 'application/pdf',
    outputExt: 'pdf',
    operation: 'doc-to-pdf',
    popular: false
  },
  {
    slug: 'pdf-ocr',
    from: 'SCANNED PDF',
    to: 'TEXT',
    category: 'pdf',
    title: 'PDF OCR Online — Extract Searchable Text Privately | DropMorph',
    metaDescription: 'Run Optical Character Recognition (OCR) on scanned PDFs and images locally in your browser via Tesseract.js. Extract copyable text with zero uploads.',
    h1: 'PDF & Image OCR',
    shortDesc: 'Extract searchable text from scans using Tesseract.js.',
    introCopy: 'Turn scanned PDFs, photographed receipts, and screenshots into copyable plain text directly inside your browser using lazy-loaded Tesseract.js OCR.',
    seoBody: buildSeoCopy('PDF OCR engine', 'scanned documents', 'searchable text', 'Traditional OCR services upload sensitive tax returns, passports, and contracts to remote GPU farms. DropMorph lazy-loads Tesseract.js WASM only when you drop a file—keeping every character on your device.', 'Tesseract.js WebAssembly OCR'),
    howToSteps: [
      'Drop a scanned PDF or image containing printed text.',
      'Click "Convert Now" to initialize client-side OCR recognition.',
      'Review the extracted text preview right on screen.',
      'Download the clean .txt file or copy straight to clipboard.'
    ],
    faqs: buildStandardFaqs('Scanned PDF', 'Text (OCR)', 'pdf-ocr', 'client', 50),
    relatedSlugs: ['pdf-to-word', 'pdf-to-jpg', 'jpg-to-pdf', 'compress-pdf'],
    engine: 'client',
    wasmEngine: 'Tesseract.js (Lazy WASM)',
    maxFileSizeMB: 50,
    acceptMime: 'application/pdf,image/*,.pdf,.png,.jpg,.jpeg',
    outputMime: 'text/plain',
    outputExt: 'txt',
    operation: 'pdf-ocr',
    popular: true
  },

  // -------------------- VIDEO & AUDIO CONVERTERS (5) --------------------
  {
    slug: 'mp4-to-mp3',
    from: 'MP4',
    to: 'MP3',
    category: 'audio',
    title: 'MP4 to MP3 Converter — Extract Audio in Browser Free | DropMorph',
    metaDescription: 'Extract clean MP3 audio tracks from MP4 videos locally using ffmpeg.wasm & Web Audio. Zero uploads, zero wait queues, instant download.',
    h1: 'MP4 to MP3 Converter',
    shortDesc: 'Extract crisp audio tracks from MP4 video files.',
    introCopy: 'Rip lectures, interviews, podcasts, and music clips from MP4 videos into lightweight audio files right inside your browser—no slow video uploads.',
    seoBody: buildSeoCopy('MP4 to MP3 extractor', 'MP4 videos', 'portable MP3 audio', 'Uploading a 300MB video just to grab a 5MB audio track wastes minutes of bandwidth. DropMorph demuxes audio streams directly in browser memory via ffmpeg.wasm and Web Audio APIs.', 'ffmpeg.wasm / Web Audio API'),
    howToSteps: [
      'Select or drag your MP4 video file into DropMorph.',
      'Choose your audio bitrate/quality preference.',
      'Click "Convert Now" to strip the audio track locally.',
      'Listen to the instant audio preview and download.'
    ],
    faqs: buildStandardFaqs('MP4', 'MP3', 'mp4-to-mp3', 'client', 200),
    relatedSlugs: ['wav-to-mp3', 'mov-to-mp4', 'compress-video', 'gif-to-mp4'],
    engine: 'client',
    wasmEngine: 'ffmpeg.wasm / Web Audio API',
    maxFileSizeMB: 200,
    acceptMime: 'video/mp4,audio/*,.mp4,.m4a',
    outputMime: 'audio/wav',
    outputExt: 'mp3',
    operation: 'audio-extract',
    hasQuality: true,
    popular: true
  },
  {
    slug: 'mov-to-mp4',
    from: 'MOV',
    to: 'MP4',
    category: 'video',
    title: 'MOV to MP4 Converter — Convert iPhone Videos Locally | DropMorph',
    metaDescription: 'Convert Apple QuickTime MOV videos to universal MP4 directly in your browser using ffmpeg.wasm. Fast, private, and no upload limits.',
    h1: 'MOV to MP4 Converter',
    shortDesc: 'Convert QuickTime MOV clips into universal MP4s.',
    introCopy: 'Convert iPhone and Mac QuickTime (.mov) recordings into web-friendly MP4 videos that play smoothly on Windows, Android, Discord, and Slack.',
    seoBody: buildSeoCopy('MOV to MP4 converter', 'QuickTime MOV', 'universal MP4', 'Apple devices shoot stunning video in .mov containers, but many web portals and Windows media players fail to play them cleanly. Client-side transmuxing via ffmpeg.wasm turns MOV into MP4 rapidly.', 'ffmpeg.wasm (Lazy-Loaded)'),
    howToSteps: [
      'Drop your .mov video clip into the dropzone.',
      'Adjust compression quality if you also want a smaller file.',
      'Click "Convert Now" to transmux locally in browser RAM.',
      'Preview and download your MP4 video.'
    ],
    faqs: buildStandardFaqs('MOV', 'MP4', 'mov-to-mp4', 'client', 250),
    relatedSlugs: ['compress-video', 'mp4-to-mp3', 'gif-to-mp4', 'heic-to-jpg'],
    engine: 'client',
    wasmEngine: 'ffmpeg.wasm (Lazy WASM)',
    maxFileSizeMB: 250,
    acceptMime: 'video/quicktime,video/mp4,.mov,.mp4',
    outputMime: 'video/mp4',
    outputExt: 'mp4',
    operation: 'video-convert',
    hasQuality: true,
    popular: true
  },
  {
    slug: 'wav-to-mp3',
    from: 'WAV',
    to: 'MP3',
    category: 'audio',
    title: 'WAV to MP3 Converter — Shrink Uncompressed Audio Free | DropMorph',
    metaDescription: 'Convert uncompressed WAV recordings into compact, high-quality MP3 files directly in your browser. Cut audio size by 90% privately.',
    h1: 'WAV to MP3 Converter',
    shortDesc: 'Compress studio WAV audio into compact MP3 files.',
    introCopy: 'Turn massive uncompressed WAV recordings into lightweight, shareable MP3 files—up to 90% smaller with rich clarity and zero server uploads.',
    seoBody: buildSeoCopy('WAV to MP3 converter', 'uncompressed WAV', 'compact MP3', 'A five-minute stereo WAV recording weighs over 50MB. Encoding to MP3 cuts that down to ~5MB—ideal for voiceovers, demos, podcasts, and messaging apps.', 'Web Audio API + lamejs / ffmpeg.wasm'),
    howToSteps: [
      'Drop one or more .wav audio files into DropMorph.',
      'Pick your audio quality level.',
      'Click "Convert Now" to encode locally in seconds.',
      'Play back the preview and download your audio.'
    ],
    faqs: buildStandardFaqs('WAV', 'MP3', 'wav-to-mp3', 'client', 200),
    relatedSlugs: ['mp4-to-mp3', 'compress-video', 'mov-to-mp4', 'compress-image'],
    engine: 'client',
    wasmEngine: 'Web Audio / ffmpeg.wasm',
    maxFileSizeMB: 200,
    acceptMime: 'audio/wav,audio/x-wav,.wav,audio/*',
    outputMime: 'audio/mpeg',
    outputExt: 'mp3',
    operation: 'audio-extract',
    hasQuality: true,
    popular: false
  },
  {
    slug: 'gif-to-mp4',
    from: 'GIF',
    to: 'MP4',
    category: 'video',
    title: 'GIF to MP4 Converter — 90% Smaller Animated Loops | DropMorph',
    metaDescription: 'Convert heavy animated GIFs into smooth, lightweight MP4 videos in your browser. Save up to 90% bandwidth for websites and social media.',
    h1: 'GIF to MP4 Converter',
    shortDesc: 'Turn bulky animated GIFs into tiny smooth MP4 videos.',
    introCopy: 'Convert bloated animated GIFs into crisp MP4 video loops that are up to 90% smaller—great for Twitter/X, docs, and lightning-fast web pages.',
    seoBody: buildSeoCopy('GIF to MP4 converter', 'animated GIFs', 'lightweight MP4 loops', 'Legacy 1987 GIF files are limited to 256 colors and balloon into multi-megabyte payloads. Replacing GIFs with muted looping MP4 videos dramatically improves page load time.', 'ffmpeg.wasm client encoder'),
    howToSteps: [
      'Drop your animated .gif file into DropMorph.',
      'Click "Convert Now" to encode an H.264-compatible MP4 loop.',
      'Check the massive file size reduction.',
      'Download your sleek MP4 video.'
    ],
    faqs: buildStandardFaqs('GIF', 'MP4', 'gif-to-mp4', 'client', 100),
    relatedSlugs: ['mov-to-mp4', 'compress-video', 'compress-image', 'jpg-to-webp'],
    engine: 'client',
    wasmEngine: 'ffmpeg.wasm (Lazy WASM)',
    maxFileSizeMB: 100,
    acceptMime: 'image/gif,.gif',
    outputMime: 'video/mp4',
    outputExt: 'mp4',
    operation: 'video-convert',
    hasQuality: true,
    popular: false
  },
  {
    slug: 'compress-video',
    from: 'VIDEO',
    to: 'SMALL MP4',
    category: 'video',
    title: 'Video Compressor — Shrink MP4 & MOV for Discord & Email | DropMorph',
    metaDescription: 'Compress MP4 and MOV videos to fit Discord 10MB, WhatsApp, and email limits directly in your browser. Private, free, no watermark.',
    h1: 'Compress Video Online',
    shortDesc: 'Shrink MP4/MOV clips for Discord, Slack, and email.',
    introCopy: 'Reduce video file sizes cleanly to fit under Discord, WhatsApp, or email attachment limits—with lazy-loaded browser processing and zero watermarks.',
    seoBody: buildSeoCopy('Video Compressor', 'large videos', 'compact MP4 clips', 'Hit by a "File too large" error on Discord, Slack, or Gmail? Lowering bitrate intelligently trims megabytes while keeping motion crisp and audio clean.', 'ffmpeg.wasm / ephemeral overflow queue'),
    howToSteps: [
      'Drop your MP4 or MOV video file.',
      'Adjust the target compression slider.',
      'Click "Convert Now" to transcode locally.',
      'Download your lighter, share-ready video.'
    ],
    faqs: buildStandardFaqs('Videos', 'Compressed MP4s', 'compress-video', 'client', 250),
    relatedSlugs: ['mov-to-mp4', 'mp4-to-mp3', 'gif-to-mp4', 'compress-image'],
    engine: 'client',
    wasmEngine: 'ffmpeg.wasm (Lazy WASM)',
    maxFileSizeMB: 250,
    acceptMime: 'video/*,.mp4,.mov,.webm',
    outputMime: 'video/mp4',
    outputExt: 'mp4',
    operation: 'video-convert',
    hasQuality: true,
    popular: true
  }
];

/**
 * Per-tool corrections layered on top of the raw registry so the copy matches
 * exactly what the in-browser engines do (no server processing exists).
 */
const OVERRIDES: Record<string, Partial<Converter>> = {
  'jpg-to-png': { wasmEngine: 'Canvas API' },
  'png-to-jpg': { wasmEngine: 'Canvas API' },
  'webp-to-jpg': { wasmEngine: 'Canvas API' },
  'jpg-to-webp': { wasmEngine: 'Canvas WebP encoder' },
  'png-to-webp': { wasmEngine: 'Canvas WebP encoder' },
  'webp-to-png': { wasmEngine: 'Canvas API' },
  'avif-to-jpg': { wasmEngine: 'Browser AVIF decoder' },
  'jpg-to-avif': {
    wasmEngine: 'Browser AVIF encoder',
    note: 'AVIF encoding needs a browser that supports it (recent Chrome/Edge on desktop). If yours does not, DropMorph saves a WebP instead and tells you.'
  },
  'heic-to-jpg': { wasmEngine: 'heic2any (libheif)' },
  'svg-to-png': { wasmEngine: 'SVG + Canvas (2× resolution)' },
  'compress-image': { wasmEngine: 'Canvas re-encoding' },
  'resize-image': { wasmEngine: 'Canvas high-quality resampling' },
  'crop-image': { wasmEngine: 'Canvas centre crop' },
  'remove-background': {
    wasmEngine: 'Edge colour keying',
    note: 'Works best on logos, signatures and product shots on a plain, even background. Busy photo backgrounds need a dedicated AI tool.'
  },
  'jpg-to-pdf': { wasmEngine: 'pdf-lib' },
  'pdf-to-jpg': { wasmEngine: 'pdf.js renderer', note: 'Every page becomes its own JPG. Multi-page PDFs download as a ZIP.' },
  'pdf-to-word': {
    to: 'DOCX',
    wasmEngine: 'pdf.js + docx',
    outputMime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    outputExt: 'docx',
    introCopy: 'Pull the text out of PDF contracts, resumes and reports into an editable Word (.docx) file in seconds, with no registration and no upload.',
    note: 'Text and paragraphs are extracted page by page. Images, columns and exact fonts are not recreated. Scanned PDFs need the OCR tool first.'
  },
  'word-to-pdf': {
    wasmEngine: 'Mammoth + pdf-lib',
    maxFileSizeMB: 50,
    acceptMime: '.docx,.txt,.md,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain',
    introCopy: 'Turn Word (.docx) and plain-text files into clean, shareable PDFs right in your browser. Headings, paragraphs and lists are kept, and nothing is uploaded.',
    howToSteps: [
      'Drop one or more .docx or .txt files into the box above.',
      'Click "Convert" to lay the document out as PDF pages in your browser.',
      'Check the size and page count shown for each file.',
      'Download each PDF, or all of them together as a ZIP.'
    ],
    note: 'Headings, paragraphs and lists are kept. Images, tables and custom fonts are simplified. Older .doc files must be saved as .docx first.'
  },
  'merge-pdf': { wasmEngine: 'pdf-lib', note: 'Files are merged in the order shown in the list. Remove and re-add a file to move it to the end.' },
  'split-pdf': { wasmEngine: 'pdf-lib' },
  'compress-pdf': {
    wasmEngine: 'pdf.js + pdf-lib (page re-compression)',
    introCopy: 'Shrink scanned and image-heavy PDFs for email, job portals and government forms, right inside your browser with no upload.',
    note: 'Pages are re-rendered as compressed images, which works best for scans and photos. Text in the result is no longer selectable. If compression would make the file bigger, you get your original back.'
  },
  'excel-to-pdf': {
    wasmEngine: 'SheetJS + pdf-lib',
    maxFileSizeMB: 25,
    acceptMime: '.xlsx,.xls,.csv,.ods,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv',
    introCopy: 'Turn Excel, CSV and OpenDocument spreadsheets into clean, read-only PDF tables, one section per sheet, without uploading your numbers anywhere.',
    howToSteps: [
      'Drop your .xlsx, .xls, .csv or .ods files into the box above.',
      'Click "Convert" to lay every sheet out as a table in your browser.',
      'Wide sheets automatically switch to landscape pages.',
      'Download each PDF, or all of them as a ZIP.'
    ],
    note: 'Cell values (formula results) are printed as a grid. Colours, charts and merged-cell styling are not reproduced.'
  },
  'ppt-to-pdf': {
    wasmEngine: 'JSZip + pdf-lib (slide text)',
    shortDesc: 'Turn slide text into a quick, shareable PDF handout.',
    maxFileSizeMB: 50,
    acceptMime: '.pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation',
    introCopy: 'Turn PowerPoint (.pptx) decks into a lightweight PDF handout with each slide’s text on its own page, ready for notes, review and quick sharing.',
    howToSteps: [
      'Drop one or more .pptx decks into the box above.',
      'Click "Convert" to build a one-page-per-slide handout in your browser.',
      'Each page carries the slide number, title and bullet text.',
      'Download each PDF, or all of them as a ZIP.'
    ],
    note: 'This creates a text handout: slide titles and bullet text, one slide per page. Slide designs, pictures and animations are not reproduced. Older .ppt files must be saved as .pptx first.'
  },
  'pdf-ocr': {
    wasmEngine: 'Tesseract.js (English)',
    note: 'OCR currently reads English text. The first run downloads the OCR engine (about 10MB), then it is cached. Up to 20 PDF pages per file.'
  },
  'mp4-to-mp3': { wasmEngine: 'Web Audio API + LAME MP3', outputMime: 'audio/mpeg' },
  'wav-to-mp3': { wasmEngine: 'Web Audio API + LAME MP3' },
  'mov-to-mp4': {
    wasmEngine: 'ffmpeg.wasm (H.264)',
    note: 'The video engine (about 30MB) downloads on first use and is then cached. Long videos take a while because your own device does the work.'
  },
  'gif-to-mp4': { wasmEngine: 'ffmpeg.wasm (H.264)', note: 'The video engine (about 30MB) downloads on first use and is then cached.' },
  'compress-video': {
    wasmEngine: 'ffmpeg.wasm (H.264)',
    note: 'The video engine (about 30MB) downloads on first use and is then cached. Long videos take a while because your own device does the work.'
  }
};

export const CONVERTERS: Converter[] = RAW_CONVERTERS.map((c) => {
  const o = OVERRIDES[c.slug] ?? {};
  const merged = { ...c, ...o };
  // FAQ size answers must follow any size override
  if (o.maxFileSizeMB) {
    merged.faqs = buildStandardFaqs(merged.from, merged.to, merged.slug, 'client', o.maxFileSizeMB);
  }
  // Office-format SEO copy previously described server rendering; rebuild it honestly.
  if (['word-to-pdf', 'excel-to-pdf', 'ppt-to-pdf', 'compress-pdf'].includes(c.slug)) {
    merged.seoBody = { ...merged.seoBody, overview: merged.seoBody.overview.replace(/using [^.]+\./, `using ${merged.wasmEngine}.`) };
  }
  return merged;
});

export const POPULAR_SLUGS = ['heic-to-jpg', 'jpg-to-png', 'compress-image', 'jpg-to-pdf', 'compress-pdf', 'mp4-to-mp3'];

export function getConverter(slug: string): Converter | undefined {
  return CONVERTERS.find((c) => c.slug === slug);
}
