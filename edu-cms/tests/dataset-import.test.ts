import { setupStrapi, teardownStrapi } from './helpers/strapi';
import { importDataset } from '../database/seeds/import-dataset';
import path from 'path';
import type { Core } from '@strapi/types';

const DIR = path.join(__dirname, 'fixtures', 'dataset-mini');

describe('dataset import', () => {
  let strapi: Core.Strapi;
  beforeAll(async () => {
    strapi = await setupStrapi();
  });
  afterAll(async () => {
    await teardownStrapi();
  });

  it('imports records and links topic, idempotently', async () => {
    await importDataset(strapi, DIR);
    await importDataset(strapi, DIR);
    const topics = await strapi
      .documents('api::topic.topic')
      .findMany({ filters: { sourceId: { $eq: 'cat1' } } });
    expect(topics).toHaveLength(1);
    const pages = await strapi.documents('api::edu-page.edu-page').findMany({
      filters: { sourceId: { $eq: 'page1' } },
      populate: ['topic', 'heroImage'],
    });
    expect(pages).toHaveLength(1);
    expect((pages[0] as any).topic?.slug).toBe('crop-insurance');
    expect((pages[0] as any).heroImage?.alternativeText).toBe('Crops');
  });
});
