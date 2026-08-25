import { setupStrapi, teardownStrapi } from './helpers/strapi';
import type { Core } from '@strapi/types';

describe('Topic', () => {
  let strapi: Core.Strapi;
  beforeAll(async () => {
    strapi = await setupStrapi();
  });
  afterAll(async () => {
    await teardownStrapi();
  });

  it('is registered', () => {
    expect(strapi.contentType('api::topic.topic')).toBeDefined();
  });

  it('supports hierarchy + create/read via documents', async () => {
    const parent = await strapi.documents('api::topic.topic').create({
      data: { name: 'Crop Insurance', slug: 'crop-insurance', origin: 'farmraise' },
    });
    const child = await strapi.documents('api::topic.topic').create({
      data: { name: 'WFRP', slug: 'wfrp', parent: parent.documentId, origin: 'farmraise' },
    });
    const found = await strapi.documents('api::topic.topic').findOne({
      documentId: child.documentId,
      populate: ['parent'],
    });
    expect(found.parent.slug).toBe('crop-insurance');
  });
});
