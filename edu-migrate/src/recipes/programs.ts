import type { Recipe } from './types';

export const programRecipes: Recipe[] = [
  // fsa-programs (31 fields)
  {
    source: 'fsa-programs',
    target: 'program',
    rules: [
      { kind: 'scalar', from: 'name', to: 'name' },
      { kind: 'scalar', from: 'slug', to: 'slug' },
      // description: plain description -> first paragraph, longdescription (RichText) -> description blocks
      { kind: 'richtext', from: 'longdescription', to: 'description' },
      // fallback plain description if no richtext
      { kind: 'scalar', from: 'description', to: 'description' },
      { kind: 'scalar', from: 'maxaward', to: 'maxAmount' },
      { kind: 'scalar', from: 'deadline-2', to: 'deadline' },
      { kind: 'scalar', from: 'longdeadline', to: 'deadline' },
      // programType fields — transformer maps these to enum + tags
      { kind: 'scalar', from: 'type', to: 'programType' },
      { kind: 'skip', from: 'type2-2' },
      { kind: 'skip', from: 'type3' },
      { kind: 'skip', from: 'type4' },
      // demographics -> tags (json)
      { kind: 'skip', from: 'demographic1' },
      { kind: 'skip', from: 'demographic2' },
      { kind: 'skip', from: 'demographic3' },
      { kind: 'skip', from: 'demographic4' },
      { kind: 'skip', from: 'demographic5' },
      // funding use -> fundUse (json)
      { kind: 'skip', from: 'fundingfor1' },
      { kind: 'skip', from: 'fundingfor2' },
      { kind: 'skip', from: 'fundingfor3' },
      { kind: 'skip', from: 'fundingfor4' },
      { kind: 'skip', from: 'fundingfor5' },
      // hyperlinks: first URL -> moreInfoUrl, rest appended to description
      { kind: 'richtext', from: 'hyperlink1', to: 'moreInfoUrl' },
      { kind: 'skip', from: 'hyperlink2' },
      { kind: 'skip', from: 'hyperlink3' },
      { kind: 'skip', from: 'hyperlink4' },
      { kind: 'skip', from: 'hyperlink5' },
      { kind: 'skip', from: 'hyperlink6' },
      { kind: 'topic', from: 'category' },
    ],
  },

  // programs (4 fields — FarmRaise app programs)
  {
    source: 'programs',
    target: 'program',
    rules: [
      { kind: 'scalar', from: 'name', to: 'name' },
      { kind: 'scalar', from: 'slug', to: 'slug' },
      { kind: 'richtext', from: 'body', to: 'description' },
      { kind: 'scalar', from: 'summary', to: 'description' },
      { kind: 'scalar', from: 'deadline', to: 'deadline' },
      { kind: 'scalar', from: 'award-amount', to: 'maxAmount' },
      { kind: 'scalar', from: 'farmraise-app-link', to: 'moreInfoUrl' },
      // image: no Program media field — skip with note
      { kind: 'skip', from: 'image' },
    ],
  },
];
