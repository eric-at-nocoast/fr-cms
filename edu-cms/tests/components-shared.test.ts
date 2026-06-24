import { setupStrapi, teardownStrapi } from './helpers/strapi';
import type { Core } from '@strapi/types';

describe('shared + config components', () => {
  let strapi: Core.Strapi;
  beforeAll(async () => {
    strapi = await setupStrapi();
  });
  afterAll(async () => {
    await teardownStrapi();
  });

  it.each(['shared.seo', 'config.theme', 'config.nav-item'])('registers component %s', (uid) => {
    expect(strapi.components[uid as keyof typeof strapi.components]).toBeDefined();
  });

  it('seo has the expected attributes', () => {
    const attrs = strapi.components['shared.seo'].attributes;
    expect(attrs.metaTitle.type).toBe('string');
    expect(attrs.noindex.type).toBe('boolean');
  });
});
