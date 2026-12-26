import { useRef, useState } from 'react';
import {
  AlertCircle,
  Bird,
  ChefHat,
  ClipboardList,
  CookingPot as PotIcon,
  Lock,
  MessageCircle,
  Phone,
  Scissors,
  Truck,
} from 'lucide-react';
import { useLang } from '../lib/i18n.js';
import { business, services } from '../lib/content.js';
import { eventDateRange } from '../lib/delivery.js';
import { BIRD_CHOICES, EVENT_TYPES, validateEnquiry } from '../lib/validate.js';
import { buildEnquiryMessage, makeOrderId, whatsappUrl } from '../lib/whatsapp.js';
import { writeJSON } from '../lib/storage.js';
import { navigate } from '../lib/router.js';
import { CookingPot } from '../components/Art.jsx';
import { SectionHeading } from '../components/ui.jsx';
import Field from '../components/Field.jsx';
import { LAST_ORDER_KEY } from '../lib/keys.js';

const SERVICE_ICONS = { bird: Bird, knife: Scissors, pot: PotIcon };
const FIELD_ORDER = ['name', 'phone', 'eventType', 'date', 'guests', 'services', 'bird', 'venue'];

const STEPS = [
  [ClipboardList, 'evHow1'],
  [MessageCircle, 'evHow2'],
  [ChefHat, 'evHow3'],
];

const EMPTY = {
  name: '',
  phone: '',
  eventType: '',
  date: '',
  time: '',
  guests: '',
  services: [],
  bird: 'gavran',
  venue: '',
  notes: '',
};

