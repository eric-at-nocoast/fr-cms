import { topicRecipes } from './topics';
import { eduPageRecipes } from './edu-pages';
import { programRecipes } from './programs';
import { programUpdateRecipes } from './program-updates';
import { resourceRecipes } from './resources';

export const RECIPES = [
  ...topicRecipes,
  ...eduPageRecipes,
  ...programRecipes,
  ...programUpdateRecipes,
  ...resourceRecipes,
];

export const SKIP_COLLECTIONS = [
  'videos',
  'blog',
  'morning-briefing',
  'pricing-faqs',
  'testimonials',
  'testimonial-reviews',
  'slider-pictures',
  'blog-categories',
  'blog-authors',
  'free-resources',
  'personalized-resource-categories',
];

export type { Recipe, FieldRule } from './types';
