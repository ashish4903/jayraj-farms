# JayrajFarms

Website for **JayrajFarms (जयराज फार्म्स)**, a family poultry farm in Kurli (Ghatanji,
Yavatmal) selling gavran desi hens and roosters, Kadaknath, fresh eggs and cleaned chicken
with home delivery, plus bulk orders and a cooking service for events.

Customers browse the shop, fill a basket, choose their delivery area, day and time slot,
and send the finished order on WhatsApp. Payment is cash or UPI on delivery.

For weddings, birthdays and other functions, the Events page collects an enquiry (event
type, date, guests, services such as bulk birds, bulk cleaned chicken or the cooking
service with ready curry) and sends it on WhatsApp so the farm can reply with a quote.

- Marathi by default, with Hindi and English
- Works well on phones, fully keyboard and screen-reader accessible
- No server, accounts, payment gateway or tracking: it is a static site
- Customer details stay on the customer's device and go only into the WhatsApp message

## Updating prices, stock and farm details

Everything the farm may need to change lives in [`src/content/`](src/content). These files
can be edited directly on GitHub (open the file, click the pencil icon, save). The site
redeploys automatically after the change is merged into `main`.

| File              | What it holds                                                                                                       |
| ----------------- | ------------------------------------------------------------------------------------------------------------------- |
| `business.json`   | Name, owner, WhatsApp/phone, address, hours, delivery slots, lead time, Facebook and Instagram links, UPI details   |
| `products.json`   | Products, sizes and prices, stock (`available`, `limited`, `soldout`); `eggPlan: true` offers it in the egg plan    |
| `areas.json`      | Delivery areas with delivery fee, minimum order, and the villages (`places`) and PIN codes (`pins`) each one covers |
| `categories.json` | Shop categories                                                                                                     |
| `faq.json`        | Questions and answers on the Help page                                                                              |
| `festivals.json`  | Festivals open for pre-booking: `date` and `bookBy` (`YYYY-MM-DD`); entries with an empty date are hidden           |
| `notices.json`    | Short notices shown under the header between `from` and `to`, with an optional link                                 |
| `recipes.json`    | Recipes with ingredients and steps in each language, and the product the "Buy" button adds                          |
| `breeds.json`     | Breed guide comparing gavran, Kadaknath and broiler (`sold: false` marks a breed the farm does not sell)            |
| `gallery.json`    | Farm photos (`photos/<file>` in `public/photos/`) with alt text in each language                                    |
| `chicks.json`     | Chicks and hatching eggs listed on the For farmers page (prices are given on enquiry)                               |

Every text has a Marathi (`mr`), Hindi (`hi`) and English (`en`) version. Prices are whole rupees.
The tests check these files, so a typo such as a missing translation or a zero price
is caught before it reaches the website.

### Going live

`business.json` starts with `"placeholder": true`. While it is set:

- a "preview" banner is shown and prices are marked as samples
- orders are shown as a preview and are **not** sent to WhatsApp
- search engines are asked not to index the site

The farm's contact details, delivery areas and slots are already filled in. To go live,
confirm the real prices in `products.json`, add the FSSAI number to `business.json` when
available, then set `"placeholder": false`.

`siteUrl` in `business.json` is the public address of the site. It is used for the link preview
shown when the site is shared on WhatsApp or Facebook, so update it if the site moves to its
own domain.

Before going live, also check with the farm:

- the dates for Gatari Amavasya and Dussehra in `festivals.json` (left empty until confirmed)
- that the chicks and hatching eggs in `chicks.json` are really sold, and remove any that are not
- that the notices in `notices.json` are still current
- farm photos for `gallery.json` (the gallery shows "coming soon" tiles until they are added)
- the Google Business Profile links for `business.json` → `google` (`reviewUrl` for writing a review,
  `profileUrl` for reading them); the buttons show "coming soon" until they are set
- the farm's UPI ID and the payee name exactly as the UPI app shows it, for `business.json` →
  `upi` (`id`, `payeeName`); the order confirmation then shows a QR code for the order total,
  and "UPI details coming soon" until then. Make a ₹1 test payment after setting it.
- the villages and PIN codes delivered to, for `places` and `pins` in `areas.json`; the
  "Do we deliver to you?" checker on Home and at checkout matches names in Marathi, Hindi or
  English spelling (only Kurli and PIN 445306 are listed so far)

Delivery slots have a `start` and `end` hour (24-hour clock). A slot can be booked for
the same day only if it starts at least `leadHours` from the time of ordering.

### Product photos

Products show original illustrations. To use a real photo, add it to `public/photos/`
and set the product's `"photo"` to `"photos/<file-name>.jpg"`.

## Development

Requires Node.js 22 or newer.

```bash
npm install
npm run dev          # local site at http://localhost:5173
npm run check        # lint, format check, unit tests with coverage, build
npm run test:e2e     # browser tests with accessibility checks
npm run format       # format all files
```

### Project layout

```
src/content/     editable business data
src/i18n/        interface text in Marathi, Hindi and English
src/lib/         cart, pricing, delivery dates, WhatsApp message, validation, routing
src/components/  shared UI and illustrations
src/views/       pages
src/styles/      design tokens and styles
src/sw/          service worker template (filled in at build time)
e2e/             Playwright tests
```

## Deployment

The site is hosted on [Vercel](https://vercel.com) at https://jayraj-farms.vercel.app, connected to this repository:

- every merge to `main` deploys the live site
- every pull request gets its own preview link
- build settings and security headers are in [`vercel.json`](vercel.json)

### Offline and install

Production builds include a service worker (`sw.js`, generated from [`src/sw/sw.js`](src/sw/sw.js)).
It stores the site's scripts and styles on the first visit, so the shop and other pages still
open on a weak or missing connection, and customers can add the site to their home screen.
Pages are always fetched fresh when online, so a new deployment shows on the next visit.
Orders are still sent through WhatsApp, which needs a connection.

### Visitor stats

The live site counts page visits with [Vercel Web Analytics](https://vercel.com/docs/analytics),
which uses no cookies and collects no personal details (the Help page says so). It runs only on
the address in `siteUrl`, never in local builds or tests. To see the numbers, turn on
**Analytics** in the Vercel project once; until then nothing is recorded.

A custom domain can be added later in the Vercel project's Domains settings.

## License

Code is released under the [MIT License](LICENSE). Business names, text and illustrations
belong to JayrajFarms.
