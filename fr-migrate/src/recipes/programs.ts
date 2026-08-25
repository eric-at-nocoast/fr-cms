import type { Recipe } from './types';

export const programRecipes: Recipe[] = [
  // fsa-programs (31 fields)
  {
    source: 'fsa-programs',
    target: 'program',
    rules: [
      { kind: 'scalar', from: 'name', to: 'name' },
      { kind: 'scalar', from: 'slug', to: 'slug' },
      // description (PlainText short desc) -> base paragraph(s) in description blocks
      { kind: 'richtext', from: 'description', to: 'description' },
      // longdescription (RichText long desc) -> appended after base paragraph(s)
      { kind: 'richtextAppend', froms: ['longdescription'], to: 'description' },
      { kind: 'scalar', from: 'maxaward', to: 'maxAmount' },
      { kind: 'scalar', from: 'deadline-2', to: 'deadline' },
      { kind: 'scalar', from: 'longdeadline', to: 'deadline' },
      // type -> programType enum (transformer maps: "loan"->loan, "disaster"->disaster-assistance,
      //   "cost"/"share"->cost-share, "service"->service, else->other)
      { kind: 'scalar', from: 'type', to: 'programType' },
      // type2-2, type3, type4 -> tags (json array); transformer CONCATs with demographic array below
      { kind: 'array', froms: ['type2-2', 'type3', 'type4'], to: 'tags' },
      // demographic1..5 -> tags (json array); transformer CONCATs with type-remainder array above
      {
        kind: 'array',
        froms: ['demographic1', 'demographic2', 'demographic3', 'demographic4', 'demographic5'],
        to: 'tags',
      },
      // fundingfor1..5 -> fundUse (json array)
      {
        kind: 'array',
        froms: ['fundingfor1', 'fundingfor2', 'fundingfor3', 'fundingfor4', 'fundingfor5'],
        to: 'fundUse',
      },
      // hyperlink1: extract first <a href> URL -> moreInfoUrl (scalar string)
      { kind: 'firstUrl', from: 'hyperlink1', to: 'moreInfoUrl' },
      // hyperlink2..6: convert to blocks and APPEND to description (after richtext rule above)
      {
        kind: 'richtextAppend',
        froms: ['hyperlink2', 'hyperlink3', 'hyperlink4', 'hyperlink5', 'hyperlink6'],
        to: 'description',
      },
      { kind: 'skip', from: 'longaward-2' },
      { kind: 'skip', from: 'module-identifier' },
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
      // summary (PlainText intro) -> base paragraph in description blocks
      { kind: 'richtext', from: 'summary', to: 'description' },
      // body (RichText) -> appended after intro paragraph
      { kind: 'richtextAppend', froms: ['body'], to: 'description' },
      { kind: 'scalar', from: 'deadline', to: 'deadline' },
      { kind: 'scalar', from: 'award-amount', to: 'maxAmount' },
      { kind: 'scalar', from: 'farmraise-app-link', to: 'moreInfoUrl' },
      // image: no Program media field — skip with note
      { kind: 'skip', from: 'image' },
    ],
  },
];
