const mediaHosts: string[] = [];

if (process.env.MEDIA_CSP_HOST) {
  mediaHosts.push(process.env.MEDIA_CSP_HOST);
}

if (process.env.UPLOAD_PROVIDER === 'aws-s3') {
  if (process.env.S3_BASE_URL) {
    mediaHosts.push(process.env.S3_BASE_URL);
  } else if (process.env.S3_BUCKET && process.env.AWS_REGION) {
    mediaHosts.push(`https://${process.env.S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com`);
  }
}

// De-duplicate while preserving order
const uniqueMediaHosts = [...new Set(mediaHosts)];

const imgSrc = ["'self'", 'data:', 'blob:', ...uniqueMediaHosts];
const mediaSrc = ["'self'", 'data:', 'blob:', ...uniqueMediaHosts];

export default [
  'strapi::logger',
  'strapi::errors',
  {
    name: 'strapi::security',
    config: {
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          'connect-src': ["'self'", 'https:'],
          'img-src': imgSrc,
          'media-src': mediaSrc,
        },
      },
    },
  },
  'strapi::cors',
  'strapi::poweredBy',
  'strapi::query',
  'strapi::body',
  'strapi::session',
  'strapi::favicon',
  'strapi::public',
];
