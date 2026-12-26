/**
 * Builds the extra <head> tags for index.html from business.json.
 * Share previews (WhatsApp, Facebook) need absolute URLs, so the site address
 * comes from `business.siteUrl`. Preview builds are kept out of search results.
 */
export function headTags(business) {
  const site = String(business.siteUrl || '').replace(/\/+$/, '');
  const tags = [];
  if (site) {
    tags.push(
      `<meta property="og:url" content="${site}/" />`,
      `<meta property="og:image" content="${site}/og-image.png" />`,
    );
  }
  if (business.placeholder) {
    tags.push('<meta name="robots" content="noindex" />');
    return tags.join('\n    ');
  }
  if (site) tags.push(`<link rel="canonical" href="${site}/" />`);
  const data = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: business.name.en,
    alternateName: business.name.mr,
    description: business.tagline.en,
    telephone: business.phone,
    founder: business.owner?.en,
    ...(site ? { url: `${site}/`, image: `${site}/og-image.png` } : {}),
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
  tags.push(`<script type="application/ld+json">${json}</script>`);
  return tags.join('\n    ');
}
