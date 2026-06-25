import type { Recipe } from './types';

export const resourceRecipes: Recipe[] = [
  // personalized-resources (6 items)
  {
    source: 'personalized-resources',
    target: 'resource',
    rules: [
      { kind: 'scalar', from: 'name', to: 'title' },
      // image-icon: no image field on Resource — skip with coverage note
      { kind: 'skip', from: 'image-icon' },
      // button-1 -> downloadUrl (label into description)
      { kind: 'scalar', from: 'button-1-link', to: 'downloadUrl' },
      { kind: 'scalar', from: 'button-1-text', to: 'description' },
      // button-2 -> googleSheetsUrl
      { kind: 'scalar', from: 'button-2-link', to: 'googleSheetsUrl' },
      { kind: 'skip', from: 'button-2-text' },
      // category ref -> personalized-resource-categories name -> Resource.category enum
      // transformer maps category name to enum value; default 'finance'
      { kind: 'topic', from: 'category' },
    ],
  },
];
