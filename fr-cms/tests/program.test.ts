import { setupStrapi, teardownStrapi } from './helpers/strapi';
import type { Core } from '@strapi/types';

describe('Program', () => {
  let strapi: Core.Strapi;
  beforeAll(async () => {
    strapi = await setupStrapi();
  });
  afterAll(async () => {
    await teardownStrapi();
  });

  it('is registered and filterable by programType', async () => {
    expect(strapi.contentType('api::program.program')).toBeDefined();
    await strapi.documents('api::program.program').create({
      data: {
        name: 'ELAP',
        slug: 'elap',
        programType: 'disaster-assistance',
        maxAmount: 'N/A',
        origin: 'farmraise',
      },
    });
    const results = await strapi.documents('api::program.program').findMany({
      filters: { programType: { $eq: 'disaster-assistance' } },
    });
    expect(results.length).toBeGreaterThanOrEqual(1);
  });
});
