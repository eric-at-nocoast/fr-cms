import fs from 'fs';
import path from 'path';
import { createStrapi, compileStrapi } from '@strapi/strapi';
import type { Core } from '@strapi/types';

let instance: Core.Strapi | undefined;
let dbFile: string | undefined;

/**
 * Boot a Strapi instance backed by a DB file unique to this test file, so suites
 * running in the same process don't share state through a single SQLite database.
 */
export async function setupStrapi(): Promise<Core.Strapi> {
  if (!instance) {
    const unique = `test-${process.pid}-${Date.now()}-${Math.floor(Math.random() * 1e6)}.db`;
    dbFile = path.join('.tmp', unique);
    process.env.DATABASE_FILENAME = dbFile;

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
  if (dbFile) {
    const abs = path.join(__dirname, '..', '..', dbFile);
    fs.rmSync(abs, { force: true });
    dbFile = undefined;
  }
}
