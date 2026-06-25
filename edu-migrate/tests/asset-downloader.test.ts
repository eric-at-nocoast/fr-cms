import { downloadAssets } from '../src/asset-downloader';
import fs from 'fs';
import os from 'os';
import path from 'path';

it('downloads and rewrites file path, deduping by fileId', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'assets-'));
  let calls = 0;
  const fetchStub = async () => {
    calls++;
    return {
      ok: true,
      arrayBuffer: async () => new Uint8Array([1, 2, 3]).buffer,
      headers: { get: () => 'image/jpeg' },
    } as any;
  };
  const a = { fileId: 'abc', url: 'https://x.test/p.jpg', alt: '', file: '' };
  await downloadAssets([a, { ...a }], dir, fetchStub as any);
  expect(a.file).toBe('assets/abc.jpg');
  expect(fs.existsSync(path.join(dir, 'abc.jpg'))).toBe(true);
  expect(calls).toBe(1); // deduped
});

it('infers extension from content-type when URL has no ext', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'assets-'));
  const fetchStub = async () =>
    ({
      ok: true,
      arrayBuffer: async () => new Uint8Array([4, 5, 6]).buffer,
      headers: { get: (h: string) => (h === 'content-type' ? 'image/png' : null) },
    }) as any;
  const a = { fileId: 'def', url: 'https://x.test/noext', alt: '', file: '' };
  await downloadAssets([a], dir, fetchStub as any);
  expect(a.file).toBe('assets/def.png');
  expect(fs.existsSync(path.join(dir, 'def.png'))).toBe(true);
});

it('skips assets with no url', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'assets-'));
  let calls = 0;
  const fetchStub = async () => {
    calls++;
    return {} as any;
  };
  const a = { fileId: 'nourl', alt: '', file: '' };
  await downloadAssets([a], dir, fetchStub as any);
  expect(calls).toBe(0);
  expect(a.file).toBe(''); // untouched
});

it('skips re-download if file already exists on disk', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'assets-'));
  // Pre-write the file
  fs.writeFileSync(path.join(dir, 'ghi.jpg'), Buffer.from([9]));
  let calls = 0;
  const fetchStub = async () => {
    calls++;
    return {} as any;
  };
  const a = { fileId: 'ghi', url: 'https://x.test/p.jpg', alt: '', file: '' };
  await downloadAssets([a], dir, fetchStub as any);
  expect(calls).toBe(0);
  expect(a.file).toBe('assets/ghi.jpg');
});

it('skips failed asset downloads (non-2xx response)', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'assets-'));
  const fetchStub = async () =>
    ({
      ok: false,
      status: 404,
      headers: { get: () => null },
    }) as any;
  const a = { fileId: 'failed', url: 'https://x.test/missing.jpg', alt: '', file: '' };
  await downloadAssets([a], dir, fetchStub as any);
  // Should not write any file
  expect(fs.existsSync(path.join(dir, 'failed.jpg'))).toBe(false);
  // file property should remain untouched
  expect(a.file).toBe('');
});
