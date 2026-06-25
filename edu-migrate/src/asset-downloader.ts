import fs from 'node:fs';
import path from 'node:path';
import type { AssetRef } from './types';

const CONTENT_TYPE_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/svg+xml': 'svg',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

function extFromUrl(url: string): string {
  try {
    const pathname = new URL(url).pathname;
    const ext = path.extname(pathname).replace(/^\./, '').toLowerCase();
    return ext || '';
  } catch {
    return '';
  }
}

function extFromContentType(contentType: string | null): string {
  if (!contentType) return 'jpg';
  const base = contentType.split(';')[0].trim().toLowerCase();
  return CONTENT_TYPE_EXT[base] ?? 'jpg';
}

export async function downloadAssets(
  assets: AssetRef[],
  destDir: string,
  fetchFn: typeof fetch = fetch
): Promise<void> {
  fs.mkdirSync(destDir, { recursive: true });

  const processed = new Set<string>();

  for (const asset of assets) {
    if (!asset.url) continue;

    const { fileId, url } = asset;

    // Infer ext from URL first, fall back to content-type after fetch
    const urlExt = extFromUrl(url);

    if (processed.has(fileId)) {
      // Already fetched this run — we know the filename; reuse the ext from what was written
      // Find what was written: look for fileId.* in destDir
      const written = fs.readdirSync(destDir).find((f) => f.startsWith(fileId + '.'));
      if (written) {
        asset.file = 'assets/' + written;
      }
      continue;
    }

    // Check if already on disk (from a previous run)
    if (urlExt) {
      const existing = path.join(destDir, `${fileId}.${urlExt}`);
      if (fs.existsSync(existing)) {
        asset.file = `assets/${fileId}.${urlExt}`;
        processed.add(fileId);
        continue;
      }
    } else {
      // No ext from URL — check if any file with this fileId exists
      const existing = fs.readdirSync(destDir).find((f) => f.startsWith(fileId + '.'));
      if (existing) {
        asset.file = 'assets/' + existing;
        processed.add(fileId);
        continue;
      }
    }

    // Fetch the asset
    const res = await fetchFn(url);
    if (!res.ok) {
      continue;
    }

    const contentType = res.headers.get('content-type');
    const ext = urlExt || extFromContentType(contentType);
    const sanitizedFileId = path.basename(fileId);
    const filename = `${sanitizedFileId}.${ext}`;
    const dest = path.join(destDir, filename);

    const buffer = await res.arrayBuffer();
    fs.writeFileSync(dest, Buffer.from(buffer));

    asset.file = 'assets/' + filename;
    processed.add(fileId);
  }
}
