import { setupStrapi, teardownStrapi } from './helpers/strapi';
import type { Core } from '@strapi/types';

const ZONE_MEMBERS = [
  'blocks.rich-text',
  'blocks.accordion',
  'blocks.comparison',
  'blocks.callout-cta',
  'blocks.media',
  'blocks.embed',
  'blocks.card-grid',
  'blocks.steps',
  'blocks.video',
  'blocks.promo',
];

describe('body-block components', () => {
  let strapi: Core.Strapi;
  beforeAll(async () => {
    strapi = await setupStrapi();
  });
  afterAll(async () => {
    await teardownStrapi();
  });

  it.each(ZONE_MEMBERS)('registers %s', (uid) => {
    expect(strapi.components[uid as keyof typeof strapi.components]).toBeDefined();
  });

  it('embed exposes embedType + config', () => {
    const attrs = strapi.components['blocks.embed'].attributes;
    expect(attrs.embedType.type).toBe('enumeration');
    expect(attrs.config.type).toBe('json');
  });

  it('promo carries vendor-marketing fields', () => {
    const attrs = strapi.components['blocks.promo'].attributes;
    expect(attrs.socialProof.type).toBe('string');
  });
});
