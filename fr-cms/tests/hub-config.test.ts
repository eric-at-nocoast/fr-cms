import { setupStrapi, teardownStrapi } from './helpers/strapi';
import type { Core } from '@strapi/types';

describe('HubConfig', () => {
  let strapi: Core.Strapi;
  beforeAll(async () => {
    strapi = await setupStrapi();
  });
  afterAll(async () => {
    await teardownStrapi();
  });

  it('is a single type with showVendorPromo defaulting to false', async () => {
    const ct = strapi.contentType('api::hub-config.hub-config');
    expect(ct.kind).toBe('singleType');
    expect(ct.attributes.showVendorPromo.type).toBe('boolean');
    expect(ct.attributes.origin).toBeUndefined();

    const cfg = await strapi.documents('api::hub-config.hub-config').create({
      data: { siteName: 'USDA FSA EDU Hub' },
    });
    const found = await strapi.documents('api::hub-config.hub-config').findOne({
      documentId: cfg.documentId,
    });
    expect(found.showVendorPromo).toBe(false);
  });
});
