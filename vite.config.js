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

export default defineConfig({
  base: '/',
  plugins: [react(), businessMeta()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.js'],
    include: ['src/**/*.test.{js,jsx}'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{js,jsx}'],
      exclude: ['src/main.jsx', 'src/test/**', 'src/**/*.test.{js,jsx}'],
      thresholds: { lines: 80, statements: 80, branches: 70, functions: 80 },
    },
  },
});
