import { setupStrapi, teardownStrapi } from './helpers/strapi';
import { seedCropInsurance } from '../database/seeds/crop-insurance-101';
import type { Core } from '@strapi/types';

describe('REST serve (validation slice)', () => {
  let strapi: Core.Strapi;
  beforeAll(async () => {
    strapi = await setupStrapi();
    await seedCropInsurance(strapi);
  });
  afterAll(async () => {
    await teardownStrapi();
  });

  it('serves the seeded EduPage with populated body + seo via Document Service', async () => {
    const pages = await strapi.documents('api::edu-page.edu-page').findMany({
      filters: { slug: { $eq: 'crop-insurance-101' } },
      populate: { body: true, seo: true, topic: true },
      status: 'published',
    });
    expect(pages).toHaveLength(1);
    const page = pages[0];
    expect(page.topic.slug).toBe('crop-insurance');
    expect(page.body.map((b: any) => b.__component)).toEqual([
      'blocks.rich-text',
      'blocks.accordion',
      'blocks.comparison',
      'blocks.embed',
    ]);
    expect(page.seo.metaTitle).toBe('Crop Insurance 101');
  });

  it('serves the program-update feed newest-first', async () => {
    const feed = await strapi.documents('api::program-update.program-update').findMany({
      sort: { publishDate: 'desc' },
      status: 'published',
    });
    expect(feed[0].slug).toBe('rma-expands-wfrp');
  });
});
