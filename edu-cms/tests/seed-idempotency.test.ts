import { setupStrapi, teardownStrapi } from './helpers/strapi';
import { seedCropInsurance } from '../database/seeds/crop-insurance-101';
import type { Core } from '@strapi/types';

describe('crop-insurance seed idempotency', () => {
  let strapi: Core.Strapi;
  beforeAll(async () => {
    strapi = await setupStrapi();
  });
  afterAll(async () => {
    await teardownStrapi();
  });

  it('does not duplicate content when run twice', async () => {
    await seedCropInsurance(strapi);
    await seedCropInsurance(strapi);

    const count = async (uid: any, slug: string) =>
      (await strapi.documents(uid).findMany({ filters: { slug: { $eq: slug } } })).length;

    expect(await count('api::topic.topic', 'crop-insurance')).toBe(1);
    expect(await count('api::edu-page.edu-page', 'crop-insurance-101')).toBe(1);
    expect(await count('api::program.program', 'wfrp')).toBe(1);
    expect(await count('api::program-update.program-update', 'rma-expands-wfrp')).toBe(1);
  });
});
