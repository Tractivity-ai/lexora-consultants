import { fileURLToPath } from 'node:url';

export default {
  devIndicators: false,
  async headers() {
    return [{ source: '/cinematic/:dir(film[0-9]+(?:-portrait)?)/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] }];
  },
  turbopack: { root: fileURLToPath(new URL('.', import.meta.url)) },
};
