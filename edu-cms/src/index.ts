import type { Core } from '@strapi/types';
import { runSeed } from './bootstrap-seed';
import { grantPublicRead } from './grant-public-read';

export default {
  register() {},
  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    await grantPublicRead(strapi);
    await runSeed(strapi);
  },
};
