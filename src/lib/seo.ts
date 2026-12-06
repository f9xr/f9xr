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
  if (!title) return `${SITE.name} — Digital services, publishing and builds`;
  if (title.includes(SITE.name)) return title;
  return `${title} — ${SITE.name}`;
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
