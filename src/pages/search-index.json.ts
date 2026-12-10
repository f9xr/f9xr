import type { APIRoute } from 'astro';
import { getNetwork, getProjects, getServices } from '@/lib/content';

interface Entry {
  title: string;
  description: string;
  href: string;
  group: string;
  keywords: string;
  external?: boolean;
}

const pages: Entry[] = [
  {
    title: 'Home',
    description: 'F9XR Team: digital services, publishing and builds.',
    href: '/',
    group: 'Page',
    keywords: 'f9xr home agency portfolio',
  },
  {
    title: 'Projects',
    description: 'Screenshots, write-ups and live links for every build.',
    href: '/projects/',
    group: 'Page',
    keywords: 'work portfolio builds screenshots case studies',
  },
  {
    title: 'Network',
    description: 'Eleven owned publishing sites, grouped by niche.',
    href: '/network/',
    group: 'Page',
    keywords: 'publishing sites blogs audience niche',
  },
  {
    title: 'Write for us',
    description: 'Guest-post standards, pricing and submission.',
    href: '/write-for-us/',
    group: 'Page',
    keywords: 'guest post backlink placement sponsored contribute',
  },
  {
    title: 'Guest-post guidelines',
    description: 'What we accept and what we reject.',
    href: '/write-for-us/guidelines/',
    group: 'Page',
    keywords: 'editorial guidelines rules guest post',
  },
  {
    title: 'Guest-post pricing',
    description: 'Unpaid, paid and exchange placements.',
    href: '/write-for-us/pricing/',
    group: 'Page',
    keywords: 'price cost quote sponsored placement',
  },
  {
    title: 'Submit a pitch',
    description: 'Send a guest-post pitch to the right site.',
    href: '/write-for-us/submit/',
    group: 'Page',
    keywords: 'pitch submit form guest post',
  },
  {
    title: 'About',
    description: 'Who is behind F9XR Team and how we work.',
    href: '/about/',
    group: 'Page',
    keywords: 'team story about agency',
  },
  {
    title: 'Contact',
    description: 'Talk to the team about a build, placement or partnership.',
    href: '/contact/',
    group: 'Page',
    keywords: 'email phone contact quote enquiry',
  },
  {
    title: 'Contribute',
    description: 'Suggest a service, tool, bug fix or partnership.',
    href: '/contribute/',
    group: 'Page',
    keywords: 'idea feedback contribute partnership',
  },
  {
    title: 'Site map',
    description: 'Every page on this site in one place.',
    href: '/sitemap/',
    group: 'Page',
    keywords: 'sitemap index all pages',
  },
  {
    title: 'Privacy policy',
    description: 'What we collect and why.',
    href: '/privacy/',
    group: 'Legal',
    keywords: 'privacy data policy',
  },
  {
    title: 'Terms',
    description: 'Terms of use for this site.',
    href: '/terms/',
    group: 'Legal',
    keywords: 'terms conditions legal',
  },
  {
    title: 'Cookie policy',
    description: 'Cookies, consent and analytics.',
    href: '/cookie-policy/',
    group: 'Legal',
    keywords: 'cookies consent analytics gpc',
  },
  {
    title: 'Sponsored content policy',
    description: 'How paid placements are labelled.',
    href: '/sponsored-content-policy/',
    group: 'Legal',
    keywords: 'sponsored disclosure advertising policy',
  },
];

export const GET: APIRoute = async () => {
  const [projects, network, services] = await Promise.all([
    getProjects(),
    getNetwork(),
    getServices(),
  ]);

  const entries: Entry[] = [
    ...pages,
    ...projects.map((project) => ({
      title: project.data.title,
      description: project.data.summary,
      href: `/projects/${project.id}/`,
      group: 'Project',
      keywords: [project.data.type, project.data.status, ...project.data.techStack].join(' '),
    })),
    ...network.map((site) => ({
      title: site.data.name,
      description: `${site.data.topic}: ${site.data.description}`,
      href: `/network/${site.id}/`,
      group: 'Network site',
      keywords: `${site.data.topic} ${site.data.audience}`,
    })),
    ...services.map((service) => ({
      title: service.data.title,
      description: service.data.summary,
      href: service.data.url,
      group: 'Service on f9xr.org',
      keywords: 'agency service quote',
      external: true,
    })),
  ];

  return new Response(JSON.stringify(entries), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
