import type { ImageMetadata } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';

const screenshots = import.meta.glob<ImageMetadata>('../assets/screenshots/*.png', {
  eager: true,
  import: 'default',
});

export function screenshot(name: string): ImageMetadata | undefined {
  return screenshots[`../assets/screenshots/${name}`];
}

export const byOrder = <T extends { id: string; data: { order: number } }>(a: T, b: T) =>
  a.data.order - b.data.order || a.id.localeCompare(b.id);

export async function getServices() {
  return (await getCollection('services')).sort(byOrder);
}

export async function getNetwork() {
  return (await getCollection('network')).sort(byOrder);
}

export async function getNetworkTree() {
  const all = await getNetwork();
  const parents = all.filter((site) => !site.data.parent);
  return parents.map((parent) => ({
    parent,
    children: all.filter((site) => site.data.parent === parent.id),
  }));
}

export async function getProjects() {
  return (await getCollection('projects')).sort(byOrder);
}

export async function getFeaturedProjects(limit = 6) {
  const all = await getProjects();
  const featured = all.filter((project) => project.data.featured);
  return (featured.length ? featured : all).slice(0, limit);
}

export async function getProject(id: string) {
  const all = await getProjects();
  return all.find((project) => project.id === id);
}

export async function getRelatedProjects(ids: string[]) {
  const all = await getProjects();
  return ids.map((id) => all.find((project) => project.id === id)).filter(Boolean) as CollectionEntry<'projects'>[];
}

export async function getServiceBySlug(slug: string) {
  const all = await getServices();
  return all.find((service) => service.id === slug);
}

export async function getNetworkSite(id: string) {
  const all = await getNetwork();
  return all.find((site) => site.id === id);
}

const normalizeUrl = (url: string) => url.replace(/\/+$/, '');

export async function getProjectByUrl(url: string) {
  const all = await getProjects();
  const target = normalizeUrl(url);
  return all.find((project) => normalizeUrl(project.data.url) === target);
}

export async function getNetworkSiteByUrl(url: string) {
  const all = await getNetwork();
  const target = normalizeUrl(url);
  return all.find((site) => normalizeUrl(site.data.url) === target);
}

export async function getGuestPostSites() {
  const all = await getNetwork();
  return all.filter((site) => site.data.acceptsGuestPosts);
}

export function typeLabel(type: string) {
  return type.charAt(0).toUpperCase() + type.slice(1);
}

export function statusLabel(status: string) {
  return status.toUpperCase();
}

export const projectTypes = ['website', 'tool', 'game', 'dashboard', 'skill'] as const;
export const projectStatuses = ['live', 'beta', 'archived'] as const;

type NetworkEntry = CollectionEntry<'network'>;

/** Per-site FAQs for the network detail page, generated from collection data. */
export function networkFaqs(site: NetworkEntry) {
  const data = site.data;
  const faqs = [
    {
      q: `Who reads ${data.name}?`,
      a: `${data.audience} The page is written for that reader first: no overview of the whole industry, no glossary at the top, just the thing they came for.`,
    },
    {
      q: `What does ${data.name} cover?`,
      a: data.sections.length
        ? `${data.topic}. The site is organised into ${data.sections.join(', ')}, and every page states what it is for before it starts. ${data.description}`
        : `${data.topic}. ${data.description}`,
    },
    {
      q: `Is ${data.name} accepting guest posts?`,
      a: data.acceptsGuestPosts
        ? `Yes. ${data.name} accepts reviewed guest posts on ${data.topic.toLowerCase()}. A placement is one original article with one relevant link, labelled as a guest or sponsored post, and it is edited against the same standard as our own writing. Pitches go through the submission form.`
        : `No. ${data.name} is not accepting guest posts right now. The site stays in the network and is still edited in-house, so there is no unlabelled paid content on it.`,
    },
  ];

  if (data.acceptsGuestPosts && data.pitch) {
    faqs.push({
      q: `What kind of pitch fits ${data.name}?`,
      a: `${data.pitch.angle} Send the outline, the audience it serves and the link you want to place, and expect a decision rather than a queue.`,
    });
  }

  return faqs;
}

/** Pitch FAQs for a site's write-for-us page. */
export function pitchFaqs(site: NetworkEntry) {
  const data = site.data;
  return [
    {
      q: `What does a placement on ${data.name} include?`,
      a: `One article written for ${data.audience.toLowerCase()} with one link to your target URL, an editorial review for originality and relevance, a visible guest or sponsored label, and submission for indexing through the site sitemap. Pricing is quoted before any writing starts.`,
    },
    {
      q: `How long should a guest post be?`,
      a: `A minimum of 1,000 words, and as long as the subject needs after that. Short posts tend to restate what already ranks, which is the main reason a pitch is rejected. Include a title, a meta description, headings and an author bio.`,
    },
    {
      q: `Can I include more than one link?`,
      a: `No. One link to one target URL, inside a passage where it is genuinely useful. Additional links, affiliate links and exact-match anchors are removed during editing, and a pitch that depends on them is not a fit.`,
    },
  ];
}
