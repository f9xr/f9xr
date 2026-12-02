import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { renderOgImage } from '@/lib/og';
import { SITE } from '@/config/site';

type Entry = { slug: string; title: string; description: string; eyebrow: string };

const staticEntries: Entry[] = [
  { slug: 'home', title: `${SITE.name} — Digital services, publishing and builds`, description: SITE.description, eyebrow: 'F9XR Team' },
  { slug: 'services', title: 'Agency services', description: 'Web development, SEO and AI visibility, Google Business Profile, email setup, bots, data and rentals.', eyebrow: 'Services' },
  { slug: 'projects', title: 'Projects and builds', description: 'Screenshots, write-ups and live links for sites, tools, games, dashboards and AI skills built by F9XR Team.', eyebrow: 'Projects' },
  { slug: 'network', title: 'The F9XR publishing network', description: 'Owned sites across marketing, development, AI, games, tools and crypto. Find the audience that fits your topic.', eyebrow: 'Network' },
  { slug: 'write-for-us', title: 'Write for us', description: 'Guest posts on niche-matched sites, with an editorial gate and one clearly labelled link per article.', eyebrow: 'Write for us' },
  { slug: 'write-for-us-guidelines', title: 'Guest post guidelines', description: 'Originality, minimum length, formatting and link policy for F9XR guest contributions.', eyebrow: 'Guidelines' },
  { slug: 'write-for-us-pricing', title: 'Guest post pricing', description: 'Quote-only pricing for guest posts and editorial contributions across the F9XR network.', eyebrow: 'Pricing' },
  { slug: 'write-for-us-submit', title: 'Submit a guest post pitch', description: 'Send a topic, target URL and outline. We reply with fit, terms and next steps.', eyebrow: 'Submit' },
  { slug: 'contribute', title: 'Contribute and improve', description: 'Suggest a service idea, tool, bug fix, content topic or partnership. We publish accepted credits with a link.', eyebrow: 'Contribute' },
  { slug: 'about', title: 'About F9XR Team', description: 'Build, invest, publish, market: how F9XR Team works and what it stands for.', eyebrow: 'About' },
  { slug: 'contact', title: 'Contact F9XR Team', description: 'Email, phone and a contact form for projects, guest posts and partnerships.', eyebrow: 'Contact' },
  { slug: 'sitemap', title: 'Site map', description: 'Every page on f9xr.is-cool.dev in one human-readable list.', eyebrow: 'Sitemap' },
  { slug: 'privacy', title: 'Privacy Policy', description: 'What data F9XR Team collects, why, and how to request deletion.', eyebrow: 'Legal' },
  { slug: 'terms', title: 'Terms of Use', description: 'The terms that apply when you use the F9XR Team website and services.', eyebrow: 'Legal' },
  { slug: 'sponsored-content-policy', title: 'Sponsored Content Policy', description: 'How paid and guest content is labelled, linked and reviewed at F9XR Team.', eyebrow: 'Legal' },
  { slug: 'cookie-policy', title: 'Cookie Policy', description: 'Which cookies this site uses, what they do and how to change consent.', eyebrow: 'Legal' },
  { slug: '404', title: 'Page not found', description: 'The page you asked for does not exist. Use the links to get back to the work, the network or contact.', eyebrow: '404' },
  { slug: 'thanks', title: 'Message received', description: 'Your message reached the F9XR Team inbox. Here is what happens next.', eyebrow: 'Thanks' },
  { slug: 'dev-styleguide', title: 'Style guide', description: 'Component and token reference for the F9XR Team design system.', eyebrow: 'Design system' },
];

export const getStaticPaths = (async () => {
  const [services, projects, network] = await Promise.all([
    getCollection('services'),
    getCollection('projects'),
    getCollection('network'),
  ]);

  const entries: Entry[] = [
    ...staticEntries,
    ...services.map((service) => ({
      slug: `services-${service.id}`,
      title: service.data.title,
      description: service.data.summary,
      eyebrow: 'Service',
    })),
    ...projects.map((project) => ({
      slug: `projects-${project.id}`,
      title: project.data.title,
      description: project.data.summary,
      eyebrow: 'Project',
    })),
    ...network.map((site) => ({
      slug: `network-${site.id}`,
      title: site.data.name,
      description: site.data.description,
      eyebrow: 'Network site',
    })),
    ...network.map((site) => ({
      slug: `write-for-us-${site.id}`,
      title: `Write for ${site.data.name}`,
      description: site.data.acceptsGuestPosts
        ? `${site.data.topic}. Audience: ${site.data.audience}`
        : `${site.data.name} is not currently accepting guest posts. See the other network sites.`,
      eyebrow: 'Guest posts',
    })),
  ];

  return entries.map((entry) => ({
    params: { slug: entry.slug },
    props: entry,
  }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const entry = props as Entry;
  const png = await renderOgImage({
    title: entry.title,
    description: entry.description,
    eyebrow: entry.eyebrow,
  });

  return new Response(new Uint8Array(png), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
};
