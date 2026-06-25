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
      // plain-text excerpt derived from description-new in transformer
      { kind: 'scalar', from: 'excerpt', to: 'excerpt' },
      { kind: 'scalar', from: 'link-to-update', to: 'officialUpdateLink' },
    ],
  },
];
