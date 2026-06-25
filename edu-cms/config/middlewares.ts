const mediaHost = process.env.MEDIA_CSP_HOST;
const imgSrc = ["'self'", 'data:', 'blob:', ...(mediaHost ? [mediaHost] : [])];
const mediaSrc = ["'self'", 'data:', 'blob:', ...(mediaHost ? [mediaHost] : [])];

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
