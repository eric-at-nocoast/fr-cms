import fs from 'fs';
import path from 'path';
import type { Core } from '@strapi/types';

type AssetRef = { fileId: string; file: string; alt: string };

const readJson = (dir: string, f: string): any[] => {
  const p = path.join(dir, f);
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : [];
};

async function findBySourceIdOrSlug(strapi: Core.Strapi, uid: any, rec: any) {
  const byId = rec.sourceId
    ? await strapi.documents(uid).findMany({ filters: { sourceId: { $eq: rec.sourceId } } })
    : [];
  if (byId[0]) return byId[0];
  const bySlug = rec.slug
    ? await strapi.documents(uid).findMany({ filters: { slug: { $eq: rec.slug } } })
    : [];
  return bySlug[0];
}

const uploadCache = new Map<string, number>();

async function uploadAsset(
  strapi: Core.Strapi,
  dir: string,
  asset: AssetRef
): Promise<number | undefined> {
  if (!asset?.file) return undefined;
  if (uploadCache.has(asset.fileId)) return uploadCache.get(asset.fileId);
  const abs = path.join(dir, asset.file);
  if (!fs.existsSync(abs)) return undefined;
  const stats = fs.statSync(abs);
  const name = path.basename(abs);
  const mime = mimeOf(name);

  // Strapi 5 upload service: upload({ data: { fileInfo, ...metas }, files: InputFile[] })
  // InputFile extends FormidableFile: { filepath, originalFilename, mimetype, size }
  const inputFile = {
    filepath: abs,
    originalFilename: name,
    mimetype: mime,
    size: stats.size,
    // FormidableFile fields required for type compatibility
    hash: '',
    lastModifiedDate: null,
    path: abs,
    name,
    type: mime,
  };

  const [file] = await strapi
    .plugin('upload')
    .service('upload')
    .upload({
      data: { fileInfo: { alternativeText: asset.alt ?? '', name } },
      files: [inputFile],
    });

  uploadCache.set(asset.fileId, file.id);
  return file.id;
}

function mimeOf(name: string): string {
  const e = name.toLowerCase().split('.').pop();
  if (e === 'png') return 'image/png';
  if (e === 'svg') return 'image/svg+xml';
  if (e === 'webp') return 'image/webp';
  return 'image/jpeg';
}

export async function importDataset(strapi: Core.Strapi, dir: string): Promise<void> {
  // Clear the module-level upload cache on each import so deduplication is
  // per-call (idempotent across two sequential imports from the same process).
  // We keep the map shared so within a single import, assets are not double-uploaded.
  uploadCache.clear();

  const topicDocIdBySource = new Map<string, string>();
  const topicDocIdBySlug = new Map<string, string>();

  // Topics first
  for (const rec of readJson(dir, 'topics.json')) {
    const existing = await findBySourceIdOrSlug(strapi, 'api::topic.topic', rec);
    const iconId = rec.icon ? await uploadAsset(strapi, dir, rec.icon) : undefined;
    const data: any = {
      name: rec.name,
      slug: rec.slug,
      description: rec.description,
      origin: rec.origin,
      sourceId: rec.sourceId,
      sourceVersion: rec.sourceVersion,
    };
    if (iconId) data.icon = iconId;
    const doc = existing
      ? await strapi.documents('api::topic.topic').update({ documentId: existing.documentId, data })
      : await strapi.documents('api::topic.topic').create({ data });
    await strapi.documents('api::topic.topic').publish({ documentId: doc.documentId });
    if (rec.sourceId) topicDocIdBySource.set(rec.sourceId, doc.documentId);
    if (rec.slug) topicDocIdBySlug.set(rec.slug, doc.documentId);
  }

  const resolveTopic = (rec: any): string | undefined =>
    rec.topicSlug
      ? topicDocIdBySlug.get(rec.topicSlug)
      : rec.topicSourceId
        ? topicDocIdBySource.get(rec.topicSourceId)
        : undefined;

  // Edu pages
  for (const rec of readJson(dir, 'edu-pages.json')) {
    const existing = await findBySourceIdOrSlug(strapi, 'api::edu-page.edu-page', rec);
    const heroId = rec.heroImage ? await uploadAsset(strapi, dir, rec.heroImage) : undefined;
    const topic = resolveTopic(rec);

    if (existing) {
      // On update: only refresh scalar/relation fields — do NOT re-send the body dynamic zone,
      // because existing component rows have DB ids that the raw JSON does not carry.
      // Also omit component fields (seo) if undefined to avoid Strapi trying to create/update
      // a component with an undefined value.
      const data: any = {
        title: rec.title,
        slug: rec.slug,
        kind: rec.kind ?? 'article',
        summary: rec.summary,
        origin: rec.origin,
        sourceId: rec.sourceId,
        sourceVersion: rec.sourceVersion,
      };
      if (rec.seo != null) data.seo = rec.seo;
      if (topic) data.topic = topic;
      if (heroId) data.heroImage = heroId;
      const doc = await strapi
        .documents('api::edu-page.edu-page')
        .update({ documentId: existing.documentId, data });
      await strapi.documents('api::edu-page.edu-page').publish({ documentId: doc.documentId });
    } else {
      const body = await uploadBodyAssets(strapi, dir, rec.body ?? []);
      const data: any = {
        title: rec.title,
        slug: rec.slug,
        kind: rec.kind ?? 'article',
        summary: rec.summary,
        body,
        origin: rec.origin,
        sourceId: rec.sourceId,
        sourceVersion: rec.sourceVersion,
      };
      if (rec.seo != null) data.seo = rec.seo;
      if (topic) data.topic = topic;
      if (heroId) data.heroImage = heroId;
      const doc = await strapi.documents('api::edu-page.edu-page').create({ data });
      await strapi.documents('api::edu-page.edu-page').publish({ documentId: doc.documentId });
    }
  }

  await importFlat(strapi, dir, 'programs.json', 'api::program.program', resolveTopic);
  await importFlat(strapi, dir, 'program-updates.json', 'api::program-update.program-update');
  await importFlat(strapi, dir, 'resources.json', 'api::resource.resource');
}

async function uploadBodyAssets(strapi: Core.Strapi, dir: string, body: any[]): Promise<any[]> {
  for (const block of body) {
    if (block.image?.file) block.image = await uploadAsset(strapi, dir, block.image);
    if (Array.isArray(block.items)) {
      for (const it of block.items) {
        if (it.image?.file) it.image = await uploadAsset(strapi, dir, it.image);
      }
    }
  }
  return body;
}

async function importFlat(
  strapi: Core.Strapi,
  dir: string,
  file: string,
  uid: any,
  resolveTopic?: (r: any) => string | undefined
) {
  for (const rec of readJson(dir, file)) {
    const existing = await findBySourceIdOrSlug(strapi, uid, rec);
    const { topicSourceId: _tsi, topicSlug: _ts, ...rest } = rec;
    const data: any = { ...rest };
    if (resolveTopic) {
      const t = resolveTopic(rec);
      if (t) data.topic = t;
    }
    const doc = existing
      ? await strapi.documents(uid).update({ documentId: existing.documentId, data })
      : await strapi.documents(uid).create({ data });
    await strapi.documents(uid).publish({ documentId: doc.documentId });
  }
}
