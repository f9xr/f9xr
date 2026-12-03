import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const projects = defineCollection({
  loader: glob({ pattern: '*.mdx', base: 'src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    type: z.enum(['website', 'tool', 'game', 'dashboard', 'skill']),
    status: z.enum(['live', 'beta', 'archived']),
    url: z.string().url(),
    repoUrl: z.string().url().optional(),
    techStack: z.array(z.string()).default([]),
    services: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    order: z.number().default(0),
    capturedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    alt: z.string(),
    screenshotDesktop: z.string(),
    screenshotMobile: z.string(),
  }),
});

const network = defineCollection({
  loader: glob({ pattern: '*.json', base: 'src/content/network' }),
  schema: z.object({
    name: z.string(),
    url: z.string().url(),
    topic: z.string(),
    audience: z.string(),
    description: z.string(),
    acceptsGuestPosts: z.boolean().default(true),
    sampleTitles: z.array(z.string()).default([]),
    sections: z.array(z.string()).default([]),
    parent: z.string().optional(),
    type: z.enum(['website', 'tool', 'game', 'dashboard', 'skill']).default('website'),
    order: z.number().default(0),
    capturedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    alt: z.string(),
    screenshotDesktop: z.string(),
    screenshotMobile: z.string(),
  }),
});

const services = defineCollection({
  loader: glob({ pattern: '*.json', base: 'src/content/services' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    url: z.string().url(),
    icon: z.string().default('sparkles'),
    problem: z.string(),
    includes: z.array(z.string()),
    process: z.array(z.string()),
    faqs: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
    relatedProjects: z.array(z.string()).default([]),
    order: z.number().default(0),
  }),
});

export const collections = { projects, network, services };
