import type { APIRoute } from 'astro';
import { getNetwork, getProjects, getServices } from '@/lib/content';
import { SITE, HUBS } from '@/config/site';

export const GET: APIRoute = async () => {
  const [services, projects, network] = await Promise.all([
    getServices(),
    getProjects(),
    getNetwork(),
  ]);

  const lines: string[] = [
    `# ${SITE.name}`,
    '',
    `> ${SITE.description}`,
    '',
    `Site: ${SITE.url}`,
    `Agency: ${SITE.agencyUrl}`,
    `Contact: ${SITE.email}`,
    '',
    '## Hubs',
    '',
    ...HUBS.map(
      (hub) => `- [${hub.label}](${new URL(hub.href, SITE.url).href}): ${hub.description}`,
    ),
    '',
    '## Services',
    '',
    `- [All agency services](${SITE.agencyUrl}/pages/services.html): the full service catalogue lives on the main agency site.`,
    ...services.map(
      (service) => `- [${service.data.title}](${service.data.url}): ${service.data.summary}`,
    ),
    '',
    '## Projects',
    '',
    ...projects.map(
      (project) =>
        `- [${project.data.title}](${new URL(`/projects/${project.id}/`, SITE.url).href}): ${project.data.summary}`,
    ),
    '',
    '## Network',
    '',
    ...network.map(
      (site) =>
        `- [${site.data.name}](${new URL(`/network/${site.id}/`, SITE.url).href}): ${site.data.topic}. ${site.data.description}`,
    ),
    '',
    '## Guest posts',
    '',
    `- [Guidelines](${new URL('/write-for-us/guidelines/', SITE.url).href}): originality, 1,000-word minimum, formatting and link policy.`,
    `- [Pricing](${new URL('/write-for-us/pricing/', SITE.url).href}): quote-only placements.`,
    `- [Submit a pitch](${new URL('/write-for-us/submit/', SITE.url).href}): send a title, outline and target URL.`,
    '',
    '## Legal',
    '',
    `- [Privacy Policy](${new URL('/privacy/', SITE.url).href})`,
    `- [Terms](${new URL('/terms/', SITE.url).href})`,
    `- [Sponsored Content Policy](${new URL('/sponsored-content-policy/', SITE.url).href})`,
    `- [Cookie Policy](${new URL('/cookie-policy/', SITE.url).href})`,
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
