import { useRef, useState } from 'react';
import { AlertCircle, Bird, Egg, Lock, MessageCircle, Phone, Sprout } from 'lucide-react';
import { useLang } from '../lib/i18n.js';
import { business, chicks } from '../lib/content.js';
import { formatDate } from '../lib/format.js';
import { eventDateRange } from '../lib/delivery.js';
import { buildRequestMessage, validateFarmerEnquiry } from '../lib/requests.js';
import { makeOrderId, whatsappUrl } from '../lib/whatsapp.js';
import { readJSON, writeJSON } from '../lib/storage.js';
import { navigate } from '../lib/router.js';
import { SectionHeading } from '../components/ui.jsx';
import Field from '../components/Field.jsx';
import { CUSTOMER_KEY, LAST_ORDER_KEY } from '../lib/keys.js';

const FIELD_ORDER = ['name', 'phone', 'item', 'qty', 'date', 'village'];

function initialForm() {
  const saved = readJSON(CUSTOMER_KEY, null);
  return {
    name: saved?.name || '',
    phone: saved?.phone || '',
    item: '',
    qty: '',
    date: '',
    village: '',
    notes: '',
  };
}

export default function FarmersView({ now: nowProp }) {
  const { t, pick, lang } = useLang();
  const [now] = useState(() => nowProp || new Date());
  const range = eventDateRange(now);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const formRef = useRef(null);
  const tel = `tel:${business.phone.replace(/\s/g, '')}`;

  const update = (key) => (e) => {
    const { value } = e.target;
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((errs) => ({ ...errs, [key]: undefined }));
  };

  const describedBy = (id, hint) =>
    errors[id] ? `fm-${id}-error` : hint ? `fm-${id}-hint` : undefined;

  const submit = (e) => {
    e.preventDefault();
    const found = validateFarmerEnquiry(form, {
      itemIds: chicks.map((c) => c.id),
      minDate: range.min,
      maxDate: range.max,
    });
    setErrors(found);
    const firstBad = FIELD_ORDER.find((k) => found[k]);
    if (firstBad) {
      formRef.current?.querySelector(`[name="${firstBad}"]`)?.focus();
      return;
    }
    const item = chicks.find((c) => c.id === form.item);
    const refId = makeOrderId(now, Math.random, 'JF-FM');
    const message = buildRequestMessage({
      lang,
      greetingKey: 'msgFarmerGreeting',
      refId,
      rows: [
        ['msgName', form.name],
        ['msgPhone', form.phone],
        ['msgItem', item.name[lang]],
        ['msgQty', String(Number(form.qty))],
        ['msgNeededBy', formatDate(form.date, lang)],
        ['msgVillage', form.village],
        ['msgNotes', form.notes],
      ],
    });
    const url = whatsappUrl(business.whatsapp, message);
    writeJSON(LAST_ORDER_KEY, { kind: 'farmer', id: refId, message, url, lang });
    if (!business.placeholder) window.open(url, '_blank', 'noopener');
    navigate('/order');
  };

  const hasErrors = Object.values(errors).some(Boolean);

  return (
    <section className="section section--top">
      <div className="container">
        <header className="page-head">
          <p className="kicker kicker--pill">
            <Sprout size={16} aria-hidden="true" /> {t('farmersKicker')}
          </p>
          <h1>{t('farmersTitle')}</h1>
          <p className="page-head__lead">{t('farmersLead')}</p>
        </header>

        <SectionHeading id="chicks-title" title={t('chickItemsTitle')} />
        <ul className="chick-grid" aria-labelledby="chicks-title">
          {chicks.map((c) => (
            <li key={c.id} className="chick-card">
              <span className="chick-card__icon">
                {c.id.includes('eggs') ? (
                  <Egg size={26} aria-hidden="true" />
                ) : (
                  <Bird size={26} aria-hidden="true" />
                )}
              </span>
              <h3>{pick(c.name)}</h3>
              <p>{pick(c.desc)}</p>
              <p className="chick-card__price">{t('priceOnEnquiry')}</p>
            </li>
          ))}
        </ul>

        <div className="enquiry" id="farmer-enquiry">
          <div className="enquiry__intro">
            <h2>{t('farmerFormTitle')}</h2>
            <ul className="icon-list icon-list--lg enquiry__contact">
              <li>
                <Phone size={20} aria-hidden="true" /> <a href={tel}>{business.phone}</a>
              </li>
            </ul>
          </div>
          <form
            className="panel"
            onSubmit={submit}
            noValidate
            ref={formRef}
            aria-labelledby="fm-form-title"
          >
            <h3 id="fm-form-title" className="sr-only">
              {t('farmerFormTitle')}
            </h3>
            {hasErrors && (
              <p className="alert alert--error" role="alert">
                <AlertCircle size={18} aria-hidden="true" /> {t('fixErrors')}
              </p>
            )}
            <div className="field-grid">
              <Field id="fm-name" label={t('name')} error={errors.name}>
                <input
                  id="fm-name"
                  name="name"
                  autoComplete="name"
                  value={form.name}
                  onChange={update('name')}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={describedBy('name')}
                />
              </Field>
              <Field id="fm-phone" label={t('phone')} error={errors.phone} hint={t('phoneHint')}>
                <input
                  id="fm-phone"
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
            <div className="field-grid">
              <Field id="fm-item" label={t('chickItem')} error={errors.item}>
                <select
                  id="fm-item"
                  name="item"
                  value={form.item}
                  onChange={update('item')}
                  aria-invalid={Boolean(errors.item)}
                  aria-describedby={describedBy('item')}
                >
                  <option value="">{t('chooseChickItem')}</option>
                  {chicks.map((c) => (
                    <option key={c.id} value={c.id}>
                      {pick(c.name)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field id="fm-qty" label={t('chickQty')} error={errors.qty}>
                <input
                  id="fm-qty"
                  name="qty"
                  type="number"
                  inputMode="numeric"
                  min="1"
                  max="10000"
                  value={form.qty}
                  onChange={update('qty')}
                  aria-invalid={Boolean(errors.qty)}
                  aria-describedby={describedBy('qty')}
                />
              </Field>
            </div>
            <div className="field-grid">
              <Field id="fm-date" label={t('neededBy')} error={errors.date}>
                <input
                  id="fm-date"
                  name="date"
                  type="date"
                  min={range.min}
                  max={range.max}
                  value={form.date}
                  onChange={update('date')}
                  aria-invalid={Boolean(errors.date)}
                  aria-describedby={describedBy('date')}
                />
              </Field>
              <Field id="fm-village" label={t('village')} error={errors.village}>
                <input
                  id="fm-village"
                  name="village"
                  value={form.village}
                  onChange={update('village')}
                  aria-invalid={Boolean(errors.village)}
                  aria-describedby={describedBy('village')}
                />
              </Field>
            </div>
            <Field id="fm-notes" label={t('notes')}>
              <textarea
                id="fm-notes"
                name="notes"
                rows={2}
                value={form.notes}
                onChange={update('notes')}
              />
            </Field>
            <button type="submit" className="btn btn--whatsapp btn--block btn--lg">
              <MessageCircle size={20} aria-hidden="true" />
              {business.placeholder ? t('previewFarmer') : t('sendFarmer')}
            </button>
            <p className="privacy-note">
              <Lock size={14} aria-hidden="true" /> {t('enquiryPrivacy')}
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
