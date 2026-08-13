// edu-web/lib/embed-policy.ts
// Pure, dependency-free embed routing. Server-safe (no DOM).

export type EmbedDecision =
  | { mode: 'svg'; svg: string }
  | { mode: 'iframe'; src: string; title?: string }
  | { mode: 'link'; href: string; title?: string }
  | { mode: 'placeholder'; title?: string };

/** Hosts whose iframes may render live. EMPTY by federal default (external → link). */
export const IFRAME_HOST_ALLOWLIST: string[] = [];

const EXTERNAL_ONLY_KINDS = new Set(['google-form', 'slideshow', 'checklist']);

function isHttpUrl(s: string | undefined): s is string {
  return !!s && /^https?:\/\//i.test(s.trim());
}

function hostOf(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return '';
  }
}

function looksLikeSvg(s: string | undefined): boolean {
  return !!s && /<svg[\s>]/i.test(s);
}

/**
 * Best-effort denylist-sanitize an SVG string for inline rendering: strips
 * <script>/<foreignObject>, on* handlers, href/xlink:href, and javascript:.
 * Returns '' if the input is not an <svg>. NOTE: this is a regex denylist, not a
 * parse-based element/attribute allowlist — intended as defense-in-depth alongside
 * a CSP, not a sole XSS control. The migration routes no SVG here in v1
 * (icon-svg-code fields are skipped), so this path is exercised only by tests.
 */
export function sanitizeSvg(raw: string): string {
  if (!looksLikeSvg(raw)) return '';
  let svg = raw;
  // Drop script/foreignObject elements entirely.
  svg = svg.replace(/<\s*(script|foreignObject)[\s\S]*?<\s*\/\s*\1\s*>/gi, '');
  svg = svg.replace(/<\s*(script|foreignObject)[\s\S]*?\/\s*>/gi, '');
  // Drop on* event handler attributes.
  svg = svg.replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
  // Drop href / xlink:href (external refs).
  svg = svg.replace(/\s(?:xlink:)?href\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
  // Drop javascript: in any remaining attribute value.
  svg = svg.replace(/javascript:/gi, '');
  return svg.trim();
}

export function decideEmbed(input: {
  embedKind?: string;
  src?: string;
  html?: string;
  title?: string;
}): EmbedDecision {
  const { embedKind, src, html, title } = input;

  if (embedKind === 'svg' || looksLikeSvg(html)) {
    return { mode: 'svg', svg: sanitizeSvg(html ?? '') };
  }

  if (isHttpUrl(src)) {
    const liveOk =
      IFRAME_HOST_ALLOWLIST.includes(hostOf(src)) &&
      !(embedKind && EXTERNAL_ONLY_KINDS.has(embedKind));
    return liveOk ? { mode: 'iframe', src, title } : { mode: 'link', href: src, title };
  }

  return { mode: 'placeholder', title };
}
