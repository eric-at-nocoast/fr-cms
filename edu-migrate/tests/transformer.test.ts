import fixture from './fixtures/crop-insurance.item.json';
import { transformItem } from '../src/transformer';
import { RECIPES } from '../src/recipes';
import type { Recipe } from '../src/recipes';
import type { WebflowItem } from '../src/types';

const recipe = RECIPES.find((r) => r.source === 'crop-insurance')!;

describe('transformItem — crop-insurance (edu-page)', () => {
  it('maps scalars + distribution metadata', () => {
    const { record } = transformItem(fixture as WebflowItem, recipe, new Map());
    expect(record.title).toBe('Crop Insurance 101');
    expect(record.slug).toBe('crop-insurance-101');
    expect(record.origin).toBe('farmraise');
    expect(record.sourceId).toBe((fixture as WebflowItem).id);
    expect(record.sourceVersion).toBe('1.0.0');
  });

  it('assembles body in recipe order with a leading section', () => {
    const { record } = transformItem(fixture as WebflowItem, recipe, new Map());
    const body = record.body as any[];
    expect(body[0].__component).toBe('blocks.section');
    expect(body[0].heading).toBe('Federal Crop Insurance');
    expect(body.some((b) => b.__component === 'blocks.card-grid' && Array.isArray(b.items))).toBe(
      true
    );
    expect(
      body.some((b) => b.__component === 'blocks.callout-cta' && b.buttonUrl?.includes('usda.gov'))
    ).toBe(true);
  });

  it('records coverage for every webflow field', () => {
    const { coverage } = transformItem(fixture as WebflowItem, recipe, new Map());
    const fields = Object.keys((fixture as WebflowItem).fieldData);
    for (const f of fields) expect(coverage.find((c) => c.field === f)).toBeTruthy();
  });

  it('emits heroImage asset + flags missing alt', () => {
    const { assets, missingAlt } = transformItem(fixture as WebflowItem, recipe, new Map());
    expect(assets.find((a) => a.fileId)).toBeTruthy();
    // featured-image alt is null in the fixture -> reported
    expect(missingAlt.length).toBeGreaterThanOrEqual(1);
  });

  it('resolves topic via topicSourceId from the category ref', () => {
    const { record } = transformItem(fixture as WebflowItem, recipe, new Map());
    expect(record.topicSourceId).toBe((fixture as WebflowItem).fieldData['category']);
    expect(record.kind).toBe('article');
  });
});

// ----- New rule kinds (not exercised by crop-insurance) -----

const fsaLikeRecipe: Recipe = {
  source: 'fsa-programs-synthetic',
  target: 'program',
  rules: [
    { kind: 'scalar', from: 'name', to: 'name' },
    { kind: 'scalar', from: 'type', to: 'programType' },
    { kind: 'richtext', from: 'longdescription', to: 'description' },
    { kind: 'array', froms: ['type2-2', 'type3'], to: 'tags' },
    { kind: 'array', froms: ['demographic1', 'demographic2'], to: 'tags' },
    {
      kind: 'array',
      froms: ['fundingfor1', 'fundingfor2'],
      to: 'fundUse',
    },
    { kind: 'firstUrl', from: 'hyperlink1', to: 'moreInfoUrl' },
    { kind: 'richtextAppend', froms: ['hyperlink2'], to: 'description' },
    { kind: 'excerpt', from: 'longdescription', to: 'excerpt' },
  ],
};

const fsaItem: WebflowItem = {
  id: 'synthetic-1',
  fieldData: {
    name: 'Emergency Loan',
    type: 'Emergency Loan Program',
    longdescription: '<p>First paragraph of the description.</p><p>Second paragraph.</p>',
    'type2-2': 'Drought',
    type3: '',
    demographic1: 'Beginning Farmers',
    demographic2: 'Veterans',
    fundingfor1: 'Equipment',
    fundingfor2: 'Land',
    hyperlink1: '<p>See <a href="https://fsa.usda.gov/apply">the application</a> here.</p>',
    hyperlink2: '<p>Extra <a href="https://fsa.usda.gov/more">link</a>.</p>',
    'unknown-field': 'some leftover value',
  },
};

