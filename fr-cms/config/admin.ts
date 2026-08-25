export default ({ env }) => ({
  auth: { secret: env('ADMIN_JWT_SECRET', 'test-admin-secret') },
  apiToken: { salt: env('API_TOKEN_SALT', 'test-api-salt') },
  transfer: { token: { salt: env('TRANSFER_TOKEN_SALT', 'test-transfer-salt') } },

  // De-Strapi / self-host posture. `promoteEE` also removes the upsell banner and free-trial
  // modals; `docLinks` removes every outbound docs.strapi.io link; `nps` removes the survey,
  // which phones home. See specs/.../2026-08-07-admin-rebrand-design.md.
  flags: {
    nps: false,
    promoteEE: false,
    docLinks: false,
  },
});
