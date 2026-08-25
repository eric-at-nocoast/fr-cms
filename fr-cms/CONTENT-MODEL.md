# Content Model

The FarmRaise education hub content model, as implemented in `fr-cms/src`.

Source of truth is always the schema files themselves — `src/api/*/content-types/*/schema.json`
for types, `src/components/**/*.json` for components. This document explains the conventions and
intent that the JSON alone doesn't convey. If the two disagree, the JSON wins and this file needs
updating.

Content types are edited through the Content-Type Builder in the admin, which rewrites those JSON
files; the database tables are generated from them. Never hand-write a migration for a content
type change.

---

## Overview

Seven content types — six collection types and one single type.

| Type               | Kind       | UID                                  | Table             | Purpose                                             |
| ------------------ | ---------- | ------------------------------------ | ----------------- | --------------------------------------------------- |
| **Topic**          | collection | `api::topic.topic`                   | `topics`          | Self-nesting taxonomy; the site's primary hierarchy |
| **Edu Page**       | collection | `api::edu-page.edu-page`             | `edu_pages`       | Editorial pages — articles and topic landings       |
| **Program**        | collection | `api::program.program`               | `programs`        | USDA/FSA funding programs                           |
| **Program Update** | collection | `api::program-update.program-update` | `program_updates` | Dated announcements, often disaster-triggered       |
| **Resource**       | collection | `api::resource.resource`             | `resources`       | Downloadable tools — spreadsheets, files            |
| **Event**          | collection | `api::event.event`                   | `events`          | Scheduled events (modeled, not yet used — see Gaps) |
| **Hub Config**     | **single** | `api::hub-config.hub-config`         | `hub_configs`     | Per-deployment site chrome, nav, and theming        |

### Relations

```mermaid
erDiagram
    TOPIC ||--o{ TOPIC : "parent / children"
    TOPIC ||--o{ EDU_PAGE : "manyToOne (topic)"
    TOPIC ||--o{ PROGRAM : "manyToOne (topic)"
    HUB_CONFIG }o--|| TOPIC : "nav item -> oneToOne"
    EDU_PAGE {
        dynamiczone body "13 block types"
        component seo "shared.seo"
    }
```

The relation graph is deliberately shallow. **Topic is the only hub.** Program Update, Resource,
and Event are flat — they carry no topic relation and are surfaced through their own index routes
rather than through the topic tree.

---

## Cross-cutting conventions

These three patterns repeat across every collection type and matter more than any individual field.

### 1. Provenance: `origin` / `sourceId` / `sourceVersion`

Every collection type (all six — not Hub Config) carries:

```jsonc
"origin":        { "type": "enumeration", "enum": ["farmraise", "customer"],
                   "default": "farmraise", "required": true },
"sourceId":      { "type": "string" },
"sourceVersion": { "type": "string" }
```

This is what makes the CMS multi-tenant-ready and re-seedable:

- **`origin`** separates FarmRaise-authored canonical content from content a customer creates in
  their own deployment. It is required with a default, so it can never be null — every row is
  attributable.
- **`sourceId`** is the upstream Webflow item ID. It's the idempotency key for seeding: the
  importer looks up an existing document by `sourceId` first, falling back to `slug`
  (`database/seeds/import-dataset.ts` → `findBySourceIdOrSlug`). This is why re-running a seed
  updates rather than duplicates.
- **`sourceVersion`** stamps which dataset version produced the row, matching `sourceVersion` in
  the dataset `manifest.json`.

**Implication for new content types:** if a type will ever be seeded or migrated, it needs all
three fields. Omitting them makes the type non-idempotent on import.

### 2. Localization

Every type sets `pluginOptions.i18n.localized: true` at the type level. Within each type only the
_human-authored prose_ fields are individually localized — `title`/`name`, `summary`, `description`,
`body`, `excerpt`. Structural and operational fields are deliberately **not** localized and are
shared across locales:

- `slug`, `order`, `kind`, `category`, `programType`
- all URLs (`moreInfoUrl`, `registrationUrl`, `downloadUrl`, `googleSheetsUrl`, `officialUpdateLink`)
- all media (`heroImage`, `icon`, `file`, `logo`)
- all dates and the provenance triplet

So a translated page shares one slug and one hero image with its source locale.

### 3. Draft & publish

`draftAndPublish: true` on all six collection types. **Hub Config is the exception** —
`draftAndPublish: false`, because site chrome should take effect immediately without a publish
step.

`fr-ui` requests `status: 'published'` on every query (`lib/strapi.ts` → `DEFAULTS`), so drafts
never reach the public site.

---

## Content types in detail

### Topic

The taxonomy backbone. Self-referential adjacency list:

```jsonc
"parent":   { "relation": "manyToOne",  "target": "api::topic.topic", "inversedBy": "children" },
"children": { "relation": "oneToMany",  "target": "api::topic.topic", "mappedBy":  "parent"   }
```

Roots are topics with `parent == null` — `getTopicTree()` fetches all topics and filters client-side
rather than querying for null. Ordering is manual via `order` (integer, default `0`), sorted
`order:asc`.