describe('transformItem — new rule kinds (synthetic fsa item)', () => {
  it('array rules collect non-empty values and concatenate into tags', () => {
    const { record } = transformItem(fsaItem, fsaLikeRecipe, new Map());
    // type3 is empty -> dropped; type2-2, demographic1, demographic2 kept
    expect(record.tags).toEqual(['Drought', 'Beginning Farmers', 'Veterans']);
  });

  it('array rule builds fundUse', () => {
    const { record } = transformItem(fsaItem, fsaLikeRecipe, new Map());
    expect(record.fundUse).toEqual(['Equipment', 'Land']);
  });

  it('firstUrl extracts the first <a href> into moreInfoUrl', () => {
    const { record } = transformItem(fsaItem, fsaLikeRecipe, new Map());
    expect(record.moreInfoUrl).toBe('https://fsa.usda.gov/apply');
  });

  it('richtextAppend concatenates after the richtext blocks on the same target', () => {
    const { record } = transformItem(fsaItem, fsaLikeRecipe, new Map());
    const desc = record.description as any[];
    // richtext produced 2 paragraphs; richtextAppend adds at least 1 more
    expect(desc.length).toBeGreaterThanOrEqual(3);
    expect(desc[0].children[0].text).toContain('First paragraph');
  });

  it('excerpt produces plain text from a richtext field', () => {
    const { record } = transformItem(fsaItem, fsaLikeRecipe, new Map());
    expect(typeof record.excerpt).toBe('string');
    expect(record.excerpt).toContain('First paragraph of the description.');
    expect(record.excerpt as string).not.toContain('<p>');
  });

  it('programType is normalized to the enum (loan)', () => {
    const { record } = transformItem(fsaItem, fsaLikeRecipe, new Map());
    expect(record.programType).toBe('loan');
  });

  it('unmapped guard fires for an unknown field', () => {
    const { coverage } = transformItem(fsaItem, fsaLikeRecipe, new Map());
    const entry = coverage.find((c) => c.field === 'unknown-field');
    expect(entry?.disposition).toBe('unmapped');
  });

  it('scalar rule strips HTML from values to prevent leakage', () => {
    const htmlScalarRecipe: Recipe = {
      source: 'test-html-scalar',
      target: 'program',
      rules: [{ kind: 'scalar', from: 'richfield', to: 'plainField' }],
    };

    const itemWithHtml: WebflowItem = {
      id: 'test-1',
      fieldData: {
        richfield: '<p>Hello <strong>world</strong></p>',
      },
    };

    const { record } = transformItem(itemWithHtml, htmlScalarRecipe, new Map());
    expect(record.plainField).toBe('Hello world');
    expect(typeof record.plainField).toBe('string');
    expect((record.plainField as string).includes('<p>')).toBe(false);
    expect((record.plainField as string).includes('<strong>')).toBe(false);
  });
});

// ----- scalar-clobbers-richtext collision guard -----

describe('transformItem — scalar guard (richtext collision)', () => {
  it('does NOT overwrite blocks with a scalar when both target the same field', () => {
    const collisionRecipe: Recipe = {
      source: 'collision-synthetic',
      target: 'program',
      rules: [
        // richtext runs first, putting BlockNode[] into `description`
        { kind: 'richtext', from: 'longdescription', to: 'description' },
        // scalar runs second targeting the SAME field — must be skipped (safety net)
        { kind: 'scalar', from: 'shortdesc', to: 'description' },
      ],
    };

    const item: WebflowItem = {
      id: 'collision-1',
      fieldData: {
        longdescription: '<p>Rich content from Webflow.</p>',
        shortdesc: 'Plain text that must NOT clobber the blocks',
      },
    };

    const { record, coverage } = transformItem(item, collisionRecipe, new Map());

    // The blocks array produced by richtext must survive
    expect(Array.isArray(record.description)).toBe(true);
    const blocks = record.description as any[];
    expect(blocks.length).toBeGreaterThan(0);
    expect(blocks[0].children[0].text).toContain('Rich content');

    // The scalar string must NOT have replaced the blocks
    expect(typeof record.description).not.toBe('string');

    // A coverage entry must record the collision as an error
    const errorEntry = coverage.find((c) => c.field === 'shortdesc' && c.disposition === 'error');
    expect(errorEntry).toBeDefined();
    expect(errorEntry?.note).toMatch(/scalar would overwrite blocks/i);
  });
});

// ----- blocks.video mapping -----

const videoBlockRecipe: Recipe = {
  source: 'video-synthetic',
  target: 'edu-page',
  rules: [
    { kind: 'scalar', from: 'name', to: 'title' },
    { kind: 'scalar', from: 'slug', to: 'slug' },
    { kind: 'block', component: 'blocks.video', fields: { videoUrl: 'video' } },
  ],
};

describe('blocks.video mapping', () => {
  it('emits a video block with videoUrl when source field is a VideoLink object', () => {
    const item: WebflowItem = {
      id: 'video-1',
      fieldData: {
        name: 'Test Video',
        slug: 'test-video',
        video: { url: 'https://x.test/v', metadata: {} },
      },
    };

    const { record } = transformItem(item, videoBlockRecipe, new Map());
    const body = record.body as any[];
    const videoBlock = body.find((b) => b.__component === 'blocks.video');
    expect(videoBlock).toBeDefined();
    expect(videoBlock.videoUrl).toBe('https://x.test/v');
  });

  it('omits the video block entirely when source field is null', () => {
    const item: WebflowItem = {
      id: 'video-2',
      fieldData: {
        name: 'No Video',
        slug: 'no-video',
        video: null,
      },
    };

    const { record } = transformItem(item, videoBlockRecipe, new Map());
    const body = record.body as any[];
    const videoBlock = body.find((b) => b.__component === 'blocks.video');
    expect(videoBlock).toBeUndefined();
  });
});
