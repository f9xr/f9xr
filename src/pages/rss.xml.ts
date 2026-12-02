import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { getProjects } from '@/lib/content';
import { SITE } from '@/config/site';

export const GET: APIRoute = async (context) => {
  const projects = await getProjects();
  return rss({
    title: `${SITE.name} — projects and updates`,
    description: SITE.description,
    site: context.site ?? SITE.url,
    items: projects.map((project) => ({
      title: project.data.title,
      description: project.data.summary,
      link: `/projects/${project.id}/`,
      pubDate: new Date(`${project.data.capturedOn}T00:00:00Z`),
    })),
    customData: `<language>en</language>`,
  });
};
