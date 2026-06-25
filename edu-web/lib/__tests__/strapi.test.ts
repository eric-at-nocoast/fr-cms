// @vitest-environment node
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { getEduPage, listProgramUpdates } from '../strapi';

const ORIGINAL_FETCH = global.fetch;

/** Mock a Response complete enough for @strapi/client (ok/status/json). */
function mockFetch(payload: unknown) {
  global.fetch = vi.fn(async (url: string) => ({
    ok: true,
    status: 200,
    url: String(url),
    json: async () => payload,
    text: async () => JSON.stringify(payload),
  })) as unknown as typeof fetch;
}

function lastUrl(): string {
  const arg = (global.fetch as any).mock.calls[0][0];
  // @strapi/client may pass a Request object rather than a URL string.
  if (arg && typeof arg === 'object' && 'url' in arg) return String(arg.url);
  return String(arg);
}

describe('lib/strapi', () => {
  beforeEach(() => {
    process.env.STRAPI_URL = 'http://cms.test';
  });
  afterEach(() => {
    global.fetch = ORIGINAL_FETCH;
    vi.restoreAllMocks();
  });

  it('getEduPage returns the first matching page or null', async () => {
    mockFetch({
      data: [
        {
          id: 1,
          title: 'Crop Insurance 101',
          slug: 'crop-insurance-101',
          kind: 'article',
          body: [{ __component: 'blocks.rich-text', content: [] }],
          seo: { metaTitle: 'Crop Insurance 101' },
          topic: { id: 2, name: 'Crop Insurance', slug: 'crop-insurance' },
        },
      ],
      meta: {},
    });
    const page = await getEduPage('crop-insurance', 'crop-insurance-101');
    expect(page?.slug).toBe('crop-insurance-101');
    // @strapi/client targets the /api base and serializes status + locale into the query.
    expect(lastUrl()).toContain('/api/edu-pages');
    expect(lastUrl()).toContain('status');
    expect(lastUrl()).toContain('locale');
  });

  it('getEduPage returns null when no data', async () => {
    mockFetch({ data: [], meta: {} });
    const page = await getEduPage('x', 'y');
    expect(page).toBeNull();
  });

  it('listProgramUpdates requests publishDate desc sort', async () => {
    mockFetch({ data: [], meta: {} });
    await listProgramUpdates();
    expect(lastUrl()).toContain('sort');
    expect(lastUrl()).toContain('publishDate');
  });
});
