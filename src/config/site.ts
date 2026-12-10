/**
 * Single source of truth for brand, contact, social and analytics values.
 * Every component, JSON-LD block, meta tag and audit reads from here.
 * Network sites and projects live in the content collections.
 */

export const SITE = {
  name: 'F9XR Team',
  legalName: 'F9XR Team',
  shortName: 'F9XR',
  tagline:
    'We Build, We Invest, We Publish, We Market Digital Services and Businesses that elevate your productivity.',
  description:
    'F9XR Team builds high-performance websites, tools and publishing brands. Explore our portfolio, our publishing network and quality guest-post opportunities.',
  url: 'https://f9xr.is-cool.dev',
  agencyUrl: 'https://f9xr.org',
  email: 'hello@f9xr.org',
  phoneDisplay: '+91 91234-42431',
  phoneHref: '+919123424431',
  foundedYear: 2024,
  locale: 'en',
  language: 'en',
  currency: 'USD',
  cta: {
    work: 'View our work',
    write: 'Write for us',
    quote: 'Request a quote',
    contact: 'Contact us',
    submit: 'Submit a pitch',
  },
  socials: [
    {
      key: 'linkedin',
      label: 'LinkedIn',
      handle: 'f9xrteam',
      url: 'https://linkedin.com/company/f9xrteam',
    },
    { key: 'github', label: 'GitHub', handle: 'f9xr', url: 'https://github.com/f9xr' },
    { key: 'pinterest', label: 'Pinterest', handle: 'f9xr', url: 'https://pinterest.com/f9xr' },
    {
      key: 'facebook',
      label: 'Facebook',
      handle: 'F9XR Team',
      url: 'https://facebook.com/profile.php?id=61586225441401',
    },
    {
      key: 'youtube',
      label: 'YouTube',
      handle: '@QuarterlyLIV',
      url: 'https://youtube.com/@QuarterlyLIV',
    },
    {
      key: 'instagram',
      label: 'Instagram',
      handle: 'f9xrteam',
      url: 'https://instagram.com/f9xrteam',
    },
  ],
  forms: {
    web3formsKey: import.meta.env.PUBLIC_WEB3FORMS_KEY ?? '',
    turnstileSiteKey: import.meta.env.PUBLIC_TURNSTILE_SITE_KEY ?? '',
    endpoint: 'https://api.web3forms.com/submit',
  },
  analytics: {
    ga4Id: import.meta.env.PUBLIC_GA_ID ?? '',
    consentCookie: 'f9xr_consent',
  },
} as const;

export type SocialKey = (typeof SITE.socials)[number]['key'];

export const HUBS = [
  {
    label: 'Services',
    href: 'https://f9xr.org/pages/services.html',
    description: 'Agency services for web, SEO and operations, hosted on f9xr.org.',
    external: true,
  },
  {
    label: 'Projects',
    href: '/projects/',
    description: 'Screenshots and write-ups of what we have built.',
  },
  { label: 'Network', href: '/network/', description: 'The owned publishing network, by niche.' },
  {
    label: 'Write for Us',
    href: '/write-for-us/',
    description: 'Guest-post standards and submission.',
  },
  {
    label: 'Contribute',
    href: '/contribute/',
    description: 'Suggest an improvement to our services.',
  },
  { label: 'About', href: '/about/', description: 'Who is behind F9XR Team.' },
  { label: 'Contact', href: '/contact/', description: 'Talk to the team.' },
] as const;

export const LEGAL_LINKS = [
  { label: 'Privacy Policy', href: '/privacy/' },
  { label: 'Terms', href: '/terms/' },
  { label: 'Sponsored Content Policy', href: '/sponsored-content-policy/' },
  { label: 'Cookie Policy', href: '/cookie-policy/' },
] as const;

export function absoluteUrl(path: string): string {
  return new URL(path, SITE.url).href;
}

export function mailtoLink(subject: string, body?: string): string {
  const params = new URLSearchParams({ subject });
  if (body) params.set('body', body);
  return `mailto:${SITE.email}?${params.toString()}`;
}