Also: `name`, `slug` (uid off `name`), `description`, `icon` (image).

> **Depth limit:** breadcrumb construction populates a fixed four levels of `parent` nesting
> (`lib/strapi.ts` → `getEduPage`). Topic nesting deeper than ~4 levels will render incomplete
> breadcrumbs. Strapi's REST API has no recursive populate, so this bound is structural, not a
> config value.

### Edu Page

The main editorial type and the only one with a dynamic zone.

| Field       | Type        | Notes                                        |
| ----------- | ----------- | -------------------------------------------- |
| `title`     | string      | required, localized                          |
| `slug`      | uid         | required, off `title`                        |
| `kind`      | enum        | `article` \| `landing`, default `article`    |
| `summary`   | text        | localized                                    |
| `heroImage` | media       | images only                                  |
| `order`     | integer     | default `0`                                  |
| `topic`     | relation    | manyToOne → Topic                            |
| `seo`       | component   | `shared.seo`, non-repeatable                 |
| `body`      | dynamiczone | 13 block types — see the Block catalog below |

`kind` drives routing rather than layout alone: `landing` pages are listed on the homepage
(`listLandingPages()` filters `kind == 'landing'`, sorts `order:asc`), while articles are reached
at `/[topicSlug]/[slug]`. A page is looked up by the **pair** of slugs, so `slug` need only be
unique within a topic.

### Program

`name`, `slug`, `description` (blocks), `topic` relation, plus:

- `programType` — enum: `loan` | `disaster-assistance` | `cost-share` | `service` | `other`
- `fundUse`, `tags` — `json`, free-form arrays
- `maxAmount`, `deadline` — **strings, not numbers/dates**, because upstream values are prose
  ("Up to $500,000", "Rolling"). Do not assume these are parseable.
- `moreInfoUrl`

### Program Update

Dated announcements; the highest-volume type (124 rows seeded).

`title`, `slug`, `publishDate` (date, **required**), `excerpt`, `body` (blocks),
`officialUpdateLink`, plus a disaster-response cluster: `triggeringDisaster`, `impactedArea`,
`applicationDeadline` (string), `affectedCounties` (json), `tags` (json).

### Resource

`title`, `description`, `category` (enum: `crop` | `livestock` | `fish` | `honey-bee` | `finance`),
and three mutually-complementary delivery paths: `googleSheetsUrl`, `downloadUrl`, and `file`
(media, `files` only). None is required — a resource may use any one.

### Event

