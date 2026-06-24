export default ({ env }) => ({
  i18n: { enabled: true },
  'users-permissions': {
    config: {
      jwtSecret: env('JWT_SECRET', 'test-users-permissions-jwt-secret'),
    },
  },
});
