import fs from 'fs';
import path from 'path';
import en from '../src/admin/translations/en';
import { PRODUCT_NAME } from '../src/admin/branding';

/**
 * The admin panel must not show the word "Strapi" to an operator. Rather than snapshotting the
 * rendered UI, this re-derives the branded-string list from the installed packages, so a Strapi
 * upgrade that introduces a new "Strapi" string fails here instead of silently leaking branding.
 *
 * Scope is the four admin-facing plugins edu-cms actually loads (see package.json dependencies;
 * @strapi/strapi pulls in admin, content-type-builder and email).
 */
const PLUGIN_PACKAGES = [
  '@strapi/admin',
  '@strapi/content-type-builder',
  '@strapi/email',
  '@strapi/i18n',
];

function loadPluginTranslations(pkg: string): Record<string, string> {
  const pkgRoot = path.dirname(require.resolve(`${pkg}/package.json`));
  const file = path.join(pkgRoot, 'admin/src/translations/en.json');
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

describe('admin branding translations', () => {
  const branded: Array<{ pkg: string; key: string; value: string }> = [];

  beforeAll(() => {
    for (const pkg of PLUGIN_PACKAGES) {
      for (const [key, value] of Object.entries(loadPluginTranslations(pkg))) {
        if (typeof value === 'string' && /strapi/i.test(value)) {
          branded.push({ pkg, key, value });
        }
      }
    }
  });

  it('finds the branded strings it is meant to be guarding', () => {
    // Sanity check: if resolution silently broke, `branded` would be empty and every other
    // assertion here would pass vacuously.
    expect(branded.length).toBeGreaterThan(20);
  });

  it('overrides every string that mentions Strapi', () => {
    const missing = branded
      .filter(({ key }) => !(key in en))
      .map(({ pkg, key }) => `${pkg}: ${key}`);

    expect(missing).toEqual([]);
  });

  it('has no empty override', () => {
    // react-intl treats an empty message as missing and falls back to the component's hardcoded
    // defaultMessage — i.e. the Strapi-branded string. An empty value here looks like a removal
    // but is actually a no-op, so it must fail the build.
    const empty = Object.entries(en)
      .filter(([, value]) => value.trim() === '')
      .map(([key]) => key);

    expect(empty).toEqual([]);
  });

  it('introduces no new mention of Strapi in the overrides', () => {
    const leaking = Object.entries(en)
      .filter(([, value]) => /strapi/i.test(value))
      .map(([key]) => key);

    expect(leaking).toEqual([]);
  });

  it('renames the version label to the product name', () => {
    expect(en['Settings.application.strapiVersion']).toBe(`${PRODUCT_NAME} Version`);
    expect(en['Settings.application.strapi-version']).toBe(`${PRODUCT_NAME} Version`);
  });

  it('renames the left-nav brand to the product name', () => {
    expect(en['app.components.LeftMenu.navbrand.title']).toBe(PRODUCT_NAME);
  });
});
