import path from 'node:path';

const strapiUrl = new URL(process.env.STRAPI_URL || 'http://localhost:1337');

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
    unoptimized: false,
    remotePatterns: [
      {
        protocol: strapiUrl.protocol.replace(':', ''),
        hostname: strapiUrl.hostname,
        port: strapiUrl.port || '',
      },
    ],
  },
};

export default nextConfig;
