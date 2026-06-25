import type { Recipe } from './types';

export const programUpdateRecipes: Recipe[] = [
  // fsa-program-updates (124 items)
  {
    source: 'fsa-program-updates',
    target: 'program-update',
    rules: [
      { kind: 'scalar', from: 'name', to: 'title' },
      { kind: 'scalar', from: 'slug', to: 'slug' },
      { kind: 'scalar', from: 'date-posted', to: 'publishDate' },
      { kind: 'richtext', from: 'description-new', to: 'body' },
      // excerpt: derive plain-text excerpt by stripping HTML from description-new
      // (Webflow has no `excerpt` field; it is computed by the transformer)
      { kind: 'excerpt', from: 'description-new', to: 'excerpt' },
      { kind: 'scalar', from: 'link-to-update', to: 'officialUpdateLink' },
    ],
  },
];
