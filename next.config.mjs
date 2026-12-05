/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  eslint: { ignoreDuringBuilds: true },
  async rewrites() {
    return [
      { source: '/hero-3d', destination: '/hero-3d/index.html' },
      { source: '/hero-ario', destination: '/hero-ario/index.html' },
    ];
  },
};
export default nextConfig;
