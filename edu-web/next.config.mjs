import path from 'node:path';

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  sassOptions: {
    includePaths: [path.join(process.cwd(), 'node_modules/@uswds/uswds/packages')],
  },
  images: { unoptimized: false, remotePatterns: [{ protocol: 'https', hostname: '**' }] },
};

export default nextConfig;
