import type { Recipe } from './types';

export const topicRecipes: Recipe[] = [
  {
    source: 'resource-category',
    target: 'topic',
    rules: [
      { kind: 'scalar', from: 'name', to: 'name' },
      { kind: 'scalar', from: 'slug', to: 'slug' },
      { kind: 'scalar', from: 'description', to: 'description' },
      { kind: 'asset', from: 'thumbnail-image', to: 'icon' },
    ],
  },
];
