import { defineConfig } from 'astro/config';

// Set SITE_URL to the approved production origin before publishing.
export default defineConfig({
  site: process.env.SITE_URL || 'http://localhost:4321',
  output: 'static',
  compressHTML: true,
  devToolbar: { enabled: false },
  vite: {
    build: {
      // The WebGL scene is a deliberately separate, lazy-loaded chunk.
      // Keep its uncompressed size visible without failing the build warning.
      chunkSizeWarningLimit: 650,
    },
  },
});
