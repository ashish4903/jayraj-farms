import { formatDate, formatPrice } from './format.js';

const LABELS = {
  mr: {
    greeting: 'नमस्कार! मला ही ऑर्डर द्यायची आहे:',
    order: 'ऑर्डर क्र.',
    items: 'वस्तू',
    subtotal: 'एकूण वस्तू',
    delivery: 'डिलिव्हरी शुल्क',
    free: 'मोफत',
    total: 'एकूण रक्कम',
    name: 'नाव',
    phone: 'फोन',
    address: 'पत्ता',
    landmark: 'खूण',
    area: 'परिसर',
    when: 'डिलिव्हरी',
    payment: 'पेमेंट',
    notes: 'टीप',
    cash: 'डिलिव्हरीवेळी रोख',
    upi: 'डिलिव्हरीवेळी UPI',
    prebook: 'आगाऊ बुकिंग',
  },
  hi: {
    greeting: 'नमस्ते! मुझे यह ऑर्डर देना है:',
    order: 'ऑर्डर सं.',
    items: 'सामान',
    subtotal: 'सामान का कुल',
    delivery: 'डिलीवरी शुल्क',
    free: 'मुफ़्त',
    total: 'कुल रक़म',
    name: 'नाम',
    phone: 'फ़ोन',
    address: 'पता',
    landmark: 'पहचान',
    area: 'इलाक़ा',
    when: 'डिलीवरी',
    payment: 'भुगतान',
    notes: 'नोट',
    cash: 'डिलीवरी पर नकद',
    upi: 'डिलीवरी पर UPI',
    prebook: 'पहले से बुकिंग',
  },
  en: {
    greeting: 'Hello! I would like to place this order:',
    order: 'Order no.',
    items: 'Items',
    subtotal: 'Items total',
    delivery: 'Delivery fee',
    free: 'Free',
    total: 'Total to pay',
    name: 'Name',
    phone: 'Phone',
    address: 'Address',
    landmark: 'Landmark',
    area: 'Area',
    when: 'Delivery',
    payment: 'Payment',
    notes: 'Notes',
    cash: 'Cash on delivery',
    upi: 'UPI on delivery',
    prebook: 'Pre-booking',
  },
};

export function makeOrderId(now = new Date(), random = Math.random, prefix = 'JF') {
  const ymd = `${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const suffix = Math.floor(random() * 36 ** 4)
    .toString(36)
    .toUpperCase()
    .padStart(4, '0');
  return `${prefix}-${ymd}-${suffix}`;
}

export function buildOrderMessage({
  lang,
  orderId,
  lines,
  summary,
  customer,
  area,
  slot,
  festival,
}) {
  const L = LABELS[lang] || LABELS.en;
  const price = (n) => formatPrice(n, lang);
  const out = [L.greeting, '', `*${L.order} ${orderId}*`, '', `*${L.items}*`];
  for (const line of lines) {
    out.push(
      `• ${line.product.name[lang]} (${line.variant.label[lang]}) × ${line.qty} = ${price(line.total)}`,
    );
  }
  out.push(
    '',
    `${L.subtotal}: ${price(summary.subtotal)}`,
    `${L.delivery}: ${summary.fee ? price(summary.fee) : L.free}`,
    `*${L.total}: ${price(summary.total)}*`,
    '',
    `${L.name}: ${customer.name.trim()}`,
    `${L.phone}: ${customer.phone.trim()}`,
    `${L.address}: ${customer.address.trim()}`,
  );
  if (customer.landmark?.trim()) out.push(`${L.landmark}: ${customer.landmark.trim()}`);
  out.push(
    `${L.area}: ${area.name[lang]}`,
    `${L.when}: ${formatDate(customer.date, lang)}, ${slot.label[lang]}`,
    ...(festival ? [`${L.prebook}: ${festival.name[lang]}`] : []),
    `${L.payment}: ${L[customer.payment] || L.cash}`,
  );
  if (customer.notes?.trim()) out.push(`${L.notes}: ${customer.notes.trim()}`);
  return out.join('\n');
}

const ENQUIRY = {
  mr: {
    greeting: 'नमस्कार! मला कार्यक्रमासाठी कोटेशन हवे आहे:',
    ref: 'संदर्भ क्र.',
    name: 'नाव',
    phone: 'फोन',
    event: 'कार्यक्रम',
    date: 'दिनांक',
    time: 'वेळ',
    guests: 'पाहुणे',
    services: 'सेवा',
    bird: 'पक्षी',
    venue: 'ठिकाण',
    notes: 'टीप',
  },
  hi: {
    greeting: 'नमस्ते! मुझे कार्यक्रम के लिए कोटेशन चाहिए:',
    ref: 'संदर्भ सं.',
    name: 'नाम',
    phone: 'फ़ोन',
    event: 'कार्यक्रम',
    date: 'तारीख़',
    time: 'समय',
    guests: 'मेहमान',
    services: 'सेवाएँ',
    bird: 'पक्षी',
    venue: 'स्थल',
    notes: 'नोट',
  },
  en: {
    greeting: 'Hello! I would like a quote for an event:',
    ref: 'Ref. no.',
    name: 'Name',
    phone: 'Phone',
    event: 'Event',
    date: 'Date',
    time: 'Time',
    guests: 'Guests',
    services: 'Services',
    bird: 'Bird',
    venue: 'Venue',
    notes: 'Notes',
  },
};

/**
 * Builds the WhatsApp text for an event enquiry. `labels` maps option ids
 * (event type, bird) to display text in the chosen language.
 */
export function buildEnquiryMessage({ lang, refId, enquiry, services, labels }) {
  const L = ENQUIRY[lang] || ENQUIRY.en;
  const chosen = services
    .filter((sv) => enquiry.services.includes(sv.id))
    .map((sv) => sv.name[lang]);
  const out = [
    L.greeting,
    '',
    `*${L.ref} ${refId}*`,
    '',
    `${L.name}: ${enquiry.name.trim()}`,
    `${L.phone}: ${enquiry.phone.trim()}`,
    `${L.event}: ${labels.eventType}`,
    `${L.date}: ${formatDate(enquiry.date, lang)}${enquiry.time ? `, ${L.time} ${enquiry.time}` : ''}`,
    `${L.guests}: ${Number(enquiry.guests)}`,
    `${L.services}: ${chosen.join(', ')}`,
    `${L.bird}: ${labels.bird}`,
    `${L.venue}: ${enquiry.venue.trim()}`,
  ];
  if (enquiry.notes?.trim()) out.push(`${L.notes}: ${enquiry.notes.trim()}`);
  return out.join('\n');
}

export function whatsappUrl(number, text) {
  const digits = String(number).replace(/\D/g, '');
  return text
    ? `https://wa.me/${digits}?text=${encodeURIComponent(text)}`
    : `https://wa.me/${digits}`;
}
