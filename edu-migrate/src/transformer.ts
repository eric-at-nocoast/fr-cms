import * as cheerio from 'cheerio';
import type { Recipe, FieldRule } from './recipes/types';
import { htmlToBlocks } from './html-to-blocks';
import {
  DATASET_VERSION,
  type WebflowItem,
  type WebflowAsset,
  type AssetRef,
  type BlockNode,
  type BodyBlock,
  type CoverageEntry,
  type Disposition,
  type MissingAlt,
} from './types';

export interface TransformResult {
  record: Record<string, unknown>;
  assets: AssetRef[];
  coverage: CoverageEntry[];
  missingAlt: MissingAlt[];
}

// edu-page recipes assemble their composite blocks into `body`; everything else has no body field.
const BODY_TARGETS = new Set(['edu-page']);

// Resource.category Strapi enum. Anything that doesn't match falls back to `finance`.
const RESOURCE_CATEGORY_ENUM = new Set(['crop', 'livestock', 'fish', 'honey-bee', 'finance']);

const EXCERPT_MAX = 280;

/**
 * Transform a single Webflow item into a Strapi seed record using a recipe.
 *
 * Rules are walked in order. Asset fields become `AssetRef` placeholders (the downloader fills
 * `file`, the importer uploads). Every `fieldData` key touched by a rule is recorded in coverage;
 * any key NOT referenced by any rule is recorded as `unmapped` (lossless guard). The composite
 * `block` rules for edu-page targets assemble into a single ordered `body` array.
 */
export function transformItem(
  item: WebflowItem,
  recipe: Recipe,
  _topicIdBySlug: Map<string, string>
): TransformResult {
  const record: Record<string, unknown> = {};
  const assets: AssetRef[] = [];
  const coverage: CoverageEntry[] = [];
  const missingAlt: MissingAlt[] = [];
  const body: BodyBlock[] = [];

  const fieldData = item.fieldData ?? {};
  const collection = recipe.source;
  const seen = new Set<string>();
  const itemSlug = plainString(fieldData['slug']) || item.id;

  const cover = (field: string, disposition: Disposition, note?: string) => {
    seen.add(field);
    coverage.push({ collection, field, disposition, ...(note ? { note } : {}) });
  };

  const buildAssetRef = (field: string): AssetRef | undefined => {
    const raw = fieldData[field] as WebflowAsset | undefined;
    if (!raw || typeof raw !== 'object') return undefined;
    const alt = raw.alt ?? '';
    // Carry the source url so the downloader (Task 7) knows what to fetch.
    const ref: AssetRef = { fileId: raw.fileId ?? '', file: '', alt, url: raw.url ?? '' };
    if (!raw.alt) {
      missingAlt.push({ collection, itemSlug, field, file: raw.url ?? '' });
    }
    return ref;
  };

  for (const rule of recipe.rules) {
    switch (rule.kind) {
      case 'scalar': {
        const value = scalarValue(fieldData[rule.from]);
        if (value !== undefined) {
          if (Array.isArray(record[rule.to])) {
            // Safety net: a richtext/richtextAppend rule already placed blocks into this target.
            // Overwriting with a scalar string would silently destroy block content — skip and warn.
            cover(rule.from, 'error', 'scalar would overwrite blocks; skipped');
            break;
          }
          record[rule.to] = normalizeScalar(rule.to, stripHtmlIfHtml(value));
        }
        cover(rule.from, 'mapped-field');
        break;
      }

      case 'asset': {
        const ref = buildAssetRef(rule.from);
        if (ref) {
          record[rule.to] = ref;
          assets.push(ref);
        }
        cover(rule.from, 'mapped-field');
        break;
      }

      case 'topic': {
        const ref = fieldData[rule.from] as unknown;
        const id =
          ref && typeof ref === 'object' && 'id' in ref
            ? (ref as { id: string }).id
            : (ref as string | undefined);
        if (recipe.fixedTopicSlug) {
          record.topicSlug = recipe.fixedTopicSlug;
        } else if (id) {
          record.topicSourceId = id;
        }
        cover(rule.from, 'mapped-field');
        break;
      }

      case 'richtext': {
        record[rule.to] = htmlToBlocks(String(fieldData[rule.from] ?? ''));
        cover(rule.from, 'mapped-field');
        break;
      }

      case 'array': {
        const collected: string[] = [];
        for (const f of rule.froms) {
          const value = plainString(fieldData[f]);
          if (value) collected.push(value);
          cover(f, 'mapped-field');
        }
        const existing = Array.isArray(record[rule.to]) ? (record[rule.to] as string[]) : [];
        record[rule.to] = [...existing, ...collected];
        break;
      }

      case 'firstUrl': {
        const url = firstHref(String(fieldData[rule.from] ?? ''));
        if (url) record[rule.to] = url;
        cover(rule.from, 'mapped-field');
        break;
      }

      case 'richtextAppend': {
        const existing = Array.isArray(record[rule.to]) ? (record[rule.to] as BlockNode[]) : [];
        const appended: BlockNode[] = [];
        for (const f of rule.froms) {
          appended.push(...htmlToBlocks(String(fieldData[f] ?? '')));
          cover(f, 'mapped-field');
        }
        record[rule.to] = [...existing, ...appended];
        break;
      }

      case 'excerpt': {
        const text = stripHtml(String(fieldData[rule.from] ?? ''));
        if (text) record[rule.to] = truncate(text, EXCERPT_MAX);
        // Note: `from` is often shared with a richtext rule (e.g. description-new). Marking it
        // here is harmless — `seen` dedupes, and coverage records the field as mapped.
        cover(rule.from, 'mapped-field');
        break;
      }

      case 'skip': {
        cover(rule.from, 'skipped');
        break;
      }

      case 'block': {
        const block = buildBlock(rule, fieldData, cover, buildAssetRef, assets);
        if (block) body.push(block);
        break;
      }
    }
  }

  // Apply fixedTopicSlug unconditionally — recipes that use this property omit the {kind:'topic'}
  // rule (they use {kind:'skip'} instead), so the case 'topic' handler never runs for them.
  if (recipe.fixedTopicSlug) {
    record.topicSlug = recipe.fixedTopicSlug;
  }

  if (BODY_TARGETS.has(recipe.target)) {
    record.body = body;
    if (recipe.kind) record.kind = recipe.kind;
  }

  // Lossless guard: any source field not referenced by any rule is recorded as unmapped.
  for (const field of Object.keys(fieldData)) {
    if (!seen.has(field)) cover(field, 'unmapped');
  }

  record.sourceId = item.id;
  record.origin = 'farmraise';
  record.sourceVersion = DATASET_VERSION;

  return { record, assets, coverage, missingAlt };
}

