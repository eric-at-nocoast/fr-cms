import { setupStrapi, teardownStrapi } from './helpers/strapi';
import { grantPublicRead } from '../src/grant-public-read';
import type { Core } from '@strapi/types';

describe('public read permissions', () => {
  let strapi: Core.Strapi;
  beforeAll(async () => {
    strapi = await setupStrapi();
    await grantPublicRead(strapi);
  });
  afterAll(async () => {
    await teardownStrapi();
  });

  it('enables public find on edu-page and hub-config', async () => {
    const publicRole = await strapi.db
      .query('plugin::users-permissions.role')
      .findOne({ where: { type: 'public' } });
    const perms = await strapi.db.query('plugin::users-permissions.permission').findMany({
      where: { role: publicRole.id },
    });
    const actions = perms.map((p: any) => p.action);
    expect(actions).toContain('api::edu-page.edu-page.find');
    expect(actions).toContain('api::edu-page.edu-page.findOne');
    expect(actions).toContain('api::hub-config.hub-config.find');
  });
});
