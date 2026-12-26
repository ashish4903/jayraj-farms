import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { headTags } from './src/lib/seo.js';

const business = JSON.parse(readFileSync(new URL('./src/content/business.json', import.meta.url)));

/** Adds share-preview and search-engine tags from business.json. */
function businessMeta() {
  return {
    name: 'business-meta',
    transformIndexHtml(html) {
      return html.replace('<!--seo-->', headTags(business));
    },
  };
}

/**
 * Emits sw.js with the list of built scripts and styles to keep offline.
 * Fonts are left out (cached when first used) to keep the first install small.
 */
function serviceWorker() {
  return {
    name: 'service-worker',
    apply: 'build',
    generateBundle(_options, bundle) {
      const files = Object.keys(bundle).filter((f) => /\.(js|css)$/.test(f));
      const precache = ['/', '/manifest.webmanifest', '/favicon.svg', ...files.map((f) => `/${f}`)];
      const version = createHash('sha256').update(precache.join()).digest('hex').slice(0, 12);
      const source = readFileSync(new URL('./src/sw/sw.js', import.meta.url), 'utf8')
        .replace('__VERSION__', version)
        .replace('__PRECACHE__', JSON.stringify(precache));
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

export default defineConfig({
  base: '/',
  plugins: [react(), businessMeta(), serviceWorker()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.js'],
    include: ['src/**/*.test.{js,jsx}'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{js,jsx}'],
      exclude: ['src/main.jsx', 'src/sw/**', 'src/test/**', 'src/**/*.test.{js,jsx}'],
      thresholds: { lines: 80, statements: 80, branches: 70, functions: 80 },
    },
  },
});
