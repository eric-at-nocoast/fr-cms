import path from 'node:path';

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  sassOptions: {
    loadPaths: [
      path.join(process.cwd(), 'node_modules/@uswds/uswds/packages'),
      path.join(process.cwd(), '../node_modules/@uswds/uswds/packages'),
    ],
  },
  images: { unoptimized: false, remotePatterns: [{ protocol: 'https', hostname: '**' }] },
};

export default nextConfig;
