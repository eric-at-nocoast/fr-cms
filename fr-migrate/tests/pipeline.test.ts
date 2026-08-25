import { runPipeline } from '../src/pipeline';
import fs from 'fs';
import os from 'os';
import path from 'path';

it('writes dataset files and manifest', async () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'ds-'));
  const fakeClient: any = {
    listCollections: async () => [
      { id: 'rc', slug: 'resource-category', displayName: 'Resource Categories', fields: [] },
      { id: 'ci', slug: 'crop-insurance', displayName: 'Crop Insurances', fields: [] },
    ],
    listAllItems: async (id: string) =>
      id === 'rc'
        ? [{ id: 'cat1', fieldData: { name: 'Crop Insurance', slug: 'crop-insurance' } }]
        : [require('./fixtures/crop-insurance.item.json')],
  };
  const noFetch = async () =>
    ({
      ok: true,
      arrayBuffer: async () => new ArrayBuffer(0),
      headers: { get: () => 'image/jpeg' },
    }) as any;
  const { counts } = await runPipeline(fakeClient, 'site', out, noFetch);
  expect(fs.existsSync(path.join(out, 'topics.json'))).toBe(true);
  expect(fs.existsSync(path.join(out, 'edu-pages.json'))).toBe(true);
  expect(fs.existsSync(path.join(out, 'manifest.json'))).toBe(true);
  expect(fs.existsSync(path.join(out, 'reports', 'coverage.md'))).toBe(true);
  expect(counts['edu-page']).toBe(1);
});
