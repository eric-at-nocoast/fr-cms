// edu-web/lib/__tests__/embed-policy.test.ts
import { describe, it, expect } from 'vitest';
import { decideEmbed, sanitizeSvg, IFRAME_HOST_ALLOWLIST } from '../embed-policy';

describe('decideEmbed', () => {
  it('inlines svg by embedKind', () => {
    const d = decideEmbed({ embedKind: 'svg', html: '<svg><circle r="5"/></svg>' });
    expect(d.mode).toBe('svg');
    if (d.mode === 'svg') expect(d.svg).toContain('<svg');
  });

  it('routes a google-form src to a link (never live)', () => {
    const d = decideEmbed({ embedKind: 'google-form', src: 'https://docs.google.com/forms/abc' });
    expect(d.mode).toBe('link');
    if (d.mode === 'link') expect(d.href).toContain('docs.google.com');
  });

  it('routes a slideshow/checklist src to a link', () => {
    expect(decideEmbed({ embedKind: 'slideshow', src: 'https://x.test/s' }).mode).toBe('link');
    expect(decideEmbed({ embedKind: 'checklist', src: 'https://x.test/c' }).mode).toBe('link');
  });

  it("defaults a 'custom' src to a link (src is the primary signal)", () => {
    const d = decideEmbed({ embedKind: 'custom', src: 'https://farmers.gov/tool', title: 'Tool' });
    expect(d.mode).toBe('link');
    if (d.mode === 'link') expect(d.title).toBe('Tool');
  });

  it('renders a live iframe only for an allowlisted host', () => {
    // default allowlist is empty → link
    expect(decideEmbed({ embedKind: 'iframe', src: 'https://anyhost.test/x' }).mode).toBe('link');
  });

  it('falls back to placeholder when no src and only raw html', () => {
    expect(decideEmbed({ embedKind: 'custom', html: '<div>hi</div>' }).mode).toBe('placeholder');
  });

  it('falls back to placeholder when empty', () => {
    expect(decideEmbed({ title: 'Nothing' }).mode).toBe('placeholder');
  });
});

describe('sanitizeSvg', () => {
  it('strips <script> and event handlers', () => {
    const out = sanitizeSvg('<svg onload="x()"><script>alert(1)</script><circle r="5"/></svg>');
    expect(out).not.toContain('<script');
    expect(out).not.toContain('onload');
    expect(out).toContain('<circle');
  });

  it('strips external href/xlink:href and foreignObject', () => {
    const out = sanitizeSvg(
      '<svg><a href="https://evil.test"><foreignObject/></a><path d="M0 0"/></svg>'
    );
    expect(out).not.toContain('href');
    expect(out).not.toContain('foreignObject');
    expect(out).toContain('<path');
  });

  it('strips a multiline self-closing script tag', () => {
    const out = sanitizeSvg('<svg><script\ntype="text/javascript"/><circle r="5"/></svg>');
    expect(out).not.toContain('<script');
    expect(out).not.toContain('type="text/javascript"');
    expect(out).toContain('<circle');
  });

  it('returns empty string for non-svg input', () => {
    expect(sanitizeSvg('<div>nope</div>')).toBe('');
  });
});

describe('IFRAME_HOST_ALLOWLIST', () => {
  it('is empty by federal default', () => {
    expect(IFRAME_HOST_ALLOWLIST).toEqual([]);
  });
});
