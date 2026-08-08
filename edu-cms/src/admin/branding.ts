/**
 * Single source of truth for admin-panel branding.
 *
 * A deployment that is not FarmRaise-branded (a white-label USDA/FSA instance, say) should only
 * need to edit this file plus the images in ./assets — not app.tsx or the translation overrides.
 *
 * Colors are taken from fr-web (app/globals.css). Names below mirror the fr-web token names so
 * the two codebases stay greppable against each other.
 */

export const PRODUCT_NAME = 'FarmRaise CMS';

/** Used for the browser tab title suffix — see the title guard in app.tsx. */
export const TAB_TITLE_SUFFIX = PRODUCT_NAME;

export const COLORS = {
  darkGreen: '#036a38',
  lightGreen: '#dfeee5',
  lighterGreen: '#f5faf9',
  rolloverGreen: '#009975',
  emeraldGreen: '#e3ffee',

  deepTeal: '#156671',
  lightTeal: '#eaf3f3',

  darkGrey: '#606b76',
  mediumGrey: '#757575',
  disabledGrey: '#acb8c3',
  borderGrey: '#d7d7d7',
  lightGrey: '#e5e8ec',
  lighterGrey: '#efefef',

  warningYellow: '#c29100',
  warningBackground: '#fff4db',
  warningMango: '#f0a432',
  errorRed: '#c71010',
  focusBlue: '#1d70ed',
} as const;

/**
 * fr-web's surface palette.
 *
 * Hex equivalents of the oklch values in fr-web/app/globals.css:
 *   oklch(1 0 0)     #ffffff   --background / --card (light)
 *   oklch(0.985 0 0) #fafafa   --sidebar (light)
 *   oklch(0.97 0 0)  #f5f5f5   --muted / --secondary / --accent (light)
 *   oklch(0.922 0 0) #e5e5e5   --border (light) / --primary (dark)
 *   oklch(0.708 0 0) #a1a1a1   --ring (light) / --muted-foreground (dark)
 *   oklch(0.556 0 0) #737373   --muted-foreground (light) / --ring (dark)
 *   oklch(0.439 0 0) #525252
 *   oklch(0.371 0 0) #404040
 *   oklch(0.269 0 0) #262626   --secondary / --muted / --accent (dark)
 *   oklch(0.205 0 0) #171717   --card / --sidebar (dark)
 *   oklch(0.145 0 0) #0a0a0a   --background (dark) / --foreground (light)
 */
const SURFACE = {
  white: '#ffffff',
  grey50: '#fafafa',
  grey100: '#f5f5f5',
  grey200: '#e5e5e5',
  grey300: '#d4d4d4',
  grey400: '#a1a1a1',
  grey500: '#737373',
  grey600: '#525252',
  grey700: '#404040',
  grey800: '#262626',
  grey900: '#171717',
  grey950: '#0a0a0a',
} as const;

export const LIGHT_THEME_COLORS = {
  primary100: COLORS.lighterGreen,
  primary200: COLORS.lightGreen,
  primary500: COLORS.rolloverGreen,
  primary600: COLORS.darkGreen,
  primary700: '#02502a',
  buttonPrimary500: COLORS.rolloverGreen,
  buttonPrimary600: COLORS.darkGreen,
  neutral0: SURFACE.white,
  neutral100: SURFACE.grey100,
  neutral150: '#ebebeb',
  neutral200: SURFACE.grey200,
  neutral300: SURFACE.grey300,
  neutral400: SURFACE.grey400,
  neutral500: SURFACE.grey500,
  neutral600: SURFACE.grey600,
  neutral700: SURFACE.grey700,
  neutral800: SURFACE.grey800,
  neutral900: SURFACE.grey900,
  neutral1000: SURFACE.grey950,

  danger500: COLORS.errorRed,
  danger600: COLORS.errorRed,
  warning500: COLORS.warningYellow,
  warning100: COLORS.warningBackground,

  alternative100: COLORS.lightTeal,
  alternative200: '#c2dcdf',
  alternative500: '#2d8b99',
  alternative600: COLORS.deepTeal,
  alternative700: '#0e4b53',
} as const;

export const DARK_THEME_COLORS = {
  primary100: '#0f2a1d',
  primary200: '#14402a',
  primary500: COLORS.darkGreen,
  primary600: COLORS.rolloverGreen,
  primary700: '#3fbe8c',
  buttonPrimary500: COLORS.darkGreen,
  buttonPrimary600: COLORS.rolloverGreen,

  neutral0: SURFACE.grey900,
  neutral100: SURFACE.grey950,
  neutral150: SURFACE.grey800,
  neutral200: SURFACE.grey700,
  neutral300: SURFACE.grey600,
  neutral400: SURFACE.grey500,
  neutral500: SURFACE.grey400,
  neutral600: SURFACE.grey400,
  neutral700: SURFACE.grey200,
  neutral800: SURFACE.grey50,
  neutral900: SURFACE.grey50,
  neutral1000: SURFACE.white,

  danger500: '#f16d63',
  danger600: '#f16d63',
  warning500: COLORS.warningMango,
  warning600: COLORS.warningMango,

  danger100: SURFACE.grey950,
  danger200: SURFACE.grey700,
  warning100: SURFACE.grey950,
  warning200: SURFACE.grey700,
  secondary100: SURFACE.grey950,
  secondary200: SURFACE.grey700,
  success100: SURFACE.grey950,
  success200: SURFACE.grey700,
  alternative100: SURFACE.grey950,
  alternative200: SURFACE.grey700,
  alternative500: '#4aa3ad',
  alternative600: '#4aa3ad',
  alternative700: '#a8d5d9',
} as const;
