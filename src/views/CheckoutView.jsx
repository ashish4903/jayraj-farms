import { useMemo, useRef, useState } from 'react';
import { AlertCircle, Lock, MessageCircle, Pencil, ShoppingBasket } from 'lucide-react';
import { useLang } from '../lib/i18n.js';
import { useStore } from '../lib/store.js';
import { areas, business, festivals } from '../lib/content.js';
import { formatDate, formatPrice } from '../lib/format.js';
import { bookableDates, slotsFor, toISODate } from '../lib/delivery.js';
import { summarize } from '../lib/pricing.js';
import { upcomingFestivals } from '../lib/calendar.js';
import { saveReorder } from '../lib/reorder.js';
import { validateCustomer } from '../lib/validate.js';
import { buildOrderMessage, makeOrderId, whatsappUrl } from '../lib/whatsapp.js';
import { readJSON, readSession, remove, writeJSON } from '../lib/storage.js';
import { navigate } from '../lib/router.js';
import { CartLines } from '../components/CartDrawer.jsx';

export const CUSTOMER_KEY = 'jf-customer';
export const LAST_ORDER_KEY = 'jf-last-order';
/** Festival chosen with "Pre-book now" on Home, kept for the open tab. */
export const PREBOOK_KEY = 'jf-prebook';

const FIELD_ORDER = ['name', 'phone', 'address', 'area', 'date', 'slot', 'payment'];

function initialForm(dates, chosenDate) {
  const saved = readJSON(CUSTOMER_KEY, null);
  return {
    name: saved?.name || '',
    phone: saved?.phone || '',
    address: saved?.address || '',
    landmark: saved?.landmark || '',
    area: areas.some((a) => a.id === saved?.area) ? saved.area : '',
    date: chosenDate || dates[0],
    slot: '',
    payment: 'cash',
    notes: '',
    remember: true,
  };
}

