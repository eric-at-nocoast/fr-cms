import { setupStrapi, teardownStrapi } from './helpers/strapi';
import type { Core } from '@strapi/types';

describe('Event', () => {
  let strapi: Core.Strapi;
  beforeAll(async () => {
    strapi = await setupStrapi();
  });
  afterAll(async () => {
    await teardownStrapi();
  });

  it('stores an event with start/end + registration', async () => {
    expect(strapi.contentType('api::event.event')).toBeDefined();
    const e = await strapi.documents('api::event.event').create({
      data: {
        title: 'FSA Office Hours',
        startsAt: '2026-07-01T15:00:00.000Z',
        endsAt: '2026-07-01T16:00:00.000Z',
        location: 'Virtual',
        registrationUrl: 'https://example.gov/register',
        origin: 'farmraise',
      },
    });
    const found = await strapi.documents('api::event.event').findOne({ documentId: e.documentId });
    expect(found.location).toBe('Virtual');
  });
});
