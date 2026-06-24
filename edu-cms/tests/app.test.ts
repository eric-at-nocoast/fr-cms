import { setupStrapi, teardownStrapi } from './helpers/strapi';
import type { Core } from '@strapi/types';

describe('edu-cms app', () => {
  let strapi: Core.Strapi;

  beforeAll(async () => {
    strapi = await setupStrapi();
  });

  afterAll(async () => {
    await teardownStrapi();
  });

  it('boots and reports loaded', () => {
    expect(strapi.isLoaded).toBe(true);
  });
});
