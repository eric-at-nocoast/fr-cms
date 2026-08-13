import { WebflowClient } from '../src/webflow-client';

function jsonResponse(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return {
    ok: status < 400,
    status,
    headers: { get: (k: string) => headers[k.toLowerCase()] ?? null },
    json: async () => body,
  } as any;
}

it('paginates listAllItems', async () => {
  const calls: string[] = [];
  const fetchStub = async (url: string) => {
    calls.push(url);
    if (url.includes('offset=0'))
      return jsonResponse({
        items: [{ id: '1', fieldData: {} }],
        pagination: { total: 2, limit: 1, offset: 0 },
      });
    return jsonResponse({
      items: [{ id: '2', fieldData: {} }],
      pagination: { total: 2, limit: 1, offset: 1 },
    });
  };
  const c = new WebflowClient('tok', fetchStub as any, 1);
  const items = await c.listAllItems('col');
  expect(items.map((i) => i.id)).toEqual(['1', '2']);
  expect(calls).toHaveLength(2);
});

it('retries once on 429', async () => {
  let n = 0;
  const fetchStub = async () => {
    n += 1;
    if (n === 1) return jsonResponse({}, 429, { 'retry-after': '0' });
    return jsonResponse({ items: [], pagination: { total: 0, limit: 100, offset: 0 } });
  };
  const c = new WebflowClient('tok', fetchStub as any);
  await c.listAllItems('col');
  expect(n).toBe(2);
});
