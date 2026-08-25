import fs from 'node:fs';
import path from 'node:path';
import type { WebflowClient } from './webflow-client';
import { RECIPES, SKIP_COLLECTIONS } from './recipes/index';
import { transformItem } from './transformer';
import { downloadAssets } from './asset-downloader';
import { renderCoverageMd, renderMissingAltCsv } from './reporter';
import { DATASET_VERSION, type AssetRef, type CoverageEntry, type MissingAlt } from './types';

// Map recipe target to JSON output filename (plural)
const TARGET_FILE: Record<string, string> = {
  topic: 'topics.json',
  'edu-page': 'edu-pages.json',
  program: 'programs.json',
  'program-update': 'program-updates.json',
  resource: 'resources.json',
};

export async function runPipeline(
  client: WebflowClient,
  siteId: string,
  outDir: string,
  fetchFn: typeof fetch = fetch
): Promise<{ counts: Record<string, number> }> {
  // 1. Fetch collections; build slug → id map
  const collections = await client.listCollections(siteId);
  const slugToId = new Map<string, string>(collections.map((c) => [c.slug, c.id]));

  const allAssets: AssetRef[] = [];
  const allCoverage: CoverageEntry[] = [];
  const allMissingAlt: MissingAlt[] = [];

  // Records grouped by target
  const recordsByTarget = new Map<string, Record<string, unknown>[]>();

  // 2. Run topic recipes FIRST
  const topicIdBySlug = new Map<string, string>();

  const topicRecipes = RECIPES.filter((r) => r.target === 'topic');
  for (const recipe of topicRecipes) {
    const collectionId = slugToId.get(recipe.source);
    if (!collectionId) {
      console.warn(`[pipeline] collection not found for topic recipe: ${recipe.source} — skipping`);
      continue;
    }
    const items = await client.listAllItems(collectionId);
    for (const item of items) {
      const result = transformItem(item, recipe, topicIdBySlug);
      allAssets.push(...result.assets);
      allCoverage.push(...result.coverage);
      allMissingAlt.push(...result.missingAlt);
      const record = result.record;
      if (!recordsByTarget.has(recipe.target)) recordsByTarget.set(recipe.target, []);
      recordsByTarget.get(recipe.target)!.push(record);

      // Build slug→id lookup for later resolution
      const slug = record.slug as string | undefined;
      if (slug) {
        topicIdBySlug.set(slug, item.id);
      }
    }
  }

  // 3. For each non-skip, non-topic recipe, fetch + transform
  const skipSet = new Set(SKIP_COLLECTIONS);
  const otherRecipes = RECIPES.filter((r) => r.target !== 'topic' && !skipSet.has(r.source));

  for (const recipe of otherRecipes) {
    const collectionId = slugToId.get(recipe.source);
    if (!collectionId) {
      console.warn(`[pipeline] collection not found for recipe: ${recipe.source} — skipping`);
      continue;
    }
    const items = await client.listAllItems(collectionId);
    for (const item of items) {
      const result = transformItem(item, recipe, topicIdBySlug);
      allAssets.push(...result.assets);
      allCoverage.push(...result.coverage);
      allMissingAlt.push(...result.missingAlt);
      if (!recordsByTarget.has(recipe.target)) recordsByTarget.set(recipe.target, []);
      recordsByTarget.get(recipe.target)!.push(result.record);
    }
  }

  // 4. Download assets
  await downloadAssets(allAssets, path.join(outDir, 'assets'), fetchFn);

  // 5. Write output files
  fs.mkdirSync(outDir, { recursive: true });
  fs.mkdirSync(path.join(outDir, 'reports'), { recursive: true });

  const counts: Record<string, number> = {};

  for (const [target, file] of Object.entries(TARGET_FILE)) {
    const records = recordsByTarget.get(target) ?? [];
    counts[target] = records.length;
    fs.writeFileSync(path.join(outDir, file), JSON.stringify(records, null, 2));
  }

  // Write manifest
  const manifest = {
    sourceVersion: DATASET_VERSION,
    generatedAt: new Date().toISOString(),
    siteId,
    counts,
    gitSha: process.env.GIT_SHA ?? null,
  };
  fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2));

  // Write reports
  fs.writeFileSync(path.join(outDir, 'reports', 'coverage.md'), renderCoverageMd(allCoverage));
  fs.writeFileSync(
    path.join(outDir, 'reports', 'missing-alt.csv'),
    renderMissingAltCsv(allMissingAlt)
  );

  return { counts };
}
