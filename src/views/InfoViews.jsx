import {
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sprout,
  Truck,
  UserRound,
} from 'lucide-react';
import { useLang } from '../lib/i18n.js';
import { business, faq } from '../lib/content.js';
import { whatsappUrl } from '../lib/whatsapp.js';
import { FarmScene, ProductArt } from '../components/Art.jsx';
import { directionsUrl } from './HomeView.jsx';
import SocialLinks from '../components/Social.jsx';
import ReviewLinks from '../components/ReviewLinks.jsx';
import PhotoGrid from '../components/PhotoGrid.jsx';

function PageHead({ title, lead }) {
  return (
    <header className="page-head">
      <h1>{title}</h1>
      {lead && <p className="page-head__lead">{lead}</p>}
    </header>
  );
}

export function AboutView() {
  const { t, pick } = useLang();
  const blocks = [
    [Sprout, 'aboutRaise', 'hen'],
    [ShieldCheck, 'aboutClean', 'cleaned'],
    [Truck, 'aboutDeliver', 'eggs'],
  ];
  return (
    <section className="section section--top">
      <div className="container">
        <div className="about-hero">
          <div>
            <PageHead title={t('aboutTitle')} lead={t('aboutLead')} />
            <p className="owner-line">
              <UserRound size={20} aria-hidden="true" />{' '}
              {t('ownerLine', { name: pick(business.owner) })}
            </p>
          </div>
          <FarmScene className="about-hero__art" />
        </div>
        <div className="story-grid">
          {blocks.map(([Icon, key, art]) => (
            <article key={key} className="story">
              <ProductArt name={art} className="story__art" />
              <div className="story__body">
                <h2>
                  <Icon size={22} aria-hidden="true" /> {t(key)}
                </h2>
                <p>{t(`${key}Text`)}</p>
              </div>
            </article>
          ))}
        </div>
        <section className="about-more" aria-labelledby="about-more-title">
          <h2 id="about-more-title">{t('aboutMoreTitle')}</h2>
          <PhotoGrid limit={3} />
          <p className="about-more__links">
            <a className="btn btn--ghost" href="#/gallery">
              {t('seeAllPhotos')}
            </a>
            <a className="btn btn--ghost" href="#/breeds">
              {t('navBreeds')}
            </a>
          </p>
        </section>
      </div>
    </section>
  );
}

export function HelpView() {
  const { t, pick } = useLang();
  return (
    <section className="section section--top">
      <div className="container narrow">
        <PageHead title={t('helpTitle')} />
        <h2 className="sub-title">{t('faqTitle')}</h2>
        <div className="faq">
          {faq.map((f) => (
            <details key={f.id}>
              <summary>{pick(f.q)}</summary>
              <p>{pick(f.a)}</p>
            </details>
          ))}
        </div>
        <h2 className="sub-title">{t('policiesTitle')}</h2>
        <ul className="policy-list">
          <li>{t('policyDelivery', { hours: business.leadHours })}</li>
          <li>{t('policyFresh')}</li>
          <li>{t('policyPayment')}</li>
          {business.fssai && <li>{t('fssai', { number: business.fssai })}</li>}
        </ul>
        <h2 className="sub-title">{t('privacyTitle')}</h2>
        <ul className="policy-list">
          <li>{t('privacyData')}</li>
          <li>{t('privacyStats')}</li>
        </ul>
      </div>
    </section>
  );
}

export function ContactView() {
  const { t, pick } = useLang();
  const tel = `tel:${business.phone.replace(/\s/g, '')}`;
  return (
    <section className="section section--top">
      <div className="container narrow">
        <PageHead title={t('contactTitle')} lead={t('contactText')} />
        <div className="contact-grid">
          <div className="contact-card">
            <UserRound size={28} aria-hidden="true" />
            <span className="contact-card__label">{t('ownerLabel')}</span>
            <span className="contact-card__value">{pick(business.owner)}</span>
          </div>
          <a className="contact-card" href={tel}>
            <Phone size={28} aria-hidden="true" />
            <span className="contact-card__label">{t('phoneLabel')}</span>
            <span className="contact-card__value">{business.phone}</span>
          </a>
          {business.placeholder ? (
            <div className="contact-card is-disabled">
              <MessageCircle size={28} aria-hidden="true" />
              <span className="contact-card__label">WhatsApp</span>
              <span className="contact-card__value">{business.phone}</span>
            </div>
          ) : (
            <a
              className="contact-card"
              href={whatsappUrl(business.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={28} aria-hidden="true" />
              <span className="contact-card__label">WhatsApp</span>
              <span className="contact-card__value">{t('chatWhatsApp')}</span>
            </a>
          )}
          <a
            className="contact-card"
            href={directionsUrl()}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MapPin size={28} aria-hidden="true" />
            <span className="contact-card__label">{t('address')}</span>
            <span className="contact-card__value">{pick(business.address)}</span>
          </a>
          <div className="contact-card">
            <Clock size={28} aria-hidden="true" />
            <span className="contact-card__label">{t('hours')}</span>
            <span className="contact-card__value">{pick(business.hours)}</span>
          </div>
        </div>
        <h2 className="sub-title">{t('followUs')}</h2>
        <SocialLinks />
        <ReviewLinks />
      </div>
    </section>
  );
}

const CREDITS = [
  ['React', 'https://react.dev', 'MIT'],
  ['Vite', 'https://vite.dev', 'MIT'],
  ['Lucide icons', 'https://lucide.dev', 'ISC'],
  ['Baloo 2 font', 'https://fonts.google.com/specimen/Baloo+2', 'SIL OFL 1.1'],
  ['Mukta font', 'https://fonts.google.com/specimen/Mukta', 'SIL OFL 1.1'],
];

export function CreditsView() {
  const { t } = useLang();
  return (
    <section className="section section--top">
      <div className="container narrow">
        <PageHead title={t('creditsTitle')} lead={t('creditsText')} />
        <ul className="credit-list">
          {CREDITS.map(([name, url, license]) => (
            <li key={name}>
              <a href={url} target="_blank" rel="noopener noreferrer">
                {name}
              </a>
              <span>{license}</span>
            </li>
          ))}
        </ul>
        <p>{t('creditsArt')}</p>
      </div>
    </section>
  );
}

export function NotFoundView() {
  const { t } = useLang();
  return (
    <section className="section section--top">
      <div className="container narrow center">
        <ProductArt name="rooster" className="notfound__art" />
        <h1>{t('notFoundTitle')}</h1>
        <p>{t('notFoundText')}</p>
        <a className="btn btn--primary" href="#/">
          {t('backHome')}
        </a>
      </div>
    </section>
  );
}
