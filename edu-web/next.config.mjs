import path from 'node:path';

const strapiUrl = new URL(process.env.STRAPI_URL || 'http://localhost:1337');

const remotePatterns = [
  {
    protocol: strapiUrl.protocol.replace(':', ''),
    hostname: strapiUrl.hostname,
    port: strapiUrl.port || '',
  },
];

// Behind the bundle's reverse proxy, uploaded media is served from a public host
// that differs from the internal STRAPI_URL. Allow it when provided.
if (process.env.PUBLIC_MEDIA_HOST) {
  const media = new URL(process.env.PUBLIC_MEDIA_HOST);
  remotePatterns.push({
    protocol: media.protocol.replace(':', ''),
    hostname: media.hostname,
    port: media.port || '',
  });
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  sassOptions: {
    loadPaths: [
      path.join(process.cwd(), 'node_modules/@uswds/uswds/packages'),
      path.join(process.cwd(), '../node_modules/@uswds/uswds/packages'),
    ],
  },
  images: {
    unoptimized: process.env.NEXT_IMAGE_UNOPTIMIZED === 'true',
    remotePatterns,
  },
  // Strapi's local upload provider serves media at relative `/uploads/...` paths.
  // In the bundle these resolve same-origin (Caddy proxies them to the CMS). When
  // edu-web and the CMS run on separate origins (e.g. local dev / parity harness),
  // proxy `/uploads/*` to the CMS so relative media URLs and next/image resolve.
  async rewrites() {
    return [
      {
        source: '/uploads/:path*',
        destination: `${strapiUrl.origin}/uploads/:path*`,
      },
    ];
  },
};

export default nextConfig;
