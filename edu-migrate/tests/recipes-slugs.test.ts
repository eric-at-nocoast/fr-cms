/**
 * Validates that every Webflow field slug referenced in any recipe rule actually exists in
 * that recipe's source-collection schema fixture. This test MUST fail if any invented or
 * typo slug is present in the recipes, then pass after fixes.
 *
 * Implicit system fields always present in every collection: name, slug.
 */

import path from 'path';
import fs from 'fs';
import { RECIPES } from '../src/recipes';
import type { FieldRule } from '../src/recipes';

const FIXTURES_DIR = path.join(__dirname, 'fixtures', 'wf-schemas');

/** Load the set of valid slugs for a collection fixture */
function loadValidSlugs(source: string): Set<string> {
  const filePath = path.join(FIXTURES_DIR, `${source}.json`);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  const slugs: string[] = (data.fields as Array<{ slug: string }>).map((f) => f.slug);
  // Implicit system fields always valid
  slugs.push('name', 'slug');
  return new Set(slugs);
}

/** Collect all Webflow field slugs referenced by a rule */
function referencedSlugs(rule: FieldRule): string[] {
  const refs: string[] = [];
  if (rule.kind === 'scalar' || rule.kind === 'asset' || rule.kind === 'richtext') {
    refs.push(rule.from);
  } else if (rule.kind === 'topic' || rule.kind === 'skip') {
    refs.push(rule.from);
  } else if (rule.kind === 'array') {
    refs.push(...rule.froms);
  } else if (rule.kind === 'firstUrl') {
    refs.push(rule.from);
  } else if (rule.kind === 'richtextAppend') {
    refs.push(...rule.froms);
  } else if (rule.kind === 'excerpt') {
    refs.push(rule.from);
  } else if (rule.kind === 'block') {
    refs.push(...Object.values(rule.fields));
    if (rule.html) refs.push(...rule.html);
  }
  return refs;
}

describe('recipe field slugs match webflow schema fixtures', () => {
  for (const recipe of RECIPES) {
    it(`${recipe.source}: all referenced field slugs exist in schema`, () => {
      const validSlugs = loadValidSlugs(recipe.source);
      const errors: string[] = [];

      for (const rule of recipe.rules) {
        for (const slug of referencedSlugs(rule)) {
          if (!validSlugs.has(slug)) {
            errors.push(`  rule kind=${rule.kind} references unknown slug: "${slug}"`);
          }
        }
      }

      if (errors.length > 0) {
        throw new Error(
          `Recipe "${recipe.source}" references slugs not in schema:\n${errors.join('\n')}`
        );
      }
    });
  }
});

describe('fsa-programs has no bare skip for content-bearing fields', () => {
  const fsaRecipe = RECIPES.find((r) => r.source === 'fsa-programs')!;

  it('demographic1 is not a skip rule', () => {
    const rule = fsaRecipe.rules.find((r) => r.kind === 'skip' && r.from === 'demographic1');
    expect(rule).toBeUndefined();
  });

  it('fundingfor1 is not a skip rule', () => {
    const rule = fsaRecipe.rules.find((r) => r.kind === 'skip' && r.from === 'fundingfor1');
    expect(rule).toBeUndefined();
  });

  it('type2-2 is not a skip rule', () => {
    const rule = fsaRecipe.rules.find((r) => r.kind === 'skip' && r.from === 'type2-2');
    expect(rule).toBeUndefined();
  });

  it('hyperlink1 is not a skip rule', () => {
    const rule = fsaRecipe.rules.find((r) => r.kind === 'skip' && r.from === 'hyperlink1');
    expect(rule).toBeUndefined();
  });
});
