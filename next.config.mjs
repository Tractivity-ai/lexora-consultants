import { fileURLToPath } from 'node:url';

export default {
  devIndicators: false,
  images: { deviceSizes: [640, 828, 1080, 1344], imageSizes: [256, 384], minimumCacheTTL: 604800 },
  outputFileTracingIncludes: { '/*': ['./content/**/*'] },
  outputFileTracingExcludes: { '/*': ['./.lexora-admin/**/*', './public/cinematic/**/*'] },
  async headers() {
    // These files keep their names when they change, so browsers use them for a day and then check for a newer one.
    const day = [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }];
    return [...['/media/:path+', '/icons/:path+', '/content-images/:path+', '/cinematic/:path+'].map(source => ({ source, headers: day })), { source: '/cinematic/:dir(film[0-9]+(?:-portrait)?|final3|motion-polish|motion-portrait|final-polish|mission-handoff|join-repair|film-video|bank-continuity|bank-continuity-v3)/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] }];
  },
  turbopack: { root: fileURLToPath(new URL('.', import.meta.url)) },
};

