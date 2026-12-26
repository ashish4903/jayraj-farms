import { useRef, useState } from 'react';
import {
  AlertCircle,
  CalendarCheck,
  Egg,
  HandCoins,
  Lock,
  MessageCircle,
  Repeat,
} from 'lucide-react';
import { useLang } from '../lib/i18n.js';
import { areas, business, products } from '../lib/content.js';
import { formatDate, formatPrice, locale } from '../lib/format.js';
import { summarize } from '../lib/pricing.js';
import { addDays, weekdayName } from '../lib/calendar.js';
import { buildRequestMessage, FREQUENCIES, validateEggPlan, WEEKDAYS } from '../lib/requests.js';
import { makeOrderId, whatsappUrl } from '../lib/whatsapp.js';
import { readJSON, writeJSON } from '../lib/storage.js';
import { navigate } from '../lib/router.js';
import { ProductArt } from '../components/Art.jsx';
import Field from '../components/Field.jsx';
import { CUSTOMER_KEY, LAST_ORDER_KEY } from '../lib/keys.js';

const FIELD_ORDER = [
  'product',
  'variant',
  'qty',
  'frequency',
  'day',
  'slot',
  'start',
  'area',
  'name',
  'phone',
  'address',
];

const POINTS = [
  [Repeat, 'eggPlanPoint2'],
  [CalendarCheck, 'eggPlanPoint1'],
  [HandCoins, 'eggPlanPoint3'],
];

export const eggProducts = () => products.filter((p) => p.eggPlan && p.stock !== 'soldout');

function initialForm(eggs) {
  const saved = readJSON(CUSTOMER_KEY, null);
  const first = eggs[0];
  return {
    product: first?.id || '',
    variant: first?.variants[0].id || '',
    qty: '1',
    frequency: 'weekly',
    day: '',
    slot: '',
    start: '',
    area: areas.some((a) => a.id === saved?.area) ? saved.area : '',
    name: saved?.name || '',
    phone: saved?.phone || '',
    address: saved?.address || '',
    landmark: saved?.landmark || '',
    notes: '',
  };
}

