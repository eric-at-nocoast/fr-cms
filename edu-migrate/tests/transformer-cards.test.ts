// edu-migrate/tests/transformer-cards.test.ts
import { transformItem } from '../src/transformer';
import type { Recipe } from '../src/recipes';
import type { WebflowItem } from '../src/types';

const pairedRecipe: Recipe = {
  source: 'paired-synthetic',
  target: 'edu-page',
  kind: 'article',
  rules: [
    { kind: 'scalar', from: 'name', to: 'title' },
    { kind: 'scalar', from: 'slug', to: 'slug' },
    {
      kind: 'block',
      component: 'blocks.card-grid',
      fields: {},
      cards: [
        { title: 'fact-1-title', content: ['fact-1-text'] },
        { title: 'fact-2-title', content: ['fact-2-text'] },
      ],
    },
    {
      kind: 'block',
      component: 'blocks.card-grid',
      fields: {},
      cards: [{ title: 'sc-1-title', linkUrl: 'sc-1-link', linkLabel: 'Learn more' }],
    },
  ],
};

const item = {
  id: 'wf-paired-1',
  fieldData: {
    name: 'Paired Page',
    slug: 'paired-page',
    'fact-1-title': 'NRCS Assistance',
    'fact-1-text': '<p>USDA NRCS offers technical help.</p>',
    'fact-2-title': 'EQIP',
    'fact-2-text': '<p>Cost-share for conservation.</p>',
    'sc-1-title': 'Apply online',
    'sc-1-link': '<a href="https://www.farmers.gov/apply">Apply</a>',
  },
} as unknown as WebflowItem;

describe('transformItem — paired card-grid', () => {
  it('pairs title + content into one card each', () => {
    const { record } = transformItem(item, pairedRecipe, new Map());
    const grid = (record.body as any[]).find((b) => b.__component === 'blocks.card-grid');
    expect(grid.items).toHaveLength(2);
    expect(grid.items[0].title).toBe('NRCS Assistance');
    expect(Array.isArray(grid.items[0].content)).toBe(true);
    expect(grid.items[0].content[0].children[0].text).toContain('NRCS offers');
    expect(grid.items[1].title).toBe('EQIP');
  });

  it('pairs title + linkUrl (extracts href from richtext link field)', () => {
    const { record } = transformItem(item, pairedRecipe, new Map());
    const grids = (record.body as any[]).filter((b) => b.__component === 'blocks.card-grid');
    const linkCard = grids[1].items[0];
    expect(linkCard.title).toBe('Apply online');
    expect(linkCard.linkUrl).toBe('https://www.farmers.gov/apply');
    expect(linkCard.linkLabel).toBe('Learn more');
  });

  it('records coverage for every paired source field', () => {
    const { coverage } = transformItem(item, pairedRecipe, new Map());
    for (const f of ['fact-1-title', 'fact-1-text', 'sc-1-title', 'sc-1-link']) {
      expect(coverage.find((c) => c.field === f)).toBeTruthy();
    }
  });
});
