import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const business = JSON.parse(readFileSync(new URL('./src/content/business.json', import.meta.url)));

/** Adds search-engine metadata from business.json. Preview builds are kept out of search results. */
function businessMeta() {
  return {
    name: 'business-meta',
    transformIndexHtml(html) {
      if (business.placeholder) {
        return html.replace('<!--seo-->', '<meta name="robots" content="noindex" />');
      }
      const data = {
        '@context': 'https://schema.org',
        '@type': 'LocalBusiness',
        name: business.name.en,
        alternateName: business.name.mr,
        description: business.tagline.en,
        telephone: business.phone,
        founder: business.owner?.en,
        address: {
          '@type': 'PostalAddress',
          streetAddress: business.address.en,
          addressLocality: business.locality,
          addressRegion: business.region,
          postalCode: business.postalCode,
          addressCountry: 'IN',
        },
        openingHours: business.hours.en,
      };
      const json = JSON.stringify(data).replace(/</g, '\\u003c');
      return html.replace('<!--seo-->', `<script type="application/ld+json">${json}</script>`);
    },
  };
}

export default defineConfig({
  base: process.env.VITE_BASE || '/',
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
