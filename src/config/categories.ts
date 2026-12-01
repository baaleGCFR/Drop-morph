import type { CategoryId } from './converters';

export interface Category {
  id: CategoryId;
  slug: string;
  name: string;
  shortName: string;
  description: string;
  seoTitle: string;
}

export const CATEGORIES: Category[] = [
  {
    id: 'image',
    slug: 'image-converter',
    name: 'Image Converters',
    shortName: 'Images',
    description:
      'Convert, compress, resize, crop and clean up JPG, PNG, WebP, AVIF, HEIC and SVG files directly in your browser.',
    seoTitle: 'Free Online Image Converter — JPG, PNG, WebP, AVIF, HEIC | DropMorph'
  },
  {
    id: 'pdf',
    slug: 'pdf-tools',
    name: 'PDF & Document Tools',
    shortName: 'PDF & Docs',
    description:
      'Merge, split, compress and OCR PDFs, and convert Word, Excel, PowerPoint and images, with no sign-up and no uploads.',
    seoTitle: 'Free Online PDF Tools — Merge, Split, Compress, PDF to Word & OCR | DropMorph'
  },
  {
    id: 'video',
    slug: 'video-converter',
    name: 'Video Converters',
    shortName: 'Video',
    description: 'Convert MOV to MP4, turn GIFs into MP4 and shrink video files right inside your browser.',
    seoTitle: 'Free Online Video Converter & Compressor — MOV, MP4, GIF | DropMorph'
  },
  {
    id: 'audio',
    slug: 'audio-converter',
    name: 'Audio Converters',
    shortName: 'Audio',
    description: 'Turn WAV recordings and MP4 videos into lightweight MP3 files with zero uploads.',
    seoTitle: 'Free Online Audio Converter — WAV to MP3 & MP4 to MP3 | DropMorph'
  }
];

export function getCategory(idOrSlug: string) {
  return CATEGORIES.find((c) => c.id === idOrSlug || c.slug === idOrSlug);
}