export default function EggPlanView({ now: nowProp }) {
  const { t, pick, lang } = useLang();
  const [now] = useState(() => nowProp || new Date());
  const eggs = eggProducts();
  const [form, setForm] = useState(() => initialForm(eggs));
  const [errors, setErrors] = useState({});
  const formRef = useRef(null);
  const minDate = addDays(now, 1);
  const maxDate = addDays(now, 60);

  const product = eggs.find((p) => p.id === form.product);
  const variant = product?.variants.find((v) => v.id === form.variant);
  const area = areas.find((a) => a.id === form.area);
  const qty = Number(form.qty);
  const itemsTotal = variant && Number.isInteger(qty) && qty > 0 ? variant.price * qty : 0;
  // Each delivery must meet the area's minimum order, the same rule as a normal order.
  const summary = summarize(itemsTotal ? [{ total: itemsTotal, qty }] : [], area);
  const estimate = itemsTotal ? summary.total : 0;
  const blocked = Boolean(area) && itemsTotal > 0 && summary.belowMin;

  const update = (key) => (e) => {
    const { value } = e.target;
    setForm((f) => {
      const next = { ...f, [key]: value };
      if (key === 'product') {
        next.variant = eggs.find((p) => p.id === value)?.variants[0].id || '';
      }
      return next;
    });
    if (errors[key]) setErrors((errs) => ({ ...errs, [key]: undefined }));
  };

  const describedBy = (id, hint) =>
    errors[id] ? `ep-${id}-error` : hint ? `ep-${id}-hint` : undefined;

  const submit = (e) => {
    e.preventDefault();
    const found = validateEggPlan(form, {
      productIds: eggs.map((p) => p.id),
      variantIds: product ? product.variants.map((v) => v.id) : [],
      slotIds: business.slots.map((s) => s.id),
      areaIds: areas.map((a) => a.id),
      minDate,
      maxDate,
    });
    setErrors(found);
    const firstBad = FIELD_ORDER.find((k) => found[k]);
    if (firstBad) {
      formRef.current?.querySelector(`[name="${firstBad}"]`)?.focus();
      return;
    }
    if (blocked) return;
    const slot = business.slots.find((s) => s.id === form.slot);
    const refId = makeOrderId(now, Math.random, 'JF-EP');
    const message = buildRequestMessage({
      lang,
      greetingKey: 'msgEggGreeting',
      refId,
      rows: [
        ['msgEggs', `${product.name[lang]} (${variant.label[lang]}) × ${qty}`],
        ['msgFrequency', t(`freq_${form.frequency}`)],
        ['msgDay', weekdayName(Number(form.day), locale(lang))],
        ['msgSlot', slot.label[lang]],
        ['msgStart', formatDate(form.start, lang)],
        ['msgEstimate', formatPrice(estimate, lang)],
        ['msgName', form.name],
        ['msgPhone', form.phone],
        ['msgAddress', form.address],
        ['msgLandmark', form.landmark],
        ['msgArea', area.name[lang]],
        ['msgNotes', form.notes],
      ],
      footerKey: 'msgEggFooter',
    });
    const url = whatsappUrl(business.whatsapp, message);
    writeJSON(LAST_ORDER_KEY, { kind: 'eggplan', id: refId, message, url, lang });
    if (!business.placeholder) window.open(url, '_blank', 'noopener');
    navigate('/order');
  };

  const hasErrors = Object.values(errors).some(Boolean);

  return (
    <section className="section section--top">
      <div className="container">
        <div className="events-hero">
          <div>
            <p className="kicker kicker--pill">
              <Egg size={16} aria-hidden="true" /> {t('eggPlanKicker')}
            </p>
            <h1>{t('eggPlanTitle')}</h1>
            <p className="page-head__lead">{t('eggPlanLead')}</p>
            <ul className="plan-points">
              {POINTS.map(([Icon, key]) => (
                <li key={key}>
                  <Icon size={18} aria-hidden="true" /> {t(key)}
                </li>
              ))}
            </ul>
          </div>
          <div className="plan-art">
            <ProductArt name="eggs" className="plan-art__img" />
          </div>
        </div>

        <form
          className="panel plan-form"
          onSubmit={submit}
          noValidate
          ref={formRef}
          aria-labelledby="ep-title"
        >
          <h2 id="ep-title" className="panel__title">
            {t('eggPlanFormTitle')}
          </h2>
          {hasErrors && (
            <p className="alert alert--error" role="alert">
              <AlertCircle size={18} aria-hidden="true" /> {t('fixErrors')}
            </p>
          )}
          <div className="field-grid">
            <Field id="ep-product" label={t('eggChoose')} error={errors.product}>
              <select
                id="ep-product"
                name="product"
                value={form.product}
                onChange={update('product')}
                aria-invalid={Boolean(errors.product)}
                aria-describedby={describedBy('product')}
              >
                {eggs.map((p) => (
                  <option key={p.id} value={p.id}>
                    {pick(p.name)}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="ep-variant" label={t('eggPack')} error={errors.variant}>
              <select
                id="ep-variant"
                name="variant"
                value={form.variant}
                onChange={update('variant')}
                aria-invalid={Boolean(errors.variant)}
                aria-describedby={describedBy('variant')}
              >
                {product?.variants.map((v) => (
                  <option key={v.id} value={v.id}>
                    {pick(v.label)} ({formatPrice(v.price, lang)})
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <div className="field-grid">
            <Field id="ep-qty" label={t('qtyPerDelivery')} error={errors.qty}>
              <input
                id="ep-qty"
                name="qty"
                type="number"
                inputMode="numeric"
                min="1"
                max="20"
                value={form.qty}
                onChange={update('qty')}
                aria-invalid={Boolean(errors.qty)}
                aria-describedby={describedBy('qty')}
              />
            </Field>
            <Field id="ep-start" label={t('startDate')} error={errors.start}>
              <input
                id="ep-start"
                name="start"
                type="date"
                min={minDate}
                max={maxDate}
                value={form.start}
                onChange={update('start')}
                aria-invalid={Boolean(errors.start)}
                aria-describedby={describedBy('start')}
              />
            </Field>
          </div>
          <fieldset className="check-group">
            <legend>{t('frequency')}</legend>
            <div className="choice-row">
              {FREQUENCIES.map((f) => (
                <label key={f} className="choice">
                  <input
                    type="radio"
                    name="frequency"
                    value={f}
                    checked={form.frequency === f}
                    onChange={update('frequency')}
                  />
                  <span>{t(`freq_${f}`)}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="field-grid">
            <Field id="ep-day" label={t('deliveryDay')} error={errors.day}>
              <select
                id="ep-day"
                name="day"
                value={form.day}
                onChange={update('day')}
                aria-invalid={Boolean(errors.day)}
                aria-describedby={describedBy('day')}
              >
                <option value="">{t('chooseDay')}</option>
                {WEEKDAYS.map((d) => (
                  <option key={d} value={String(d)}>
                    {weekdayName(d, locale(lang))}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="ep-slot" label={t('slot')} error={errors.slot}>
              <select
                id="ep-slot"
                name="slot"
                value={form.slot}
                onChange={update('slot')}
                aria-invalid={Boolean(errors.slot)}
                aria-describedby={describedBy('slot')}
              >
                <option value="">{t('slot')}</option>
                {business.slots.map((s) => (
                  <option key={s.id} value={s.id}>
                    {pick(s.label)}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field id="ep-area" label={t('area')} error={errors.area}>
            <select
              id="ep-area"
              name="area"
              value={form.area}
              onChange={update('area')}
              aria-invalid={Boolean(errors.area)}
              aria-describedby={describedBy('area')}
            >
              <option value="">{t('chooseArea')}</option>
              {areas.map((a) => (
                <option key={a.id} value={a.id}>
                  {pick(a.name)} ({a.fee ? formatPrice(a.fee, lang) : t('free')})
                </option>
              ))}
            </select>
          </Field>
          <div className="field-grid">
            <Field id="ep-name" label={t('name')} error={errors.name}>
              <input
                id="ep-name"
                name="name"
                autoComplete="name"
                value={form.name}
                onChange={update('name')}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={describedBy('name')}
              />
            </Field>
            <Field id="ep-phone" label={t('phone')} error={errors.phone} hint={t('phoneHint')}>
              <input
                id="ep-phone"
                name="phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                value={form.phone}
                onChange={update('phone')}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={describedBy('phone', true)}
              />
            </Field>
          </div>
          <Field id="ep-address" label={t('addressField')} error={errors.address}>
            <textarea
              id="ep-address"
              name="address"
              rows={2}
              autoComplete="street-address"
              value={form.address}
              onChange={update('address')}
              aria-invalid={Boolean(errors.address)}
              aria-describedby={describedBy('address')}
            />
          </Field>
          <div className="field-grid">
            <Field id="ep-landmark" label={t('landmark')}>
              <input
                id="ep-landmark"
                name="landmark"
                value={form.landmark}
                onChange={update('landmark')}
              />
            </Field>
            <Field id="ep-notes" label={t('notes')}>
              <input id="ep-notes" name="notes" value={form.notes} onChange={update('notes')} />
            </Field>
          </div>
          <div className="plan-estimate" aria-live="polite">
            <span>{t('perDelivery')}</span>
            <strong>{formatPrice(estimate, lang)}</strong>
            <small>{t('perDeliveryNote')}</small>
          </div>
          {blocked && (
            <p className="alert alert--warn" role="status">
              {t('shortBy', {
                min: formatPrice(summary.minOrder, lang),
                amount: formatPrice(summary.shortBy, lang),
              })}
            </p>
          )}
          <button type="submit" className="btn btn--whatsapp btn--block btn--lg" disabled={blocked}>
            <MessageCircle size={20} aria-hidden="true" />
            {business.placeholder ? t('previewEggPlan') : t('sendEggPlan')}
          </button>
          <p className="privacy-note">
            <Lock size={14} aria-hidden="true" /> {t('privacyNote')}
          </p>
        </form>
      </div>
    </section>
  );
}
