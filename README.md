# JayrajFarms

Website for **JayrajFarms (जयराज फार्म्स)**, a family poultry farm selling gavran desi
hens and roosters, Kadaknath, fresh eggs and cleaned chicken with home delivery.

Customers browse the shop, fill a basket, choose their delivery area, day and time slot,
and send the finished order on WhatsApp. Payment is cash or UPI on delivery.

- Marathi by default, with English
- Works well on phones, fully keyboard and screen-reader accessible
- No server, accounts, payment gateway or tracking: it is a static site
- Customer details stay on the customer's device and go only into the WhatsApp message

## Updating prices, stock and farm details

Everything the farm may need to change lives in [`src/content/`](src/content). These files
can be edited directly on GitHub (open the file, click the pencil icon, save). The site
redeploys automatically after the change is merged into `main`.

| File              | What it holds                                                         |
| ----------------- | --------------------------------------------------------------------- |
| `business.json`   | Name, WhatsApp and phone number, address, hours, order cut-off, slots |
| `products.json`   | Products, sizes and prices, stock (`available`, `limited`, `soldout`) |
| `areas.json`      | Delivery areas with delivery fee and minimum order                    |
| `categories.json` | Shop categories                                                       |
| `faq.json`        | Questions and answers on the Help page                                |

Every text has a Marathi (`mr`) and an English (`en`) version. Prices are whole rupees.
The tests check these files, so a typo such as a missing translation or a zero price
is caught before it reaches the website.

### Going live

`business.json` starts with `"placeholder": true`. While it is set:

- a "preview" banner is shown and prices are marked as samples
- orders are shown as a preview and are **not** sent to WhatsApp
- search engines are asked not to index the site

To go live, fill in the real WhatsApp number (`91` followed by the 10-digit mobile
number), phone, address, hours, delivery areas and prices, then set `"placeholder": false`.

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
src/i18n/        interface text in Marathi and English
src/lib/         cart, pricing, delivery dates, WhatsApp message, validation, routing
src/components/  shared UI and illustrations
src/views/       pages
src/styles/      design tokens and styles
e2e/             Playwright tests
```

## Deployment

Pushing to `main` runs CI and publishes the site to GitHub Pages. A custom domain can be
added later in the repository's Pages settings.

## License

Code is released under the [MIT License](LICENSE). Business names, text and illustrations
belong to JayrajFarms.
