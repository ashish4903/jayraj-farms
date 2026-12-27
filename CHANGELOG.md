# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added (convenience)

- "Do we deliver to you?" checker on Home and at checkout: type a village name or PIN code, in
  Marathi, Hindi or English; at checkout it chooses the delivery area.
- UPI details on the order confirmation page: QR code for the order total, the UPI ID with a copy
  button and a "Pay with UPI app" button on phones. Shows "coming soon" until the UPI ID is set.
- Anonymous visitor counts with Vercel Web Analytics on the live site, and a privacy note on Help.

### Added (trust and content)

- Recipes page with Varhadi gavran rassa, Kadaknath curry and egg curry, each with a "Buy for
  this recipe" button.
- Breed guide comparing gavran, Kadaknath and broiler, as a table on wide screens and cards on phones.
- Farm gallery with an accessible photo viewer, showing "coming soon" tiles until photos are added.
- Google review links on Home, Contact and the order confirmation page, "coming soon" until set.

### Changed

- The menu button now appears below 1080 px so the seven-item menu always fits.

### Performance

- Pages other than Home and Shop now load when first opened, so the first download is smaller.
- The site works offline after the first visit and can be installed on a phone's home screen.

### Fixed

- Link previews on WhatsApp and Facebook now use the full site address for the image.
- Egg plans now follow the delivery area's minimum order.
- "Pre-book now" on the Home page now selects the festival date at checkout.
- A friendly error page with reload and call buttons replaces a blank screen if a page fails.

### Changed

- The site is now hosted on Vercel at https://jayraj-farms.vercel.app; the GitHub Pages
  deployment has been removed.

### Added

- Weekly egg plan page: customers choose eggs, pack, frequency, day and slot and send the
  plan to WhatsApp for the farm to confirm.
- Festival pre-booking: upcoming festivals appear on the Home page and their dates can be
  chosen at checkout beyond the usual booking window.
- Dismissible seasonal notice bar under the header.
- "Order again" card on Home and Shop that refills the basket from the last order.
- For farmers page listing chicks and hatching eggs, with an enquiry form.
- Hindi, with a language menu for Marathi, Hindi and English across the site, content and
  WhatsApp messages.
- Vercel hosting configuration with security and caching headers.
- "Follow us" Facebook and Instagram links in the footer and on the Contact page, shown as
  "coming soon" until the page links are added to `business.json`.

## [0.1.0] - 2026-12-20

### Added

- Home page with farm story, product categories, ordering steps, delivery areas and FAQ.
- Shop with category filters, size options, stock badges and quantity controls.
- Basket drawer that is kept on the customer's device.
- Checkout with delivery area fees, minimum order checks, delivery day and slot, and
  cash or UPI on delivery.
- Order sent as a ready-made WhatsApp message, with a confirmation page.
- Events page for bulk orders and the cooking service (ready curry), with an enquiry form
  sent on WhatsApp for a quote.
- Farm contact details for Kurli, Ghatanji, delivery areas for Kurli and Ghatanji, and
  delivery slots from 7 am to 11:30 pm with a two-hour lead time.
- Marathi (default) and English.
- About, Help and policies, Contact and Credits pages.
- Preview mode that keeps ordering switched off until real business details are added.
- Content files for prices, stock, areas and FAQ, checked automatically in tests.
- Unit, component, end-to-end and accessibility tests; CI and GitHub Pages deployment.
