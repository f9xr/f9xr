import { SITE, absoluteUrl } from '@/config/site';

export function canonicalPath(pathname: string): string {
  if (!pathname.startsWith('/')) pathname = `/${pathname}`;
  if (pathname !== '/' && !pathname.endsWith('/')) pathname = `${pathname}/`;
  return pathname;
}

export function canonicalUrl(pathname: string): string {
  return absoluteUrl(canonicalPath(pathname));
}

export function ogSlug(pathname: string): string {
  const clean = canonicalPath(pathname).replace(/^\/|\/$/g, '');
  return clean === '' ? 'home' : clean.replace(/\//g, '-');
}

export function ogImageUrl(pathname: string): string {
  return absoluteUrl(`/og/${ogSlug(pathname)}.png`);
}

export function pageTitle(title?: string): string {
  if (!title) return `${SITE.name} · Digital services, publishing and builds`;
  if (title.includes(SITE.name)) return title;
  return `${title} · ${SITE.name}`;
}

/**
 * Pick the first candidate that lands inside the 50-60 character window search
 * results tend to show, then the longest that still fits, then the shortest.
 */
export function pickTitle(candidates: string[]): string {
  const effective = candidates.map((title) => ({
    title,
    length: title.length + (title.includes(SITE.name) ? 0 : ` · ${SITE.name}`.length),
  }));
  const inRange = effective.find((item) => item.length >= 50 && item.length <= 60);
  if (inRange) return inRange.title;
  const fitted = effective.filter((item) => item.length <= 62).sort((a, b) => b.length - a.length);
  if (fitted.length) return fitted[0].title;
  return [...effective].sort((a, b) => a.length - b.length)[0].title;
}

/**
 * Pad a meta description up to the 140-160 character window with page-specific
 * sentences, then trim on a word boundary when it runs long.
 */
export function fitDescription(text: string, pads: string[] = [], min = 140, max = 158): string {
  let out = text.replace(/\s+/g, ' ').trim();
  for (const pad of pads) {
    if (out.length >= min) break;
    out = `${out} ${pad}`.trim();
  }
  if (out.length > max) {
    const cut = out.slice(0, max);
    const stop = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf(' '));
    out = cut.slice(0, stop > min - 20 ? stop : max).trim();
  }
  return out;
}

type Breadcrumb = { name: string; path: string };

export function breadcrumbJsonLd(items: Breadcrumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: canonicalUrl(item.path),
    })),
  };
}

export function organizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE.url}/#organization`,
    name: SITE.name,
    url: SITE.url,
    description: SITE.description,
    email: SITE.email,
    telephone: SITE.phoneHref,
    foundingDate: String(SITE.foundedYear),
    sameAs: [SITE.agencyUrl, ...SITE.socials.map((social) => social.url)],
    logo: {
      '@type': 'ImageObject',
      url: absoluteUrl('/logo.png'),
      width: 512,
      height: 512,
    },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        email: SITE.email,
        telephone: SITE.phoneHref,
        contactType: 'customer support',
        availableLanguage: ['English'],
      },
    ],
  };
}

export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE.url}/#website`,
    name: SITE.name,
    url: SITE.url,
    description: SITE.description,
    publisher: { '@id': `${SITE.url}/#organization` },
    inLanguage: 'en',
  };
}

export function serviceJsonLd(args: { name: string; description: string; path: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: args.name,
    description: args.description,
    url: canonicalUrl(args.path),
    provider: { '@id': `${SITE.url}/#organization` },
    areaServed: 'Worldwide',
    serviceType: args.name,
  };
}

export function faqJsonLd(faqs: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: { '@type': 'Answer', text: faq.a },
    })),
  };
}

export function projectJsonLd(args: {
  name: string;
  description: string;
  path: string;
  image: string;
  url: string;
  techStack: string[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: args.name,
    description: args.description,
    url: canonicalUrl(args.path),
    image: absoluteUrl(args.image),
    sameAs: args.url,
    keywords: args.techStack.join(', '),
    creator: { '@id': `${SITE.url}/#organization` },
  };
}
