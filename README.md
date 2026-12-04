# DropMorph

A free, private file converter website. Every conversion runs in the visitor's
browser, so files are never uploaded and hosting costs stay close to zero.
Money comes from display ads (AdSense-ready), with optional affiliate cards.

**29 tools**: JPG/PNG/WebP/AVIF/HEIC/SVG conversion, compress, resize, crop,
background removal, JPG→PDF, PDF→JPG, PDF→Word, Word/Excel/PowerPoint→PDF,
merge/split/compress PDF, OCR, MP4/WAV→MP3, MOV→MP4, GIF→MP4, compress video.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173 (ad spaces show as grey boxes)
npm run build      # production build in dist/ (43 prerendered pages + sitemap)
npm run preview    # serve the production build locally
```

Requires Node 18+.

## Deploy (free)

Cloudflare Pages or Netlify:

- Build command: `npm run build`
- Output folder: `dist`
- Add your environment variables (see `.env.example`), at least `VITE_SITE_URL`.

Every page is prerendered to real HTML (title, description, canonical link,
JSON-LD) so search engines and AdSense reviewers see full content.

## Turning on ads

1. Get approved for Google AdSense (the site already has About, Contact,
   Privacy, Terms and Cookie pages, which reviewers look for).
2. Set `VITE_ADSENSE_CLIENT=ca-pub-…` and rebuild. `ads.txt` is generated for you.
3. Create one ad unit per placement in AdSense and paste the slot IDs into
   `src/config/ads.ts`.
4. For visitors in the EU/UK, turn on Google's certified consent message
   (AdSense → Privacy & messaging). The built-in banner covers everyone else
   and requests non-personalised ads when people decline.

Ad placements (all reserve their size so the page never jumps):
leaderboard under the home hero, home mid-banner, in-content under each tool,
sticky sidebar on desktop, a results ad *below* the download buttons, in-article
on guides, footer, and a dismissible mobile anchor. Ads never sit inside the
upload box or between download buttons (AdSense policy).

Using another network (Ezoic, Adsterra, Mediavine…)? Replace the `<ins>` markup
in `src/components/AdSlot.tsx`.

## Adding a tool

Add one object to `RAW_CONVERTERS` in `src/config/converters.ts`, pointing
`operation` at an existing engine. The page, sitemap entry, schema, category
listing and related links are generated automatically.

## Where things live

| Path | What |
| --- | --- |
| `src/config/` | Site name/URL, tools, categories, guides, legal pages, ads, affiliates |
| `src/lib/engines/` | Conversion engines (each loads only when used) |
| `src/components/ConverterWidget.tsx` | Upload box, settings, progress and results |
| `src/context/AppContext.tsx` | Light/dark/system theme and cookie consent |
| `scripts/prerender.mjs` | Static HTML, sitemap.xml, robots.txt, ads.txt |

## Good to know

- The video tools (ffmpeg) and OCR (Tesseract) download their engines from
  the jsDelivr CDN on first use (~30MB and ~10MB), then the browser caches them.
- Word/Excel/PowerPoint → PDF keep text, headings, lists and tables, but not
  every design detail. PowerPoint produces a text handout. Each tool page says so.
- Compress PDF re-renders pages as images: great for scans, but text stops being
  selectable. If it would make the file bigger, the original is returned.
- The privacy and terms pages are a solid starting point, not legal advice.

-
