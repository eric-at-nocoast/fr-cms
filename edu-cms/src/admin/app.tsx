import { LIGHT_THEME_COLORS, DARK_THEME_COLORS, TAB_TITLE_SUFFIX } from './branding';
import en from './translations/en';
import logo from './assets/logo.png';

/**
 * Admin-panel branding for the FarmRaise education CMS.
 *
 * Everything here uses documented Strapi extension points so that `packages/` stays untouched and
 * this fork keeps rebasing cleanly on upstream Strapi. See
 * specs/education-cms-self-host/2026-08-07-admin-rebrand-design.md.
 *
 * Note: the favicon is NOT configured here. Strapi 5 removed the `head.favicon` option that
 * Strapi 4 had, and its admin HTML declares no <link rel="icon"> at all, so browsers fall back to
 * `/favicon.ico` — which the server's koa-favicon middleware serves from `edu-cms/favicon.png`.
 * That file is the FarmRaise mark; placing it there also fixed a pre-existing 500 on every
 * /favicon.ico request.
 */

/**
 * Strapi's design system types the theme as a fully-populated DefaultTheme, but StrapiApp merges
 * whatever we pass over the built-in theme (see StrapiApp.createCustomConfigurations). Passing a
 * partial is both intended and necessary — we only want to move the brand colors.
 */
// Cast is confined to the theme, where the partial-vs-DefaultTheme mismatch actually lives.
const lightTheme = { colors: LIGHT_THEME_COLORS } as unknown as Record<string, unknown>;
const darkTheme = { colors: DARK_THEME_COLORS } as unknown as Record<string, unknown>;

export default {
  config: {
    auth: { logo },
    menu: { logo },
    theme: {
      light: lightTheme,
      dark: darkTheme,
    },
    translations: { en },

    // Removes the "a new version of Strapi is available" notification, which both names Strapi
    // and checks upstream for releases.
    notifications: { releases: false },

    // Note: `tutorials: false` is NOT set here. StrapiApp stores it but nothing reads it, so it
    // is vestigial and would imply a guarantee we do not have. The Home page guided tour is
    // instead gated on NODE_ENV === 'development' (GuidedTour/Overview.tsx), so it never renders
    // in the shipped bundle, which runs NODE_ENV=production.
  },

  bootstrap() {
    installTitleGuard();
  },
};

/**
 * Rewrites the browser tab title, which is the one user-visible surface with no config hook.
 *
 * Two places hardcode "Strapi" into document.title and neither reads configuration:
 *   - packages/core/admin/admin/src/components/DefaultDocument.tsx  ("Strapi Admin", initial load)
 *   - packages/core/admin/admin/src/components/PageHelpers.tsx      ("<page> | Strapi", per route)
 *
 * Patching either would put a permanent conflict in an upstream file, so we observe the <title>
 * element instead and rewrite it on change. The guard re-entrancy check keeps our own write from
 * retriggering the observer.
 */
function installTitleGuard() {
  if (typeof document === 'undefined') return;

  let rewriting = false;

  const rewrite = () => {
    if (rewriting) return;

    const current = document.title;
    if (!/strapi/i.test(current)) return;

    rewriting = true;
    // "Content Manager | Strapi" -> "Content Manager | FarmRaise CMS"
    // "Strapi Admin"             -> "FarmRaise CMS"
    document.title = /\|/.test(current)
      ? `${current.split('|')[0].trim()} | ${TAB_TITLE_SUFFIX}`
      : TAB_TITLE_SUFFIX;
    rewriting = false;
  };

  rewrite();

  const titleEl = document.querySelector('title');
  if (!titleEl) return;

  new MutationObserver(rewrite).observe(titleEl, { childList: true });
}
