import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { headTags } from './seo.js';
import { readSession, writeSession } from './storage.js';
import { LangContext } from './i18n.js';
import * as content from './content.js';
import ErrorBoundary from '../components/ErrorBoundary.jsx';

const { business, checkContent } = content;

describe('head tags', () => {
  it('uses absolute share links and keeps preview builds out of search', () => {
    const html = headTags({ ...business, placeholder: true });
    expect(html).toContain('<meta property="og:url" content="https://jayraj-farms.vercel.app/" />');
    expect(html).toContain('content="https://jayraj-farms.vercel.app/og-image.png"');
    expect(html).toContain('noindex');
    expect(html).not.toContain('canonical');
    expect(html).not.toContain('ld+json');
  });

  it('adds canonical and business data once live', () => {
    const html = headTags({ ...business, placeholder: false, siteUrl: 'https://example.com/' });
    expect(html).toContain('<link rel="canonical" href="https://example.com/" />');
    expect(html).toContain('"url":"https://example.com/"');
    expect(html).toContain('"postalCode":"445306"');
    expect(html).not.toContain('noindex');
  });

  it('skips share links when no site address is set', () => {
    const html = headTags({ ...business, placeholder: false, siteUrl: '' });
    expect(html).not.toContain('og:url');
    expect(html).not.toContain('canonical');
  });

  it('requires a valid site address in business.json', () => {
    const data = {
      business: { ...business, siteUrl: 'jayraj-farms.vercel.app' },
      products: content.products,
      categories: content.categories,
      areas: content.areas,
      faq: content.faq,
      services: content.services,
    };
    expect(checkContent(data).join('\n')).toContain('business.siteUrl');
  });
});

describe('session storage', () => {
  it('reads and writes values for the open tab', () => {
    expect(readSession('jf-x')).toBeNull();
    writeSession('jf-x', 'new-year-eve');
    expect(readSession('jf-x')).toBe('new-year-eve');
  });
});

describe('error boundary', () => {
  it('shows a friendly page when a view fails', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    function Broken() {
      throw new Error('boom');
    }
    render(
      <LangContext.Provider value={{ lang: 'en', setLang: () => {} }}>
        <ErrorBoundary>
          <Broken />
        </ErrorBoundary>
      </LangContext.Provider>,
    );
    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reload page' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Call us' })).toHaveAttribute(
      'href',
      'tel:+919689961968',
    );
    error.mockRestore();
  });
});
