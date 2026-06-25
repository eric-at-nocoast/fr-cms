/**
 * TDD: fixedTopicSlug must be applied even when no `{kind:'topic'}` rule exists.
 *
 * Recipes that use fixedTopicSlug have `{kind:'skip', from:'category'}` instead of a topic rule,
 * so the old code path (inside `case 'topic':`) never ran and topicSlug was never set.
 */
import { transformItem } from '../src/transformer';
import type { Recipe } from '../src/recipes';
import type { WebflowItem } from '../src/types';

const fixedTopicRecipe: Recipe = {
  source: 'fixed-topic-synthetic',
  target: 'edu-page',
  kind: 'article',
  fixedTopicSlug: 'fsa-farm-loans',
  rules: [
    { kind: 'scalar', from: 'name', to: 'title' },
    { kind: 'scalar', from: 'slug', to: 'slug' },
    { kind: 'skip', from: 'category' }, // topic fixed via fixedTopicSlug — no {kind:'topic'} rule
  ],
};

const syntheticItem: WebflowItem = {
  id: 'fixed-topic-1',
  fieldData: {
    name: 'Test Page',
    slug: 'test-page',
    category: 'some-webflow-category-id',
  },
};

describe('transformItem — fixedTopicSlug without a topic rule', () => {
  it('sets topicSlug from fixedTopicSlug even when no topic rule is present', () => {
    const { record } = transformItem(syntheticItem, fixedTopicRecipe, new Map());
    expect(record.topicSlug).toBe('fsa-farm-loans');
  });

  it('does NOT set topicSourceId when fixedTopicSlug is present', () => {
    const { record } = transformItem(syntheticItem, fixedTopicRecipe, new Map());
    expect(record.topicSourceId).toBeUndefined();
  });

  it('still maps other scalar fields correctly', () => {
    const { record } = transformItem(syntheticItem, fixedTopicRecipe, new Map());
    expect(record.title).toBe('Test Page');
    expect(record.slug).toBe('test-page');
  });
});
