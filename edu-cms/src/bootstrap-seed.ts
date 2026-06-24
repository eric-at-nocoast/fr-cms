import type { Core } from '@strapi/types';
import { seedCropInsurance } from '../database/seeds/crop-insurance-101';

export async function runSeed(strapi: Core.Strapi): Promise<void> {
  if (process.env.SEED_ON_BOOT === 'true') {
    await seedCropInsurance(strapi);
  }
}
