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
