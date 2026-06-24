import { createStrapi, compileStrapi } from '@strapi/strapi';
import type { Core } from '@strapi/types';

let instance: Core.Strapi | undefined;

export async function setupStrapi(): Promise<Core.Strapi> {
  if (!instance) {
    const appContext = await compileStrapi();
    instance = await createStrapi(appContext).load();
  }
  return instance;
}

export async function teardownStrapi(): Promise<void> {
  if (instance) {
    await instance.destroy();
    instance = undefined;
  }
}