function buildBlock(
  rule: Extract<FieldRule, { kind: 'block' }>,
  fieldData: Record<string, unknown>,
  cover: (field: string, d: Disposition, note?: string) => void,
  buildAssetRef: (field: string) => AssetRef | undefined,
  assets: AssetRef[]
): BodyBlock | undefined {
  const component = rule.component;
  const block: BodyBlock = { __component: component };
  let hasContent = false;

  if (component === 'blocks.card-grid') {
    // Copy any scalar fields declared on the grid itself (e.g. heading).
    for (const [target, source] of Object.entries(rule.fields)) {
      const value = scalarValue(fieldData[source]);
      cover(source, 'mapped-block');
      if (value !== undefined) {
        block[target] = stripHtmlIfHtml(value);
        hasContent = true;
      }
    }

    if (rule.cards && rule.cards.length) {
      // Paired cards: each CardSpec maps named source fields → one card.
      const items: Record<string, unknown>[] = [];
      for (const spec of rule.cards) {
        const card: Record<string, unknown> = {};
        if (spec.title) {
          cover(spec.title, 'mapped-block');
          const t = scalarValue(fieldData[spec.title]);
          if (t !== undefined && t.trim()) card.title = stripHtmlIfHtml(t).trim();
        }
        if (spec.content) {
          const joined = spec.content
            .map((f) => {
              cover(f, 'mapped-block');
              return String(fieldData[f] ?? '');
            })
            .filter((s) => s.trim())
            .join('\n');
          const blocks = htmlToBlocks(joined);
          if (blocks.length) card.content = blocks;
        }
        if (spec.linkUrl) {
          cover(spec.linkUrl, 'mapped-block');
          const raw = String(fieldData[spec.linkUrl] ?? '');
          const url = looksLikeHtml(raw) ? firstHref(raw) : raw.trim();
          if (url) {
            card.linkUrl = url;
            if (spec.linkLabel) card.linkLabel = spec.linkLabel;
          }
        }
        if (Object.keys(card).length) items.push(card);
      }
      if (items.length) {
        block.items = items;
        hasContent = true;
      }
      return hasContent ? block : undefined;
    }

    // Legacy: one content-only card per html field.
    const items: { content: BlockNode[] }[] = [];
    for (const f of rule.html ?? []) {
      cover(f, 'mapped-block');
      const blocks = htmlToBlocks(String(fieldData[f] ?? ''));
      if (blocks.length) items.push({ content: blocks });
    }
    if (items.length) {
      block.items = items;
      hasContent = true;
    }
    return hasContent ? block : undefined;
  }

  // section / image-text / rich-text: html fields become a single blocks body.
  // section/image-text additionally resolve any `image` field to an AssetRef.
  // All other components (callout-cta, html-embed, video, ...) copy named scalar fields verbatim.
  const blocksKey =
    component === 'blocks.section'
      ? 'body'
      : component === 'blocks.image-text' || component === 'blocks.rich-text'
        ? 'content'
        : null;

  // Resolve named fields.
  for (const [target, source] of Object.entries(rule.fields)) {
    cover(source, 'mapped-block');
    if (target === 'image') {
      const ref = buildAssetRef(source);
      if (ref) {
        block.image = ref;
        assets.push(ref);
        hasContent = true;
      }
      continue;
    }
    const value = scalarValue(fieldData[source]);
    if (value !== undefined) {
      block[target] = stripHtmlIfHtml(value);
      hasContent = true;
    }
  }

  // Assemble html fields into the blocks body/content.
  const htmlFields = rule.html ?? [];
  if (htmlFields.length) {
    const joined = htmlFields
      .map((f) => {
        cover(f, 'mapped-block');
        return String(fieldData[f] ?? '');
      })
      .filter((s) => s.trim())
      .join('\n');
    const blocks = htmlToBlocks(joined);
    if (blocks.length) {
      // rich-text uses `content`; section uses `body`; image-text uses `content`.
      const key = blocksKey ?? 'content';
      block[key] = blocks;
      hasContent = true;
    }
  }

  return hasContent ? block : undefined;
}

