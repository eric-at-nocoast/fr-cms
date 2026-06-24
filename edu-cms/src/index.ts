import type { Core } from '@strapi/types';
import { runSeed } from './bootstrap-seed';

export default {
  register() {},
  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    await runSeed(strapi);
  },
};
