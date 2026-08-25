import { setupStrapi, teardownStrapi } from './helpers/strapi';
import { revokeAdminMarketplace } from '../src/revoke-admin-marketplace';
import type { Core } from '@strapi/types';

const MARKETPLACE_ACTION = 'admin::marketplace.read';

describe('admin marketplace removal', () => {
  let strapi: Core.Strapi;
  beforeAll(async () => {
    // setupStrapi().load() runs the full register + bootstrap cycle, including the admin
    // plugin's resetSuperAdminPermissions() and then our own bootstrap hook. So this asserts
    // the real ordering, not just the function in isolation.
    strapi = await setupStrapi();
  });
  afterAll(async () => {
    await teardownStrapi();
  });

  it('leaves no role holding the marketplace permission after bootstrap', async () => {
    const perms = await strapi.db
      .query('admin::permission')
      .findMany({ where: { action: MARKETPLACE_ACTION } });

    expect(perms).toHaveLength(0);
  });

  it('still grants Super Admin its other permissions', async () => {
    // Guards against the revoke being over-broad — e.g. wiping the permission table outright,
    // which would also produce an empty result above.
    const perms = await strapi.db.query('admin::permission').findMany({});

    expect(perms.length).toBeGreaterThan(0);
    expect(perms.map((p: { action: string }) => p.action)).toContain('admin::webhooks.read');
  });

  it('is idempotent when the permission is already gone', async () => {
    await expect(revokeAdminMarketplace(strapi)).resolves.toBeUndefined();

    const perms = await strapi.db
      .query('admin::permission')
      .findMany({ where: { action: MARKETPLACE_ACTION } });

    expect(perms).toHaveLength(0);
  });
});
