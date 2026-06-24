import { setupStrapi, teardownStrapi } from './helpers/strapi';
import type { Core } from '@strapi/types';

describe('ProgramUpdate', () => {
  let strapi: Core.Strapi;
  beforeAll(async () => {
    strapi = await setupStrapi();
  });
  afterAll(async () => {
    await teardownStrapi();
  });

  it('sorts by publishDate desc', async () => {
    await strapi.documents('api::program-update.program-update').create({
      data: { title: 'Older', slug: 'older', publishDate: '2025-01-01', origin: 'farmraise' },
    });
    await strapi.documents('api::program-update.program-update').create({
      data: { title: 'Newer', slug: 'newer', publishDate: '2026-01-01', origin: 'farmraise' },
    });
    const results = await strapi.documents('api::program-update.program-update').findMany({
      sort: { publishDate: 'desc' },
    });
    expect(results[0].title).toBe('Newer');
  });
});
