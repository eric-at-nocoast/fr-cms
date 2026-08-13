import path from 'path';
import fs from 'fs';
import type { Core } from '@strapi/types';
import { importDataset } from '../database/seeds/import-dataset';

export async function runSeed(strapi: Core.Strapi): Promise<void> {
  if (process.env.SEED_ON_BOOT !== 'true') return;
  const dir = process.env.SEED_DATA_DIR ?? path.resolve(process.cwd(), 'database/seeds/data/v1');
  if (!fs.existsSync(path.join(dir, 'manifest.json'))) {
    strapi.log.warn(`[seed] no dataset at ${dir}; skipping`);
    return;
  }
  await importDataset(strapi, dir);
}
