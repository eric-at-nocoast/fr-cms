import { RECIPES, SKIP_COLLECTIONS } from '../src/recipes';

it('covers every migrated collection exactly once', () => {
  const slugs = RECIPES.map((r) => r.source);
  expect(new Set(slugs).size).toBe(slugs.length);
  for (const s of [
    'resource-category',
    'crop-insurance',
    'farm-finance',
    'getting-started',
    'disaster-assistance',
    'elap',
    'urban-agriculture',
    'usda-101',
    'usda',
    'tools',
    'fsa-programs',
    'programs',
    'fsa-program-updates',
    'personalized-resources',
  ]) {
    expect(slugs).toContain(s);
  }
});
it('marks marketing collections as skipped', () => {
  for (const s of ['videos', 'blog', 'testimonials']) expect(SKIP_COLLECTIONS).toContain(s);
});
it('every block rule names a real component namespace', () => {
  for (const r of RECIPES)
    for (const rule of r.rules) {
      if (rule.kind === 'block') expect(rule.component.startsWith('blocks.')).toBe(true);
    }
});
it('usda and tools have fixed topics', () => {
  expect(RECIPES.find((r) => r.source === 'usda')?.fixedTopicSlug).toBe('fsa-farm-loans');
  expect(RECIPES.find((r) => r.source === 'tools')?.fixedTopicSlug).toBe('toolbox');
});
