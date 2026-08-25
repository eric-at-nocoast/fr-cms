import type { Recipe } from './types';

export const eduPageRecipes: Recipe[] = [
  // crop-insurance (42 fields)
  {
    source: 'crop-insurance',
    target: 'edu-page',
    kind: 'article',
    rules: [
      { kind: 'scalar', from: 'name', to: 'title' },
      { kind: 'scalar', from: 'slug', to: 'slug' },
      { kind: 'scalar', from: 'descriptive-text', to: 'summary' },
      { kind: 'asset', from: 'featured-image', to: 'heroImage' },
      { kind: 'topic', from: 'category' },
      { kind: 'skip', from: 'module-identifier' },
      {
        kind: 'block',
        component: 'blocks.section',
        fields: { heading: 'module-1-headline' },
        html: ['module-1-description'],
      },
      {
        kind: 'block',
        component: 'blocks.callout-cta',
        fields: { heading: 'callout-heading', text: 'callout-text' },
      },
      {
        kind: 'block',
        component: 'blocks.card-grid',
        fields: {},
        html: ['card-1-content', 'card-2-content', 'card-3-content', 'card-4-content'],
      },
      {
        kind: 'block',
        component: 'blocks.section',
        fields: { heading: 'module-2-headline' },
        html: ['module-2-description'],
      },
      {
        kind: 'block',
        component: 'blocks.card-grid',
        fields: {},
        html: ['card-5-content', 'card-6-content', 'card-7-content', 'card-8-content'],
      },
      {
        kind: 'block',
        component: 'blocks.section',
        fields: {
          kicker: 'module-3-title-kicker',
          heading: 'module-3-headline',
          image: 'module-3-image',
          calloutHeading: 'module-3-callout-heading',
          calloutText: 'module-3-callout-text',
        },
        html: ['module-3-description'],
      },
      {
        kind: 'block',
        component: 'blocks.section',
        fields: {
          kicker: 'module-4-title-kicker',
          heading: 'module-4-headline',
          image: 'module-4-image',
          calloutHeading: 'module-4-callout-heading',
          calloutText: 'module-4-callout-text',
        },
        html: ['module-4-description'],
      },
      {
        kind: 'block',
        component: 'blocks.section',
        fields: { kicker: 'module-5-title-kicker', heading: 'module-5-headline' },
        html: ['module-5-description'],
      },
      {
        kind: 'block',
        component: 'blocks.card-grid',
        fields: {},
        html: ['module-5-card', 'module-5-card-2'],
      },
      {
        kind: 'block',
        component: 'blocks.callout-cta',
        fields: {
          heading: 'cta-headline',
          text: 'cta-description',
          buttonLabel: 'cta-button-text',
          buttonUrl: 'cta-button-url',
        },
      },
      { kind: 'block', component: 'blocks.rich-text', fields: {}, html: ['additional-resources'] },
    ],
  },

  // farm-finance (5 fields)
  {
    source: 'farm-finance',
    target: 'edu-page',
    kind: 'article',
    fixedTopicSlug: 'farm-finance',
    rules: [
      { kind: 'scalar', from: 'name', to: 'title' },
      { kind: 'scalar', from: 'slug', to: 'slug' },
      { kind: 'scalar', from: 'short-description', to: 'summary' },
      { kind: 'asset', from: 'featured-image', to: 'heroImage' },
      { kind: 'skip', from: 'module-identifier' },
    ],
  },

  // getting-started (5 fields) — kind: landing
  {
    source: 'getting-started',
    target: 'edu-page',
    kind: 'landing',
    fixedTopicSlug: 'new-farmer',
    rules: [
      { kind: 'scalar', from: 'name', to: 'title' },
      { kind: 'scalar', from: 'slug', to: 'slug' },
      { kind: 'scalar', from: 'description', to: 'summary' },
      { kind: 'asset', from: 'featured-image', to: 'heroImage' },
      { kind: 'skip', from: 'module-identifier' },
    ],
  },

  // disaster-assistance (38 fields)
  {
    source: 'disaster-assistance',
    target: 'edu-page',
    kind: 'article',
    rules: [
      { kind: 'scalar', from: 'name', to: 'title' },
      { kind: 'scalar', from: 'slug', to: 'slug' },
      { kind: 'asset', from: 'featured-image', to: 'heroImage' },
      { kind: 'topic', from: 'category' },
      { kind: 'skip', from: 'module-identifier' },
      // hero section: only kicker + description (no hero-heading field in Webflow)
      {
        kind: 'block',
        component: 'blocks.section',
        fields: { kicker: 'hero-kicker' },
        html: ['hero-description'],
      },
      // section 1
      {
        kind: 'block',
        component: 'blocks.section',
        fields: { heading: 'section-1-heading' },
        html: ['section-1-text'],
      },
      {
        kind: 'block',
        component: 'blocks.callout-cta',
        fields: { heading: 'section-1-button-text', buttonUrl: 'section-1-button-url' },
      },
      // section 2
      { kind: 'block', component: 'blocks.section', fields: { heading: 'section-2-title' } },
      // section 3
      {
        kind: 'block',
        component: 'blocks.section',
        fields: { heading: 'section-3-title' },
        html: ['section-3-text'],
      },
      // slideshow embed
      {
        kind: 'block',
        component: 'blocks.html-embed',
        fields: { title: 'slideshow-embed-title', src: 'slideshow-src' },
      },
      // section 4
      { kind: 'block', component: 'blocks.section', fields: { heading: 'section-4-title' } },
      // facts card-grid (4 fact cards — title/text paired)
      {
        kind: 'block',
        component: 'blocks.card-grid',
        fields: {},
        cards: [
          { title: 'fact-1-title', content: ['fact-1-text'] },
          { title: 'fact-2-title', content: ['fact-2-text'] },
          { title: 'fact-3-title', content: ['fact-3-text'] },
          { title: 'fact-4-title', content: ['fact-4-text'] },
        ],
      },
      // checklist embed
      {
        kind: 'block',
        component: 'blocks.html-embed',
        fields: { title: 'section-5-title-checklist-embed', src: 'checklist-embed-src' },
      },
      // final CTA
      {
        kind: 'block',
        component: 'blocks.callout-cta',
        fields: {
          heading: 'final-section-title',
          buttonLabel: 'final-section-button-text',
          buttonUrl: 'final-section-button-url',
        },
      },
      // alternate CTA (Webflow field: alternate-cta-title, not alternate-cta-heading)
      {
        kind: 'block',
        component: 'blocks.callout-cta',
        fields: {
          heading: 'alternate-cta-title',
          text: 'alternate-cta-text',
          buttonLabel: 'alternate-cta-button-text',
          buttonUrl: 'alternate-cta-button-url',
        },
      },
      // tool CTA (Webflow fields: tool-cta-title, tool-cta-text, tool-cta-link-text, tool-cta-link)
      {
        kind: 'block',
        component: 'blocks.callout-cta',
        fields: {
          heading: 'tool-cta-title',
          text: 'tool-cta-text',
          buttonLabel: 'tool-cta-link-text',
          buttonUrl: 'tool-cta-link',
        },
      },
    ],
  },

  // elap (23 fields)
  {
    source: 'elap',
    target: 'edu-page',
    kind: 'article',
    fixedTopicSlug: 'elap',
    rules: [
      { kind: 'scalar', from: 'name', to: 'title' },
      { kind: 'scalar', from: 'slug', to: 'slug' },
      { kind: 'asset', from: 'hero-image', to: 'heroImage' },
      { kind: 'skip', from: 'module-identifier' },
      // hero section
      {
        kind: 'block',
        component: 'blocks.section',
        fields: { kicker: 'hero-kicker' },
        html: ['hero-description'],
      },
      // optional list section
      {
        kind: 'block',
        component: 'blocks.section',
        fields: { heading: 'optional-list-section-title' },
        html: ['optional-list-text'],
      },
      // google form section 1
      {
        kind: 'block',
        component: 'blocks.html-embed',
        fields: { title: 'google-form-section-title', label: 'iframe-title', src: 'iframe-src' },
      },
      // section 2 (Webflow: section-2-title, section-2-text)
      {
        kind: 'block',
        component: 'blocks.section',
        fields: { heading: 'section-2-title' },
        html: ['section-2-text'],
      },
      // section 2 CTA
      {
        kind: 'block',
        component: 'blocks.callout-cta',
        fields: { buttonLabel: 'section-2-button-text', buttonUrl: 'section-2-button-url' },
      },
      // section 3 (Webflow: section-3-title; no section-3-description, only button fields)
      {
        kind: 'block',
        component: 'blocks.section',
        fields: { heading: 'section-3-title' },
      },
      {
        kind: 'block',
        component: 'blocks.callout-cta',
        fields: { buttonLabel: 'section-3-button-text', buttonUrl: 'section-3-button-url' },
      },
      // slideshow embed
      { kind: 'block', component: 'blocks.html-embed', fields: { src: 'iframe-slideshow-src' } },
      // google form 2
      {
        kind: 'block',
        component: 'blocks.html-embed',
        fields: { title: 'google-form-title', src: 'google-form-embed-src' },
      },
      // second google form (Webflow: second-google-form-src, not second-google-form-embed-src)
      {
        kind: 'block',
        component: 'blocks.html-embed',
        fields: { title: 'second-google-form-title', src: 'second-google-form-src' },
      },
    ],
  },

  // urban-agriculture (51 fields)
  {
    source: 'urban-agriculture',
    target: 'edu-page',
    kind: 'article',
    rules: [
      { kind: 'scalar', from: 'name', to: 'title' },
      { kind: 'scalar', from: 'slug', to: 'slug' },
      { kind: 'scalar', from: 'short-description-text', to: 'summary' },
      { kind: 'asset', from: 'main-image', to: 'heroImage' },
      { kind: 'topic', from: 'category' },
      { kind: 'skip', from: 'module-identifier' },
      // content body rich text
      { kind: 'block', component: 'blocks.rich-text', fields: {}, html: ['content-body'] },
      // section 1
      {
        kind: 'block',
        component: 'blocks.section',
        fields: { heading: 'section-heading', subheading: 'subheading-1' },
      },
      // image-text pairs x3
      {
        kind: 'block',
        component: 'blocks.image-text',
        fields: { image: 'image-text-pair-image' },
        html: ['image-text-pair-content'],
      },
      {
        kind: 'block',
        component: 'blocks.image-text',
        fields: { image: 'image-text-pair-image-2' },
        html: ['image-text-pair-content-2'],
      },
      {
        kind: 'block',
        component: 'blocks.image-text',
        fields: { image: 'image-text-pair-image-3' },
        html: ['image-text-pair-content-3'],
      },
      // section 2
      {
        kind: 'block',
        component: 'blocks.section',
        fields: { heading: 'section-heading-2', subheading: 'subheading-2' },
      },
      // icon card-grid x3 (icon-svg-code fields are skipped — no Strapi target for raw SVG)
      { kind: 'skip', from: 'icon-svg-code' },
      { kind: 'skip', from: 'icon-2-svg-code' },
      { kind: 'skip', from: 'icon-3-svg-code' },
      // icon card-grid x3 (heading/text paired)
      {
        kind: 'block',
        component: 'blocks.card-grid',
        fields: {},
        cards: [
          { title: 'card-1-heading', content: ['card-1-text'] },
          { title: 'card-2-heading', content: ['card-2-text'] },
          { title: 'card-3-heading', content: ['card-3-text'] },
        ],
      },
      // section 3
      {
        kind: 'block',
        component: 'blocks.section',
        fields: { heading: 'section-heading-3', subheading: 'subheading-3' },
      },
      // image-text x4
      {
        kind: 'block',
        component: 'blocks.image-text',
        fields: { image: 'text-and-image-1-image' },
        html: ['text-and-image-1-text'],
      },
      {
        kind: 'block',
        component: 'blocks.image-text',
        fields: { image: 'text-and-image-2-image' },
        html: ['text-and-image-2-text'],
      },
      {
        kind: 'block',
        component: 'blocks.image-text',
        fields: { image: 'text-and-image-3-image' },
        html: ['text-and-image-3-text'],
      },
      {
        kind: 'block',
        component: 'blocks.image-text',
        fields: { image: 'text-and-image-4-image' },
        html: ['text-and-image-4-text'],
      },
      // large text block
      { kind: 'block', component: 'blocks.rich-text', fields: {}, html: ['large-text-block'] },
      // large text block with button + CTA
      {
        kind: 'block',
        component: 'blocks.section',
        fields: { heading: 'large-text-block-with-button' },
      },
      {
        kind: 'block',
        component: 'blocks.callout-cta',
        fields: { buttonLabel: 'button-text', buttonUrl: 'button-url-2' },
      },
      // single column section
      {
        kind: 'block',
        component: 'blocks.section',
        fields: { image: 'single-column-section-image' },
        html: ['single-column-section-text'],
      },
      // small card links grid (title/link paired)
      {
        kind: 'block',
        component: 'blocks.card-grid',
        fields: {},
        cards: [
          { title: 'small-card-1-title', linkUrl: 'small-card-1-link', linkLabel: 'Learn more' },
          { title: 'small-card-2-title', linkUrl: 'small-card-2-link', linkLabel: 'Learn more' },
          { title: 'small-card-3-title', linkUrl: 'small-card-3-link', linkLabel: 'Learn more' },
        ],
      },
      // google form embeds
      { kind: 'block', component: 'blocks.html-embed', fields: { src: 'google-form-script' } },
      {
        kind: 'block',
        component: 'blocks.html-embed',
        fields: { src: 'google-form-script-2-optional' },
      },
      // related resources
      { kind: 'block', component: 'blocks.rich-text', fields: {}, html: ['related-resources'] },
    ],
  },

  // usda-101 (4 fields)
  {
    source: 'usda-101',
    target: 'edu-page',
    kind: 'article',
    fixedTopicSlug: 'fsa-farm-loans',
    rules: [
      { kind: 'scalar', from: 'name', to: 'title' },
      { kind: 'scalar', from: 'slug', to: 'slug' },
      { kind: 'block', component: 'blocks.video', fields: { videoUrl: 'video' } },
      { kind: 'block', component: 'blocks.rich-text', fields: {}, html: ['plain-text'] },
    ],
  },

  // usda — FSA Loan Programs (9 fields), fixed topic: fsa-farm-loans
  {
    source: 'usda',
    target: 'edu-page',
    kind: 'article',
    fixedTopicSlug: 'fsa-farm-loans',
    rules: [
      { kind: 'scalar', from: 'name', to: 'title' },
      { kind: 'scalar', from: 'slug', to: 'slug' },
      { kind: 'scalar', from: 'subtitle', to: 'summary' },
      { kind: 'skip', from: 'category' }, // topic fixed via fixedTopicSlug
      { kind: 'skip', from: 'module-identifier' },
      { kind: 'skip', from: 'video-cover' },
      {
        kind: 'block',
        component: 'blocks.video',
        fields: { videoUrl: 'video-url-hash' },
      },
      { kind: 'block', component: 'blocks.rich-text', fields: {}, html: ['post-body-3'] },
      { kind: 'block', component: 'blocks.rich-text', fields: {}, html: ['post-body-4'] },
    ],
  },

  // tools (10 fields), fixed topic: toolbox
  {
    source: 'tools',
    target: 'edu-page',
    kind: 'article',
    fixedTopicSlug: 'toolbox',
    rules: [
      { kind: 'scalar', from: 'name', to: 'title' },
      { kind: 'scalar', from: 'slug', to: 'slug' },
      { kind: 'scalar', from: 'short-description', to: 'summary' },
      { kind: 'asset', from: 'main-image', to: 'heroImage' },
      { kind: 'skip', from: 'category' }, // topic fixed via fixedTopicSlug
      { kind: 'skip', from: 'module-identifier' },
      { kind: 'block', component: 'blocks.rich-text', fields: {}, html: ['content-body'] },
      { kind: 'block', component: 'blocks.html-embed', fields: { src: 'google-form-script' } },
      {
        kind: 'block',
        component: 'blocks.html-embed',
        fields: { src: 'google-form-script-2-optional' },
      },
      { kind: 'block', component: 'blocks.rich-text', fields: {}, html: ['related-resources'] },
    ],
  },
];
