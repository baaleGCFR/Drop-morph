import { BLOG_POSTS, getPost } from '../config/blog';
import { CATEGORIES, getCategory } from '../config/categories';
import { CONVERTERS, getConverter, type Converter } from '../config/converters';
import { SITE } from '../config/site';
import { LEGAL_PAGES } from '../config/legal';

export interface HeadData {
  title: string;
  description: string;
  canonical: string;
  jsonLd: object[];
  noindex?: boolean;
  ogType?: 'website' | 'article';
}

const abs = (path: string) => `${SITE.url}${path === '/' ? '' : path}`;

function converterSchemas(c: Converter): object[] {
  const cat = getCategory(c.category);
  const url = abs(`/${c.slug}`);
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: `${SITE.name} ${c.h1}`,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any (web browser)',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      url,
      description: c.metaDescription
    },
    {
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: `How to convert ${c.from} to ${c.to}`,
      description: c.introCopy,
      step: c.howToSteps.map((text, i) => ({ '@type': 'HowToStep', position: i + 1, name: `Step ${i + 1}`, text }))
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: c.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE.url },
        { '@type': 'ListItem', position: 2, name: cat?.name ?? 'Tools', item: abs(`/${cat?.slug ?? ''}`) },
        { '@type': 'ListItem', position: 3, name: c.h1, item: url }
      ]
    }
  ];
}

export function getHead(pathname: string): HeadData {
  const path = pathname.replace(/\/+$/, '') || '/';
  const slug = path.slice(1);

  if (path === '/') {
    return {
      title: `${SITE.name} — ${SITE.tagline}`,
      description: SITE.description,
      canonical: abs('/'),
      jsonLd: [
        { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.name, url: SITE.url },
        { '@context': 'https://schema.org', '@type': 'Organization', name: SITE.name, url: SITE.url, logo: `${SITE.url}/favicon.svg` }
      ]
    };
  }
  const conv = getConverter(slug);
  if (conv) return { title: conv.title, description: conv.metaDescription, canonical: abs(path), jsonLd: converterSchemas(conv) };

  const cat = CATEGORIES.find((c) => c.slug === slug);
  if (cat) return { title: cat.seoTitle, description: cat.description, canonical: abs(path), jsonLd: [] };

  if (path === '/blog') {
    return {
      title: `Guides & File Format Tips | ${SITE.name}`,
      description: 'Practical, plain-English guides on file formats, image optimisation and keeping your documents private.',
      canonical: abs(path),
      jsonLd: []
    };
  }
  if (path.startsWith('/blog/')) {
    const post = getPost(path.slice(6));
    if (post) {
      return {
        title: `${post.title} | ${SITE.name}`,
        description: post.metaDescription,
        canonical: abs(path),
        ogType: 'article',
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: post.title,
            description: post.metaDescription,
            datePublished: post.date,
            author: { '@type': 'Organization', name: `${SITE.name} Editorial` },
            publisher: { '@type': 'Organization', name: SITE.name },
            mainEntityOfPage: abs(path)
          }
        ]
      };
    }
  }
  const legal = LEGAL_PAGES.find((l) => l.path === path);
  if (legal) return { title: `${legal.title} | ${SITE.name}`, description: legal.description, canonical: abs(path), jsonLd: [] };

  return { title: `Page not found | ${SITE.name}`, description: SITE.description, canonical: abs(path), jsonLd: [], noindex: true };
}

/** Every URL that should be prerendered and listed in the sitemap. */
export function allRoutes(): { path: string; priority: string; freq: string }[] {
  return [
    { path: '/', priority: '1.0', freq: 'weekly' },
    ...CATEGORIES.map((c) => ({ path: `/${c.slug}`, priority: '0.9', freq: 'weekly' })),
    ...CONVERTERS.map((c) => ({ path: `/${c.slug}`, priority: c.popular ? '0.9' : '0.8', freq: 'monthly' })),
    { path: '/blog', priority: '0.7', freq: 'weekly' },
    ...BLOG_POSTS.map((p) => ({ path: `/blog/${p.slug}`, priority: '0.6', freq: 'monthly' })),
    ...LEGAL_PAGES.map((l) => ({ path: l.path, priority: '0.3', freq: 'yearly' }))
  ];
}

export function escapeHtml(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function renderHeadTags(h: HeadData) {
  const t = escapeHtml(h.title);
  const d = escapeHtml(h.description);
  const tags = [
    `<title>${t}</title>`,
    `<meta name="description" content="${d}" />`,
    `<link rel="canonical" href="${h.canonical}" />`,
    `<meta property="og:site_name" content="${SITE.name}" />`,
    `<meta property="og:type" content="${h.ogType ?? 'website'}" />`,
    `<meta property="og:title" content="${t}" />`,
    `<meta property="og:description" content="${d}" />`,
    `<meta property="og:url" content="${h.canonical}" />`,
    `<meta name="twitter:card" content="summary" />`,
    h.noindex ? '<meta name="robots" content="noindex" />' : '',
    ...h.jsonLd.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`)
  ];
  return tags.filter(Boolean).join('\n    ');
}
