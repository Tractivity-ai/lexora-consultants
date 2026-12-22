import { fileURLToPath } from 'node:url';

export default {
  devIndicators: false,
  outputFileTracingIncludes: { '/*': ['./content/**/*'] },
  outputFileTracingExcludes: { '/*': ['./.lexora-admin/**/*', './public/cinematic/**/*'] },
  async headers() {
    return [{ source: '/cinematic/:dir(film[0-9]+(?:-portrait)?|final3|motion-polish|motion-portrait|final-polish|mission-handoff|join-repair|bank-continuity|bank-continuity-v3)/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] }];
  },
  turbopack: { root: fileURLToPath(new URL('.', import.meta.url)) },
};