// --- helpers ---

/** Coerce a Webflow scalar field to a string (numbers/dates included); undefined if empty.
 *  If the value is a non-null object with a string `url` property (a Webflow VideoLink),
 *  returns `value.url` so that video block fields resolve to the URL string.
 */
function scalarValue(value: unknown): string | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (
    typeof value === 'object' &&
    'url' in (value as object) &&
    typeof (value as Record<string, unknown>).url === 'string'
  ) {
    return (value as Record<string, unknown>).url as string;
  }
  return undefined;
}

/** Plain-text string of a field, HTML stripped, trimmed; '' if empty. */
function plainString(value: unknown): string {
  const s = scalarValue(value);
  if (s === undefined) return '';
  return stripHtmlIfHtml(s).trim();
}

function looksLikeHtml(s: string): boolean {
  return /<[a-z][\s\S]*>/i.test(s);
}

/** If a value contains HTML tags, strip to plain text; otherwise return as-is. */
function stripHtmlIfHtml(s: string): string {
  return looksLikeHtml(s) ? stripHtml(s) : s;
}

function stripHtml(html: string): string {
  if (!html) return '';
  if (!looksLikeHtml(html)) return html.trim();
  const $ = cheerio.load(`<root>${html}</root>`, null, false);
  return $('root').text().replace(/\s+/g, ' ').trim();
}

function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  const slice = text.slice(0, max);
  const lastSpace = slice.lastIndexOf(' ');
  return (lastSpace > 0 ? slice.slice(0, lastSpace) : slice).trimEnd() + '…';
}

function firstHref(html: string): string {
  if (!html) return '';
  const $ = cheerio.load(`<root>${html}</root>`, null, false);
  const href = $('a[href]').first().attr('href');
  return href ?? '';
}

/**
 * Per-target scalar normalization.
 *  - programType: map source string to the Strapi enum.
 *  - category (resource): map to Resource.category enum, default `finance`.
 *    NOTE: the source value is the category REF id (resolves to a name only at import time),
 *    so unless it already matches an enum string it falls back to `finance`. This is a known
 *    limitation; name-based mapping is deferred to import.
 */
function normalizeScalar(target: string, value: string): string {
  if (target === 'programType') return normalizeProgramType(value);
  if (target === 'category') return normalizeResourceCategory(value);
  return value;
}

function normalizeProgramType(value: string): string {
  const v = value.toLowerCase();
  if (v.includes('loan')) return 'loan';
  if (v.includes('disaster')) return 'disaster-assistance';
  if (v.includes('cost') || v.includes('share')) return 'cost-share';
  if (v.includes('service')) return 'service';
  return 'other';
}

function normalizeResourceCategory(value: string): string {
  const v = value.trim().toLowerCase();
  return RESOURCE_CATEGORY_ENUM.has(v) ? v : 'finance';
}
