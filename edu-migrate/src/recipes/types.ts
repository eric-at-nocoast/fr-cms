/** A single paired card built from named Webflow source fields (used by card-grid block rules). */
export interface CardSpec {
  /** source field → card.title (plain text) */
  title?: string;
  /** source fields → card.content (RichText HTML → blocks, joined in order) */
  content?: string[];
  /** source field → card.linkUrl (extracts first <a href> if the field is RichText, else scalar) */
  linkUrl?: string;
  /** literal label for the card link */
  linkLabel?: string;
}

export type FieldRule =
  | { kind: 'scalar'; from: string; to: string }
  | { kind: 'asset'; from: string; to: string }
  | { kind: 'topic'; from: string }
  | { kind: 'richtext'; from: string; to: string }
  | {
      kind: 'block';
      component: string;
      fields: Record<string, string>;
      html?: string[];
      cards?: CardSpec[];
    }
  | { kind: 'skip'; from: string }
  /**
   * Collect each listed field's non-empty plain-text value into a JSON string array at `to`.
   * If multiple `array` rules target the same `to` (e.g. demographic1..5 and type2-2..4 both
   * target `tags`), the transformer CONCATENATES the resulting arrays into a single JSON array.
   */
  | { kind: 'array'; froms: string[]; to: string }
  /**
   * Parse the field's RichText HTML, extract the first <a href> URL, and write that URL
   * string to the scalar field `to`. If no link is found, `to` is left empty/null.
   */
  | { kind: 'firstUrl'; from: string; to: string }
  /**
   * Convert each listed RichText field to blocks and APPEND them (in order) to the blocks
   * field `to`. If a prior `richtext` rule already targets `to`, the transformer concatenates
   * these blocks after those already mapped — document this at call sites.
   */
  | { kind: 'richtextAppend'; froms: string[]; to: string }
  /**
   * Derive a plain-text excerpt by stripping HTML from the RichText field `from`, then write
   * the result to the scalar field `to`. The transformer truncates/trims as appropriate.
   */
  | { kind: 'excerpt'; from: string; to: string };

export interface Recipe {
  source: string;
  target: 'topic' | 'edu-page' | 'program' | 'program-update' | 'resource';
  kind?: 'article' | 'landing';
  fixedTopicSlug?: string;
  rules: FieldRule[];
}
