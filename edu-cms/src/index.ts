import type { Core } from '@strapi/types';
import { runSeed } from './bootstrap-seed';
import { grantPublicRead } from './grant-public-read';
import { revokeAdminMarketplace } from './revoke-admin-marketplace';

export default {
  register() {},
  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    await grantPublicRead(strapi);
    // Must stay in bootstrap — see the ordering note in revoke-admin-marketplace.ts.
    await revokeAdminMarketplace(strapi);
    await runSeed(strapi);
  },
};
