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
  'blocks.section',
  'blocks.image-text',
  'blocks.html-embed',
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

  it('section exposes kicker/heading/body/image/callout', () => {
    const a = strapi.components['blocks.section'].attributes;
    expect(a.kicker.type).toBe('string');
    expect(a.heading.type).toBe('string');
    expect(a.body.type).toBe('blocks');
    expect(a.image.type).toBe('media');
    expect(a.imagePosition.type).toBe('enumeration');
    expect(a.calloutText.type).toBe('text');
  });

  it('image-text exposes content/image/position', () => {
    const a = strapi.components['blocks.image-text'].attributes;
    expect(a.content.type).toBe('blocks');
    expect(a.image.type).toBe('media');
    expect(a.position.type).toBe('enumeration');
  });

  it('html-embed exposes title/src/html/embedKind', () => {
    const a = strapi.components['blocks.html-embed'].attributes;
    expect(a.src.type).toBe('string');
    expect(a.html.type).toBe('text');
    expect(a.embedKind.type).toBe('enumeration');
  });

  it('card gains rich content', () => {
    expect(strapi.components['blocks.card'].attributes.content.type).toBe('blocks');
  });

  it('embed gains src + title', () => {
    const a = strapi.components['blocks.embed'].attributes;
    expect(a.src.type).toBe('string');
    expect(a.title.type).toBe('string');
  });
});