export function Field({ id, label, error, hint, children }) {
  const { t } = useLang();
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      {hint && !error && (
        <p className="field__hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
      {error && (
        <p className="field__error" id={`${id}-error`}>
          <AlertCircle size={16} aria-hidden="true" /> {t(error)}
        </p>
      )}
    </div>
  );
}

export default function CheckoutView({ now: nowProp }) {
  const { t, pick, lang } = useLang();
  const { lines, dispatch, openCart } = useStore();
  const [now] = useState(() => nowProp || new Date());
  const dates = useMemo(
    () => bookableDates(now, business.slots, business.leadHours, business.bookingDays),
    [now],
  );
  const upcoming = useMemo(() => upcomingFestivals(festivals, now), [now]);
  // Festival dates beyond the normal booking window can be pre-booked.
  const prebook = useMemo(() => upcoming.filter((f) => !dates.includes(f.date)), [upcoming, dates]);
  const allDates = useMemo(() => [...dates, ...prebook.map((f) => f.date)], [dates, prebook]);
  const [form, setForm] = useState(() => {
    const chosen = upcoming.find((f) => f.id === readSession(PREBOOK_KEY));
    return initialForm(dates, chosen && allDates.includes(chosen.date) ? chosen.date : '');
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const formRef = useRef(null);

  const area = areas.find((a) => a.id === form.area);
  const slots = slotsFor(form.date, now, business.slots, business.leadHours);
  const summary = summarize(lines, area);
  const hasSoldOut = lines.some((l) => l.soldOut);
  const today = toISODate(now);

  if (lines.length === 0) {
    return (
      <section className="section section--top">
        <div className="container narrow center">
          <ShoppingBasket size={56} className="muted-icon" aria-hidden="true" />
          <h1>{t('checkoutTitle')}</h1>
          <p>{t('emptyCheckout')}</p>
          <a className="btn btn--primary" href="#/shop">
            {t('goShop')}
          </a>
        </div>
      </section>
    );
  }

  const update = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => {
      const next = { ...f, [key]: value };
      if (
        key === 'date' &&
        !slotsFor(value, now, business.slots, business.leadHours).some((s) => s.id === f.slot)
      ) {
        next.slot = '';
      }
      return next;
    });
    if (errors[key]) setErrors((errs) => ({ ...errs, [key]: undefined }));
  };

  const describedBy = (id, hint) => (errors[id] ? `${id}-error` : hint ? `${id}-hint` : undefined);

  const submit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    const found = validateCustomer(form, {
      areaIds: areas.map((a) => a.id),
      dates: allDates,
      slotIds: slots.map((s) => s.id),
    });
    setErrors(found);
    const firstBad = FIELD_ORDER.find((k) => found[k]);
    if (firstBad) {
      const el = formRef.current?.querySelector(`[name="${firstBad}"]`);
      el?.focus();
      return;
    }
    if (summary.belowMin || hasSoldOut) return;

    const slot = slots.find((s) => s.id === form.slot);
    const festival = upcoming.find((f) => f.date === form.date);
    const orderId = makeOrderId(now);
    const message = buildOrderMessage({
      lang,
      orderId,
      lines,
      summary,
      customer: form,
      area,
      slot,
      festival,
    });
    const url = whatsappUrl(business.whatsapp, message);
    writeJSON(LAST_ORDER_KEY, { id: orderId, message, url, total: summary.total, lang });
    if (form.remember) {
      const { name, phone, address, landmark } = form;
      writeJSON(CUSTOMER_KEY, { name, phone, address, landmark, area: form.area });
    } else {
      remove(CUSTOMER_KEY);
    }
    saveReorder(lines);
    dispatch({ type: 'clear' });
    if (!business.placeholder) window.open(url, '_blank', 'noopener');
    navigate('/order');
  };

  const blocked = summary.belowMin && Boolean(area);
  const hasErrors = submitted && Object.values(errors).some(Boolean);

  return (
    <section className="section section--top">
      <div className="container">
        <header className="page-head">
          <h1>{t('checkoutTitle')}</h1>
        </header>
        <form className="checkout" onSubmit={submit} noValidate ref={formRef}>
          <div className="checkout__main">
            {hasErrors && (
              <p className="alert alert--error" role="alert">
                <AlertCircle size={18} aria-hidden="true" /> {t('fixErrors')}
              </p>
            )}
            <fieldset className="panel">
              <legend className="panel__title">{t('yourDetails')}</legend>
              <div className="field-grid">
                <Field id="name" label={t('name')} error={errors.name}>
                  <input
                    id="name"
                    name="name"
                    autoComplete="name"
                    value={form.name}
                    onChange={update('name')}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={describedBy('name')}
                  />
                </Field>
                <Field id="phone" label={t('phone')} error={errors.phone} hint={t('phoneHint')}>
                  <input
                    id="phone"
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
              <Field id="address" label={t('addressField')} error={errors.address}>
                <textarea
                  id="address"
                  name="address"
                  rows={3}
                  autoComplete="street-address"
                  value={form.address}
                  onChange={update('address')}
                  aria-invalid={Boolean(errors.address)}
                  aria-describedby={describedBy('address')}
                />
              </Field>
              <Field id="landmark" label={t('landmark')}>
                <input
                  id="landmark"
                  name="landmark"
                  value={form.landmark}
                  onChange={update('landmark')}
                />
              </Field>
            </fieldset>

            <fieldset className="panel">
              <legend className="panel__title">{t('deliveryTitle')}</legend>
              <Field id="area" label={t('area')} error={errors.area}>
                <select
                  id="area"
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
                <Field id="date" label={t('date')} error={errors.date}>
                  <select
                    id="date"
                    name="date"
                    value={form.date}
                    onChange={update('date')}
                    aria-describedby={describedBy('date')}
                  >
                    {dates.map((d) => (
                      <option key={d} value={d}>
                        {d === today ? `${t('today')}, ` : ''}
                        {formatDate(d, lang)}
                      </option>
                    ))}
                    {prebook.map((f) => (
                      <option key={f.id} value={f.date}>
                        {formatDate(f.date, lang)} · {t('prebookOption', { name: pick(f.name) })}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field id="slot" label={t('slot')} error={errors.slot}>
                  <select
                    id="slot"
                    name="slot"
                    value={form.slot}
                    onChange={update('slot')}
                    aria-invalid={Boolean(errors.slot)}
                    aria-describedby={describedBy('slot')}
                  >
                    <option value="">{t('slot')}</option>
                    {slots.map((s) => (
                      <option key={s.id} value={s.id}>
                        {pick(s.label)}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
            </fieldset>

            <fieldset className="panel">
              <legend className="panel__title">{t('paymentTitle')}</legend>
              <div className="choice-row">
                {['cash', 'upi'].map((p) => (
                  <label key={p} className="choice">
                    <input
                      type="radio"
                      name="payment"
                      value={p}
                      checked={form.payment === p}
                      onChange={update('payment')}
                    />
                    <span>{t(p)}</span>
                  </label>
                ))}
              </div>
              <Field id="notes" label={t('notes')} hint={t('notesHint')}>
                <textarea
                  id="notes"
                  name="notes"
                  rows={2}
                  value={form.notes}
                  onChange={update('notes')}
                  aria-describedby="notes-hint"
                />
              </Field>
              <label className="check">
                <input
                  type="checkbox"
                  name="remember"
                  checked={form.remember}
                  onChange={update('remember')}
                />
                <span>{t('remember')}</span>
              </label>
            </fieldset>
          </div>

          <aside className="checkout__side" aria-labelledby="summary-title">
            <div className="panel panel--summary">
              <div className="panel__row">
                <h2 id="summary-title" className="panel__title">
                  {t('summary')}
                </h2>
                <button type="button" className="link-btn" onClick={openCart}>
                  <Pencil size={14} aria-hidden="true" /> {t('editBasket')}
                </button>
              </div>
              <CartLines compact />
              <dl className="totals">
                <div>
                  <dt>{t('subtotal')}</dt>
                  <dd>{formatPrice(summary.subtotal, lang)}</dd>
                </div>
                <div>
                  <dt>{t('fee')}</dt>
                  <dd>{area ? (area.fee ? formatPrice(area.fee, lang) : t('free')) : '—'}</dd>
                </div>
                <div className="totals__grand">
                  <dt>{t('total')}</dt>
                  <dd>{formatPrice(summary.total, lang)}</dd>
                </div>
              </dl>
              {blocked && (
                <p className="alert alert--warn" role="status">
                  {t('shortBy', {
                    min: formatPrice(summary.minOrder, lang),
                    amount: formatPrice(summary.shortBy, lang),
                  })}
                </p>
              )}
              {hasSoldOut && (
                <p className="alert alert--warn" role="status">
                  {t('soldOutInBasket')}
                </p>
              )}
              <button
                type="submit"
                className="btn btn--whatsapp btn--block btn--lg"
                disabled={blocked || hasSoldOut}
              >
                <MessageCircle size={20} aria-hidden="true" />
                {business.placeholder ? t('previewOrder') : t('sendOrder')}
              </button>
              <p className="privacy-note">
                <Lock size={14} aria-hidden="true" /> {t('privacyNote')}
              </p>
            </div>
          </aside>
        </form>
      </div>
    </section>
  );
}
