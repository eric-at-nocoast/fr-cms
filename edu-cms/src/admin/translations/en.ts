import { PRODUCT_NAME } from '../branding';

/**
 * Overrides for every admin-panel translation key whose English value mentions Strapi.
 *
 * Covers the four plugins edu-cms actually loads: admin, content-type-builder, email, i18n.
 * `tests/admin-branding.test.ts` re-derives that list from the installed packages and fails if a
 * Strapi upgrade introduces a key we do not override here — so this map must stay exhaustive.
 *
 * IMPORTANT: every value here must be non-empty. react-intl treats an empty string as a missing
 * message and silently falls back to the component's hardcoded `defaultMessage` — which is the
 * Strapi-branded text we are trying to replace. Blanking a string out is therefore not possible
 * from this file; surfaces that must disappear entirely have to be removed another way (config
 * flags, the widgets reducer, or not installing the plugin at all). `admin-branding.test.ts`
 * enforces the non-empty rule.
 */
const en: Record<string, string> = {
  // --- Auth pages -------------------------------------------------------------------------
  'Auth.form.button.login.strapi': `Log in via ${PRODUCT_NAME}`,
  'Auth.form.register.subtitle': `Credentials are only used to authenticate in ${PRODUCT_NAME}. All saved data will be stored in your database.`,
  'Auth.form.welcome.subtitle': `Log in to your ${PRODUCT_NAME} account`,
  'Auth.form.welcome.title': `Welcome to ${PRODUCT_NAME}!`,

  // --- Settings ---------------------------------------------------------------------------
  'Settings.application.strapi-version': `${PRODUCT_NAME} Version`,
  'Settings.application.strapiVersion': `${PRODUCT_NAME} Version`,
  'Settings.permissions.users.listview.header.subtitle': `All the users who have access to the ${PRODUCT_NAME} admin panel`,
  'Settings.email.plugin.placeholder.defaultFrom': 'ex: No-Reply <no-reply@example.gov>',
  'Settings.email.plugin.placeholder.defaultReplyTo': 'ex: Support <support@example.gov>',

  // --- Navigation -------------------------------------------------------------------------
  'app.components.LeftMenu.navbrand.title': PRODUCT_NAME,

  // --- Home page ecosystem promos ---------------------------------------------------------
  // These BlockLinks and the deploy-now widget advertise Strapi's commercial ecosystem. The
  // deploy-now widget only registers when the strapi-cloud plugin is installed (see
  // StrapiApp.tsx), which edu-cms does not install, so it never renders here — its string is
  // overridden anyway to keep this map exhaustive against the upgrade guard in the tests.
  'app.components.BlockLink.blog.content': `Read the latest news about ${PRODUCT_NAME}.`,
  'app.components.BlockLink.cloud': 'Hosting',
  'app.components.BlockLink.cloud.content': 'Self-hosted deployment documentation.',
  'app.components.BlockLink.tutorial.content': `Follow step-by-step instructions to use and customize ${PRODUCT_NAME}.`,
  'HomePage.widget.deploy-now.description': 'Deploy your application',

  // --- Upsell / trial / NPS / update notices ----------------------------------------------
  // The surfaces themselves are removed by flags.promoteEE / flags.nps and by
  // notifications.releases:false in app.tsx. These overrides are belt-and-braces so the strings
  // are safe even if a future Strapi version renders them through another path.
  'app.components.FreeTrialWelcomeModal.description1':
    'For the next 30 days, you will have full access to advanced features like Content History, Releases and Single Sign-On (SSO).',
  'app.components.NpsSurvey.banner-title': `How likely are you to recommend ${PRODUCT_NAME} to a friend or colleague?`,
  'notification.version.update.message': `A new version of ${PRODUCT_NAME} is available!`,
  'notification.ee.warning.over-.message':
    'Add seats to {licenseLimitStatus, select, OVER_LIMIT {invite} AT_LIMIT {re-enable}} Users. If you already did it but it is not reflected yet, make sure to restart your app.',

  // --- Guided tour / AI copy --------------------------------------------------------------
  // The guided tour only renders when NODE_ENV === 'development' (GuidedTour/Overview.tsx), so
  // it never appears in the shipped bundle, which runs NODE_ENV=production. Overridden anyway so
  // developers running `yarn develop` also see FarmRaise branding.
  'tours.overview.subtitle': `Follow the guided tour to get the most out of ${PRODUCT_NAME}.`,
  'tours.overview.strapiCloud.label': 'Deploy your application',
  'tours.contentTypeBuilder.AIChat.content':
    '<p>If you have any questions about the Content-Type Builder, ask them here.</p>',
  'chat.input.defaults.strapi': `Tell me about ${PRODUCT_NAME}`,
  'chat.input.thinking': 'Thinking...',
  'chat.input.placeholder': 'Ask a question...',
  'chat.input.strapi-ai-can-make-errors': 'AI can make mistakes.',

  // --- Operational messages ---------------------------------------------------------------
  'components.AutoReloadBlocker.description': 'Run the CMS with one of the following commands:',
  'notification.info.autoreaload-disable': `${PRODUCT_NAME} is in production mode, editing content types is disabled. Please switch to development mode by starting your server in develop mode.`,
  'global.plugins.sentry.description': 'Send error events to Sentry.',
  'Settings.list.empty.description': `This is not a usual behavior, meaning that you have eventually modified the database manually. Make sure to have at least one locale saved in your database in order to be able to use ${PRODUCT_NAME} correctly.`,
};

export default en;
