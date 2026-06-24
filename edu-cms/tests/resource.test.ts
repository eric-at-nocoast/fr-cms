import { setupStrapi, teardownStrapi } from './helpers/strapi';
import type { Core } from '@strapi/types';

describe('Resource', () => {
  let strapi: Core.Strapi;
  beforeAll(async () => {
    strapi = await setupStrapi();
  });
  afterAll(async () => {
    await teardownStrapi();
  });

  it('stores a downloadable grouped by category', async () => {
    expect(strapi.contentType('api::resource.resource')).toBeDefined();
    const r = await strapi.documents('api::resource.resource').create({
      data: {
        title: 'Crop Planting Tracker',
        category: 'crop',
        googleSheetsUrl: 'https://docs.google.com/spreadsheets/d/x',
        downloadUrl: 'https://example.gov/tracker.xlsx',
        origin: 'farmraise',
      },
    });
    const found = await strapi
      .documents('api::resource.resource')
      .findOne({ documentId: r.documentId });
    expect(found.category).toBe('crop');
  });
});
