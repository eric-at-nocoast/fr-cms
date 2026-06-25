export type FieldRule =
  | { kind: 'scalar'; from: string; to: string }
  | { kind: 'asset'; from: string; to: string }
  | { kind: 'topic'; from: string }
  | { kind: 'richtext'; from: string; to: string }
  | { kind: 'block'; component: string; fields: Record<string, string>; html?: string[] }
  | { kind: 'skip'; from: string };

export interface Recipe {
  source: string;
  target: 'topic' | 'edu-page' | 'program' | 'program-update' | 'resource';
  kind?: 'article' | 'landing';
  fixedTopicSlug?: string;
  rules: FieldRule[];
}
