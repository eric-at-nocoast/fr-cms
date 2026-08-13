import type { WebflowCollection, WebflowItem } from './types';

type FetchFn = typeof fetch;
const BASE = 'https://api.webflow.com/v2';

export class WebflowClient {
  constructor(
    private token: string,
    private fetchFn: FetchFn = fetch,
    private pageLimit = 100
  ) {}

  private async get(path: string): Promise<any> {
    for (let attempt = 0; attempt < 2; attempt++) {
      const res = await this.fetchFn(`${BASE}${path}`, {
        headers: { Authorization: `Bearer ${this.token}`, 'accept-version': '2.0.0' },
      });
      if (res.status === 429 && attempt === 0) {
        const wait = Number(res.headers.get('retry-after') ?? '1') * 1000;
        await new Promise((r) => setTimeout(r, wait));
        continue;
      }
      if (!res.ok) throw new Error(`Webflow ${path} -> HTTP ${res.status}`);
      return res.json();
    }
    throw new Error(`Webflow ${path} -> rate limited`);
  }

  async listCollections(siteId: string): Promise<WebflowCollection[]> {
    const d = await this.get(`/sites/${siteId}/collections`);
    return d.collections as WebflowCollection[];
  }
  async getCollection(id: string): Promise<WebflowCollection> {
    return (await this.get(`/collections/${id}`)) as WebflowCollection;
  }
  async listAllItems(collectionId: string): Promise<WebflowItem[]> {
    const items: WebflowItem[] = [];
    let offset = 0;
    for (;;) {
      const d = await this.get(
        `/collections/${collectionId}/items?limit=${this.pageLimit}&offset=${offset}`
      );
      items.push(...(d.items as WebflowItem[]));
      const total = d.pagination?.total ?? items.length;
      offset += d.items.length;
      if (d.items.length === 0 || items.length >= total) break;
    }
    return items;
  }
}
