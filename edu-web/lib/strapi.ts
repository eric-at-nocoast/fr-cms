import { strapi } from '@strapi/client';
import type { EduPage, HubConfig, Program, ProgramUpdate, Resource, Topic } from './types';

function client() {
  const url = process.env.STRAPI_URL;
  if (!url) throw new Error('STRAPI_URL is not set');
  return strapi({ baseURL: `${url.replace(/\/$/, '')}/api` });
}

// Defaults applied to every query: published content, en locale.
const DEFAULTS = { status: 'published' as const, locale: 'en' };

export async function getHubConfig(): Promise<HubConfig | null> {
  const res = await client()
    .single('hub-config')
    .find({ ...DEFAULTS, populate: { logo: true, theme: true, nav: { populate: '*' } } });
  return (res.data as unknown as HubConfig) ?? null;
}

export async function getTopicTree(): Promise<Topic[]> {
  const res = await client()
    .collection('topics')
    .find({ ...DEFAULTS, populate: { children: true, parent: true }, sort: 'order:asc' });
  return ((res.data as unknown as Topic[]) ?? []).filter((t) => !t.parent);
}

export async function getEduPage(topicSlug: string, slug: string): Promise<EduPage | null> {
  const res = await client()
    .collection('edu-pages')
    .find({
      ...DEFAULTS,
      filters: { slug: { $eq: slug }, topic: { slug: { $eq: topicSlug } } },
      populate: {
        body: { populate: '*' },
        seo: { populate: '*' },
        // v1 supports up to ~4 ancestor levels of topic nesting for breadcrumbs
        topic: {
          populate: {
            parent: {
              populate: { parent: { populate: { parent: { populate: { parent: true } } } } },
            },
          },
        },
        heroImage: true,
      },
    });
  return ((res.data as unknown as EduPage[]) ?? [])[0] ?? null;
}

export async function listLandingPages(): Promise<EduPage[]> {
  const res = await client()
    .collection('edu-pages')
    .find({
      ...DEFAULTS,
      filters: { kind: { $eq: 'landing' } },
      populate: { topic: true, heroImage: true },
      sort: 'order:asc',
    });
  return (res.data as unknown as EduPage[]) ?? [];
}

export async function listPrograms(): Promise<Program[]> {
  const res = await client()
    .collection('programs')
    .find({ ...DEFAULTS, sort: 'name:asc' });
  return (res.data as unknown as Program[]) ?? [];
}

export async function listProgramUpdates(): Promise<ProgramUpdate[]> {
  const res = await client()
    .collection('program-updates')
    .find({ ...DEFAULTS, sort: 'publishDate:desc' });
  return (res.data as unknown as ProgramUpdate[]) ?? [];
}

export async function listResources(): Promise<Resource[]> {
  const res = await client()
    .collection('resources')
    .find({ ...DEFAULTS, sort: 'category:asc' });
  return (res.data as unknown as Resource[]) ?? [];
}
