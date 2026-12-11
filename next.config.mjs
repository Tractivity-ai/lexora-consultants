import { fileURLToPath } from 'node:url';

export default {
  devIndicators: false,
  async headers() {
    return [{ source: '/cinematic/film3/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] }];
  },
  turbopack: { root: fileURLToPath(new URL('.', import.meta.url)) },
};
