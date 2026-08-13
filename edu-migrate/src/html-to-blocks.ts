import * as cheerio from 'cheerio';
import type { AnyNode, Element } from 'domhandler';
import type { BlockNode, Inline } from './types';

const HEADINGS: Record<string, number> = { h1: 1, h2: 2, h3: 3, h4: 4, h5: 5, h6: 6 };

export function htmlToBlocks(html: string): BlockNode[] {
  if (!html || !html.trim()) return [];
  const $ = cheerio.load(`<root>${html}</root>`, null, false);
  const root = $('root')[0] as Element;
  const blocks: BlockNode[] = [];
  collectBlocks($, root.children, blocks);
  return blocks;
}

function collectBlocks($: cheerio.CheerioAPI, nodes: AnyNode[], out: BlockNode[]): void {
  let looseInline: Inline[] = [];
  const flush = () => {
    const trimmed = trimInline(looseInline);
    if (trimmed.length) out.push({ type: 'paragraph', children: trimmed });
    looseInline = [];
  };
  for (const node of nodes) {
    if (node.type === 'text') {
      const text = node.data ?? '';
      if (text.trim()) looseInline.push({ type: 'text', text });
      continue;
    }
    if (node.type !== 'tag') continue;
    const el = node as Element;
    const tag = el.tagName.toLowerCase();
    if (tag === 'p') {
      flush();
      out.push({ type: 'paragraph', children: ensure(inlineOf($, el.children)) });
    } else if (HEADINGS[tag]) {
      flush();
      out.push({
        type: 'heading',
        level: HEADINGS[tag],
        children: ensure(inlineOf($, el.children)),
      });
    } else if (tag === 'ul' || tag === 'ol') {
      flush();
      const list = listOf($, el, tag === 'ol' ? 'ordered' : 'unordered');
      if (list.children.length > 0) {
        out.push(list);
      }
    } else if (tag === 'img') {
      flush();
      out.push(imageOf(el));
    } else if (tag === 'br') {
      looseInline.push({ type: 'text', text: '\n' });
    } else if (['div', 'section', 'span', 'figure'].includes(tag)) {
      collectBlocks($, el.children, out);
    } else {
      looseInline.push(...inlineOf($, [el]));
    }
  }
  flush();
}

function listOf($: cheerio.CheerioAPI, el: Element, format: 'ordered' | 'unordered'): BlockNode {
  const items = el.children
    .filter((c): c is Element => c.type === 'tag' && (c as Element).tagName.toLowerCase() === 'li')
    .map((li) => ({ type: 'list-item' as const, children: ensure(inlineOf($, li.children)) }));
  return { type: 'list', format, children: items };
}

function imageOf(el: Element): BlockNode {
  const url = el.attribs.src ?? '';
  const alt = el.attribs.alt ?? '';
  return {
    type: 'image',
    image: { url, alternativeText: alt },
    children: [{ type: 'text', text: '' }],
  };
}

function inlineOf(
  $: cheerio.CheerioAPI,
  nodes: AnyNode[],
  marks: { bold?: true; italic?: true } = {}
): Inline[] {
  const out: Inline[] = [];
  for (const node of nodes) {
    if (node.type === 'text') {
      if (node.data) out.push({ type: 'text', text: node.data, ...marks });
      continue;
    }
    if (node.type !== 'tag') continue;
    const el = node as Element;
    const tag = el.tagName.toLowerCase();
    if (tag === 'a') {
      const href = el.attribs.href ?? '';
      // Only emit link node for valid absolute URLs (http(s), mailto, tel).
      // Otherwise, preserve the anchor's text as plain inline content.
      if (/^(https?:|mailto:|tel:)/i.test(href)) {
        const text = $(el).text();
        out.push({ type: 'link', url: href, children: [{ type: 'text', text }] });
      } else {
        // Fragment, empty, or relative href: recurse to emit as plain text with current marks.
        out.push(...inlineOf($, el.children, marks));
      }
    } else if (tag === 'strong' || tag === 'b') {
      out.push(...inlineOf($, el.children, { ...marks, bold: true }));
    } else if (tag === 'em' || tag === 'i') {
      out.push(...inlineOf($, el.children, { ...marks, italic: true }));
    } else if (tag === 'br') {
      out.push({ type: 'text', text: '\n', ...marks });
    } else {
      out.push(...inlineOf($, el.children, marks));
    }
  }
  return out;
}

function trimInline(inline: Inline[]): Inline[] {
  return inline.filter((n) => n.type !== 'text' || n.text.trim() !== '' || n.text === '\n');
}
function ensure(inline: Inline[]): Inline[] {
  return inline.length ? inline : [{ type: 'text', text: '' }];
}