`title`, `startsAt`/`endsAt` (datetime), `location`, `registrationUrl`, `description` (blocks).
Modeled and API-exposed but not yet used — see [Gaps](#gaps-and-known-limitations).

### Hub Config (single type)

Per-deployment branding, which is what makes one codebase serve multiple customer hubs.

- `siteName`, `logo`
- `theme` → `config.theme` component: `primaryColor`, `secondaryColor`, `fontFamily`
- `nav` → repeatable `config.nav-item`: `label` (required), `url`, and an optional `oneToOne`
  relation to a Topic — so a nav entry either points at an arbitrary URL or resolves to a topic
- `footer` (blocks), `defaultLocale` (string, default `en-US`), `showVendorPromo` (boolean)

---

## Components

20 components in three namespaces.

### `blocks.*` — the Edu Page dynamic zone

All 13 are registered in `body` and all 13 are rendered by `fr-ui/components/blocks/BlockRenderer.tsx`.
The zone and the renderer are currently in sync; adding a block requires updating both, plus the
`Block` union in `fr-ui/lib/types.ts`.

| Component            | Shape                                                                                                                                                                               |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `blocks.rich-text`   | `content` (blocks). The default prose block.                                                                                                                                        |
| `blocks.section`     | Heaviest layout block: `kicker`, `heading`, `body`, `image` + `imageAlt`, `imagePosition` (`none`\|`left`\|`right`\|`top`), and an inline callout (`calloutHeading`, `calloutText`) |
| `blocks.image-text`  | `content` + `image`/`imageAlt`, `position` (`left`\|`right`, default `right`)                                                                                                       |
| `blocks.accordion`   | `heading` + repeatable `blocks.accordion-item` (`label` required, `body`)                                                                                                           |
| `blocks.comparison`  | `heading`, `columnALabel`/`columnBLabel` + repeatable `blocks.comparison-row` (`label` required, `valueA`, `valueB`) — a fixed two-column table                                     |
| `blocks.card-grid`   | `heading` + repeatable `blocks.card` (`title`, `description`, `image`, `linkLabel`/`linkUrl`, `content`)                                                                            |
| `blocks.steps`       | `heading` + repeatable `blocks.step` (`stepNumber`, `title` required, `body`, `actionLabel`/`actionUrl`)                                                                            |
| `blocks.callout-cta` | `heading`, `text`, `buttonLabel`/`buttonUrl`, `style` (`primary`\|`secondary`\|`subtle`)                                                                                            |
| `blocks.promo`       | Marketing unit: `heading`, `text`, `ctaLabel`/`ctaUrl`, `rating`, `socialProof`, multi `images`                                                                                     |
| `blocks.media`       | `media` (images/videos/files) + `caption`                                                                                                                                           |
| `blocks.video`       | `videoUrl`, `thumbnail`, `title`, `duration`, `publishDate`, `description`                                                                                                          |
| `blocks.embed`       | Structured embed: `embedType` (`resource-finder`\|`jotform`\|`iframe`\|`custom`, **required**), `config` (json), `src`, `title`                                                     |
| `blocks.html-embed`  | Raw embed: `title`, `src`, `html`, `embedKind` (`iframe`\|`google-form`\|`slideshow`\|`checklist`\|`svg`\|`custom`)                                                                 |

> **Two embed blocks, on purpose.** `blocks.embed` is the curated path — a known `embedType` plus
> structured `config`. `blocks.html-embed` is the migration escape hatch for arbitrary Webflow
> markup. Both are filtered at render time by `fr-ui/lib/embed-policy.ts`; prefer `blocks.embed`
> for anything new.

Four components are children only, never placed directly in the zone: `blocks.accordion-item`,
`blocks.comparison-row`, `blocks.card`, and `blocks.step`. Each is nested inside its parent
(`blocks.accordion`, `blocks.comparison`, `blocks.card-grid`, `blocks.steps` respectively).
13 zone blocks + 4 children + 2 `config.*` + 1 `shared.seo` = 20.

### `config.*`

`config.theme` and `config.nav-item`, both used only by Hub Config (see above).

### `shared.seo`

Attached to Edu Page only. `metaTitle`, `metaDescription`, `ogImage`, `canonicalUrl`,
`noindex` (boolean, default `false`).

---

## Public API surface

`src/grant-public-read.ts` grants the users-permissions **public** role `find` + `findOne` on the
six collection types, and `find` on Hub Config. It's idempotent — it checks for each permission
before creating it — and runs on bootstrap.

Nothing else is public. There are no public write permissions.

| Route                  | Notes                     |
| ---------------------- | ------------------------- |
| `/api/topics`          | + `/:documentId`          |
| `/api/edu-pages`       | + `/:documentId`          |
| `/api/programs`        | + `/:documentId`          |
| `/api/program-updates` | + `/:documentId`          |
| `/api/resources`       | + `/:documentId`          |
| `/api/events`          | + `/:documentId`          |
| `/api/hub-config`      | single type — `find` only |

`fr-ui` consumes these through `@strapi/client` in `lib/strapi.ts`, with seven query functions:
`getHubConfig`, `getTopicTree`, `getEduPage`, `listLandingPages`, `listPrograms`,
`listProgramUpdates`, `listResources`.

---

## Seeding

The dataset lives at `fr-cms/database/seeds/data/v1/`, generated from Webflow by the `fr-migrate`
workspace. `manifest.json` records `sourceVersion`, `generatedAt`, the Webflow `siteId`, the
producing `gitSha`, and per-type counts:

| Type           | Seeded rows |
| -------------- | ----------- |
| topic          | 12          |
| edu-page       | 28          |
| program        | 35          |
| program-update | 124         |
| resource       | 6           |

Import is idempotent by `sourceId` then `slug`. Media is uploaded through the upload service and
deduplicated per import via an in-memory cache keyed on `fileId`.

Seeding on boot is **opt-in**: `src/bootstrap-seed.ts` returns immediately unless
`SEED_ON_BOOT=true`. Override the directory with `SEED_DATA_DIR`; a missing `manifest.json` logs a
warning and skips rather than failing boot.

---

## Gaps and known limitations

Current as of this writing — worth re-checking against the code before relying on any of them.

- **Event is unused end-to-end.** It has a schema and a public route, but no seed data
  (no `events.json`), no query function in `fr-ui/lib/strapi.ts`, and no page rendering it.
  It is scaffolding for a future feature.
- **Program Update and Resource have no topic relation**, so they can't be surfaced within the
  topic tree — only on their own index routes.
- **Breadcrumbs cap at ~4 ancestor levels** (see Topic).
- **`maxAmount`, `deadline`, `applicationDeadline` are strings**, not numbers or dates. They can't
  be sorted or range-filtered meaningfully.
- **`fundUse`, `tags`, `affectedCounties` are `json`**, so they are unvalidated and unqueryable as
  relations. Faceted filtering on tags would need them promoted to a real relation or enum.
- **`fr-ui` pins `locale: 'en'`** in its query defaults while Hub Config's `defaultLocale` field
  defaults to `'en-US'`. The i18n plumbing exists throughout the model, but the front end is
  effectively single-locale today; these two will need reconciling before a second locale ships.
- **The `edu-` prefix is legacy.** The workspaces were renamed `edu-*` → `fr-*`, but the Edu Page
  content type kept its name deliberately: renaming it would mean a data migration plus breaking
  `/api/edu-pages` for every consumer. `edu_pages`, `api::edu-page.edu-page`, and
  `edu-pages.json` are expected to stay as they are.
