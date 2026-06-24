import { setupStrapi, teardownStrapi } from './helpers/strapi';
import type { Core } from '@strapi/types';

describe('EduPage', () => {
  let strapi: Core.Strapi;
  beforeAll(async () => {
    strapi = await setupStrapi();
  });
  afterAll(async () => {
    await teardownStrapi();
  });

  it('is registered with a dynamic-zone body', () => {
    const ct = strapi.contentType('api::edu-page.edu-page');
    expect(ct).toBeDefined();
    expect(ct.attributes.body.type).toBe('dynamiczone');
    expect(ct.attributes.kind.type).toBe('enumeration');
  });

  it('stores a body with mixed blocks via documents', async () => {
    const page = await strapi.documents('api::edu-page.edu-page').create({
      data: {
        title: 'Crop Insurance 101',
        slug: 'crop-insurance-101',
        kind: 'article',
        summary: 'Intro to crop insurance.',
        origin: 'farmraise',
        seo: { metaTitle: 'Crop Insurance 101', noindex: false },
        body: [
          {
            __component: 'blocks.rich-text',
            content: [
              {
                type: 'paragraph',
                children: [{ type: 'text', text: 'Federal crop insurance...' }],
              },
            ],
          },
          {
            __component: 'blocks.accordion',
            heading: 'Federal Crop Insurance',
            items: [
              {
                label: 'Government-Backed',
                body: [{ type: 'paragraph', children: [{ type: 'text', text: 'Subsidized.' }] }],
              },
            ],
          },
          {
            __component: 'blocks.embed',
            embedType: 'resource-finder',
            config: { tool: 'crop-insurance-finder' },
          },
        ],
      },
    });
    const found = await strapi.documents('api::edu-page.edu-page').findOne({
      documentId: page.documentId,
      populate: { body: true, seo: true },
    });
    expect(found.body).toHaveLength(3);
    expect(found.body[1].__component).toBe('blocks.accordion');
    expect(found.seo.metaTitle).toBe('Crop Insurance 101');
  });
});
