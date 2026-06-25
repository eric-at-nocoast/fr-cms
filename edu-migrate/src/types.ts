export const DATASET_VERSION = '1.0.0';

export interface WebflowAsset {
  fileId?: string;
  url?: string;
  alt?: string | null;
}
export interface WebflowItem {
  id: string;
  fieldData: Record<string, unknown>;
}
export interface WebflowCollection {
  id: string;
  slug: string;
  displayName: string;
  fields: WebflowField[];
}
export interface WebflowField {
  slug: string;
  type: string;
  isRequired?: boolean;
  validations?: Record<string, unknown>;
}

// Strapi blocks node (subset we emit)
export type Inline =
  | { type: 'text'; text: string; bold?: true; italic?: true }
  | { type: 'link'; url: string; children: { type: 'text'; text: string }[] };
export type BlockNode =
  | { type: 'paragraph'; children: Inline[] }
  | { type: 'heading'; level: number; children: Inline[] }
  | {
      type: 'list';
      format: 'unordered' | 'ordered';
      children: { type: 'list-item'; children: Inline[] }[];
    }
  | {
      type: 'image';
      image: { url: string; alternativeText?: string };
      children: { type: 'text'; text: '' }[];
    };

// Dataset record shapes (sourceId/origin/sourceVersion on all)
export interface AssetRef {
  fileId: string;
  file: string;
  alt: string;
  url?: string; // source Webflow URL; the downloader (Task 7) fetches it and fills `file`
} // file = relative path under assets/
export interface BaseRecord {
  sourceId: string;
  origin: 'farmraise';
  sourceVersion: string;
}
export interface TopicRecord extends BaseRecord {
  name: string;
  slug: string;
  description?: string;
  icon?: AssetRef;
}
export interface EduPageRecord extends BaseRecord {
  title: string;
  slug: string;
  kind: 'article' | 'landing';
  summary?: string;
  heroImage?: AssetRef;
  topicSourceId?: string;
  seo?: Record<string, unknown>;
  body: BodyBlock[];
}
export type BodyBlock = { __component: string; [k: string]: unknown };
export interface ProgramRecord extends BaseRecord {
  name: string;
  slug: string;
  description?: BlockNode[];
  programType?: string;
  fundUse?: string[];
  maxAmount?: string;
  deadline?: string;
  tags?: string[];
  moreInfoUrl?: string;
  topicSourceId?: string;
}
export interface ProgramUpdateRecord extends BaseRecord {
  title: string;
  slug: string;
  publishDate: string;
  excerpt?: string;
  body?: BlockNode[];
  officialUpdateLink?: string;
}
export interface ResourceRecord extends BaseRecord {
  title: string;
  category?: string;
  description?: string;
  googleSheetsUrl?: string;
  downloadUrl?: string;
}

// Coverage
export type Disposition =
  | 'mapped-field'
  | 'mapped-block'
  | 'fallback-richtext'
  | 'skipped'
  | 'unmapped'
  | 'error';
export interface CoverageEntry {
  collection: string;
  field: string;
  disposition: Disposition;
  note?: string;
}
export interface MissingAlt {
  collection: string;
  itemSlug: string;
  field: string;
  file: string;
}
