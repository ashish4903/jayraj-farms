import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/baloo-2/500.css';
import '@fontsource/baloo-2/700.css';
import '@fontsource/baloo-2/800.css';
import '@fontsource/mukta/400.css';
import '@fontsource/mukta/500.css';
import '@fontsource/mukta/700.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import './styles/pages.css';
import App from './App.jsx';
import { business } from './lib/content.js';
import { shouldTrack, startAnalytics } from './lib/analytics.js';

if (
  shouldTrack({
    prod: import.meta.env.PROD,
    hostname: window.location.hostname,
    siteUrl: business.siteUrl,
  })
) {
  startAnalytics().catch(() => {
    // Visitor counts are optional; the site works without them.
  });
}

// Offline support in production builds only (the dev server serves files differently).
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // The site works without it.
    });
  });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
