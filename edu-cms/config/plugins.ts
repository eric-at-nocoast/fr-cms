export default ({ env }) => {
  const uploadProvider = env('UPLOAD_PROVIDER', 'local');

  const uploadConfig =
    uploadProvider === 'aws-s3'
      ? {
          provider: '@strapi/provider-upload-aws-s3',
          providerOptions: {
            baseUrl: env('S3_BASE_URL'),
            s3Options: {
              region: env('AWS_REGION'),
              params: { Bucket: env('S3_BUCKET') },
            },
          },
        }
      : { provider: 'local' };

  return {
    i18n: { enabled: true },
    'users-permissions': {
      config: {
        jwtSecret: env('JWT_SECRET', 'test-users-permissions-jwt-secret'),
      },
    },
    upload: { config: uploadConfig },
  };
};
