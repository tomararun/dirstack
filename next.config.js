/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["geist"],
  experimental: {
    // CSV imports in the admin panel upload files of up to 5 MB.
    serverActions: { bodySizeLimit: '6mb' },
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  // The site used to be a single tools directory at /tools. Keep old links working.
  async redirects() {
    return [
      { source: '/tools', destination: '/ai-tools', permanent: true },
      { source: '/tools/:slug', destination: '/ai-tools/:slug', permanent: true },
      { source: '/categories/:slug', destination: '/ai-tools/category/:slug', permanent: true },
    ];
  },
};

module.exports = nextConfig;
