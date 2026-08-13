import { setupStrapi, teardownStrapi } from './helpers/strapi';
import { importDataset } from '../database/seeds/import-dataset';
import path from 'path';
import type { Core } from '@strapi/types';

const DIR = path.join(__dirname, 'fixtures', 'dataset-mini');

describe('dataset import idempotency', () => {
  let strapi: Core.Strapi;
  beforeAll(async () => {
    strapi = await setupStrapi();
  });
  afterAll(async () => {
    await teardownStrapi();
  });

  it('does not duplicate content when run twice', async () => {
    await importDataset(strapi, DIR);
    await importDataset(strapi, DIR);

    const topicCount = (
      await strapi
        .documents('api::topic.topic')
        .findMany({ filters: { sourceId: { $eq: 'cat1' } } })
    ).length;
    expect(topicCount).toBe(1);

    const pageCount = (
      await strapi
        .documents('api::edu-page.edu-page')
        .findMany({ filters: { sourceId: { $eq: 'page1' } } })
    ).length;
    expect(pageCount).toBe(1);
  });
});
