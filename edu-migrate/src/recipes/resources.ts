import type { Recipe } from './types';

export const resourceRecipes: Recipe[] = [
  // personalized-resources (6 items)
  {
    source: 'personalized-resources',
    target: 'resource',
    rules: [
      { kind: 'scalar', from: 'name', to: 'title' },
      // slug: Resource has no slug field (resources are listed by category, not routed) — intentional skip
      { kind: 'skip', from: 'slug' },
      // image-icon: no image field on Resource — skip with coverage note
      { kind: 'skip', from: 'image-icon' },
      // button-1 -> downloadUrl (label into description)
      { kind: 'scalar', from: 'button-1-link', to: 'downloadUrl' },
      { kind: 'scalar', from: 'button-1-text', to: 'description' },
      // button-2 -> googleSheetsUrl
      { kind: 'scalar', from: 'button-2-link', to: 'googleSheetsUrl' },
      { kind: 'skip', from: 'button-2-text' },
      // category: references personalized-resource-categories (NOT a Topic ref).
      // Transformer normalizes the referenced category NAME to the closest Resource.category
      // enum [crop, livestock, fish, honey-bee, finance], defaulting to 'finance'.
      // Note: button-1-text becomes the description label; the original category name is NOT
      // preserved in description — it is normalized to the enum value or falls back to 'finance'.
      { kind: 'scalar', from: 'category', to: 'category' },
    ],
  },
];