export default function EventsView({ now: nowProp }) {
  const { t, pick, lang } = useLang();
  const [now] = useState(() => nowProp || new Date());
  const range = eventDateRange(now);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const formRef = useRef(null);
  const tel = `tel:${business.phone.replace(/\s/g, '')}`;

  const clearError = (key) => {
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const update = (key) => (e) => {
    const { value } = e.target;
    setForm((f) => ({ ...f, [key]: value }));
    clearError(key);
  };

  const toggleService = (id) => (e) => {
    const { checked } = e.target;
    setForm((f) => ({
      ...f,
      services: checked ? [...f.services, id] : f.services.filter((s) => s !== id),
    }));
    clearError('services');
  };

  const submit = (e) => {
    e.preventDefault();
    const found = validateEnquiry(form, {
      serviceIds: services.map((s) => s.id),
      minDate: range.min,
      maxDate: range.max,
    });
    setErrors(found);
    const firstBad = FIELD_ORDER.find((k) => found[k]);
    if (firstBad) {
      formRef.current?.querySelector(`[name="${firstBad}"]`)?.focus();
      return;
    }
    const refId = makeOrderId(now, Math.random, 'JF-EV');
    const message = buildEnquiryMessage({
      lang,
      refId,
      enquiry: form,
      services,
      labels: { eventType: t(`ev_${form.eventType}`), bird: t(`bird_${form.bird}`) },
    });
    const url = whatsappUrl(business.whatsapp, message);
    writeJSON(LAST_ORDER_KEY, { kind: 'enquiry', id: refId, message, url, lang });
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
              <ChefHat size={16} aria-hidden="true" /> {t('eventsKicker')}
            </p>
            <h1>{t('eventsTitle')}</h1>
            <p className="page-head__lead">{t('eventsLead')}</p>
            <div className="hero__cta">
              <a
                href="#enquiry"
                className="btn btn--primary btn--lg"
                onClick={(ev) => {
                  ev.preventDefault();
                  document.getElementById('enquiry')?.scrollIntoView({ behavior: 'smooth' });
                  formRef.current?.querySelector('[name="name"]')?.focus({ preventScroll: true });
                }}
              >
                {t('eventsCta')}
              </a>
              <a href={tel} className="btn btn--ghost btn--lg">
                <Phone size={20} aria-hidden="true" /> {t('callUs')}
              </a>
            </div>
          </div>
          <CookingPot className="events-hero__art" />
        </div>

        <SectionHeading id="services-title" title={t('servicesTitle')} />
        <ul className="service-grid" aria-labelledby="services-title">
          {services.map((s) => {
            const Icon = SERVICE_ICONS[s.icon] || Truck;
            return (
              <li key={s.id} className={`service service--${s.id}`}>
                <span className="service__icon">
                  <Icon size={28} aria-hidden="true" />
                </span>
                <h3>{pick(s.name)}</h3>
                <p>{pick(s.desc)}</p>
              </li>
            );
          })}
        </ul>

        <SectionHeading id="ev-how-title" title={t('eventsHowTitle')} align="center" />
        <ol className="steps" aria-labelledby="ev-how-title">
          {STEPS.map(([Icon, key], i) => (
            <li key={key} className="step">
              <span className="step__num" aria-hidden="true">
                {i + 1}
              </span>
              <span className="step__icon">
                <Icon size={30} aria-hidden="true" />
              </span>
              <h3>{t(`${key}Title`)}</h3>
              <p>{t(`${key}Text`)}</p>
            </li>
          ))}
        </ol>

        <div className="enquiry" id="enquiry">
          <div className="enquiry__intro">
            <h2>{t('enquiryTitle')}</h2>
            <p>{t('enquiryIntro')}</p>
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
            aria-labelledby="enquiry-form-title"
          >
            <h3 id="enquiry-form-title" className="sr-only">
              {t('enquiryTitle')}
            </h3>
            {hasErrors && (
              <p className="alert alert--error" role="alert">
                <AlertCircle size={18} aria-hidden="true" /> {t('fixErrors')}
              </p>
            )}
            <div className="field-grid">
              <Field id="ev-name" label={t('name')} error={errors.name}>
                <input
                  id="ev-name"
                  name="name"
                  autoComplete="name"
                  value={form.name}
                  onChange={update('name')}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'ev-name-error' : undefined}
                />
              </Field>
              <Field id="ev-phone" label={t('phone')} error={errors.phone} hint={t('phoneHint')}>
                <input
                  id="ev-phone"
                  name="phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  value={form.phone}
                  onChange={update('phone')}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? 'ev-phone-error' : 'ev-phone-hint'}
                />
              </Field>
            </div>
            <div className="field-grid">
              <Field id="ev-type" label={t('eventType')} error={errors.eventType}>
                <select
                  id="ev-type"
                  name="eventType"
                  value={form.eventType}
                  onChange={update('eventType')}
                  aria-invalid={Boolean(errors.eventType)}
                  aria-describedby={errors.eventType ? 'ev-type-error' : undefined}
                >
                  <option value="">{t('chooseEventType')}</option>
                  {EVENT_TYPES.map((id) => (
                    <option key={id} value={id}>
                      {t(`ev_${id}`)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field id="ev-guests" label={t('guests')} error={errors.guests}>
                <input
                  id="ev-guests"
                  name="guests"
                  type="number"
                  inputMode="numeric"
                  min="1"
                  max="5000"
                  value={form.guests}
                  onChange={update('guests')}
                  aria-invalid={Boolean(errors.guests)}
                  aria-describedby={errors.guests ? 'ev-guests-error' : undefined}
                />
              </Field>
            </div>
            <div className="field-grid">
              <Field id="ev-date" label={t('eventDate')} error={errors.date}>
                <input
                  id="ev-date"
                  name="date"
                  type="date"
                  min={range.min}
                  max={range.max}
                  value={form.date}
                  onChange={update('date')}
                  aria-invalid={Boolean(errors.date)}
                  aria-describedby={errors.date ? 'ev-date-error' : undefined}
                />
              </Field>
              <Field id="ev-time" label={t('eventTime')}>
                <input
                  id="ev-time"
                  name="time"
                  type="time"
                  value={form.time}
                  onChange={update('time')}
                />
              </Field>
            </div>
            <fieldset
              className={`check-group${errors.services ? ' has-error' : ''}`}
              aria-describedby={errors.services ? 'ev-services-error' : undefined}
            >
              <legend>{t('servicesWanted')}</legend>
              <div className="check-list">
                {services.map((s) => (
                  <label key={s.id} className="check-card">
                    <input
                      type="checkbox"
                      name="services"
                      value={s.id}
                      checked={form.services.includes(s.id)}
                      onChange={toggleService(s.id)}
                    />
                    <span>{pick(s.name)}</span>
                  </label>
                ))}
              </div>
              {errors.services && (
                <p className="field__error" id="ev-services-error">
                  <AlertCircle size={16} aria-hidden="true" /> {t(errors.services)}
                </p>
              )}
            </fieldset>
            <fieldset className="check-group">
              <legend>{t('birdPref')}</legend>
              <div className="choice-row">
                {BIRD_CHOICES.map((b) => (
                  <label key={b} className="choice">
                    <input
                      type="radio"
                      name="bird"
                      value={b}
                      checked={form.bird === b}
                      onChange={update('bird')}
                    />
                    <span>{t(`bird_${b}`)}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <Field id="ev-venue" label={t('venue')} error={errors.venue} hint={t('venueHint')}>
              <textarea
                id="ev-venue"
                name="venue"
                rows={2}
                value={form.venue}
                onChange={update('venue')}
                aria-invalid={Boolean(errors.venue)}
                aria-describedby={errors.venue ? 'ev-venue-error' : 'ev-venue-hint'}
              />
            </Field>
            <Field id="ev-notes" label={t('enquiryNotes')} hint={t('enquiryNotesHint')}>
              <textarea
                id="ev-notes"
                name="notes"
                rows={2}
                value={form.notes}
                onChange={update('notes')}
                aria-describedby="ev-notes-hint"
              />
            </Field>
            <button type="submit" className="btn btn--whatsapp btn--block btn--lg">
              <MessageCircle size={20} aria-hidden="true" />
              {business.placeholder ? t('previewEnquiry') : t('sendEnquiry')}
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
