import {
  ArrowRight,
  Bike,
  Bird,
  ChefHat,
  CalendarHeart,
  ChevronRight,
  Clock,
  Egg,
  HandCoins,
  Leaf,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  ShoppingBasket,
  Sprout,
  Sun,
  Tractor,
  Truck,
} from 'lucide-react';
import { useLang } from '../lib/i18n.js';
import { areas, business, categories, faq, festivals, gallery } from '../lib/content.js';
import { formatDate, formatPrice } from '../lib/format.js';
import { upcomingFestivals } from '../lib/calendar.js';
import OrderAgain from '../components/OrderAgain.jsx';
import PhotoGrid from '../components/PhotoGrid.jsx';
import ReviewLinks from '../components/ReviewLinks.jsx';
import VillageChecker from '../components/VillageChecker.jsx';
import { writeSession } from '../lib/storage.js';
import { PREBOOK_KEY } from '../lib/keys.js';
import { CookingPot, FarmScene, ProductArt } from '../components/Art.jsx';
import { SectionHeading } from '../components/ui.jsx';

const WHY = [
  [Sun, 'why1'],
  [Sprout, 'why2'],
  [ShieldCheck, 'why3'],
  [Truck, 'why4'],
];

const HOW = [
  [ShoppingBasket, 'how1'],
  [MessageCircle, 'how2'],
  [Bike, 'how3'],
];

export function directionsUrl() {
  return `https://www.openstreetmap.org/search?query=${encodeURIComponent(business.mapsQuery)}`;
}

export default function HomeView({ now }) {
  const { t, pick, lang } = useLang();
  const festival = upcomingFestivals(festivals, now || new Date())[0];
  const tel = `tel:${business.phone.replace(/\s/g, '')}`;
  return (
    <>
      <section className="hero">
        <div className="container hero__grid">
          <div className="hero__copy">
            <p className="kicker kicker--pill">
              <Leaf size={16} aria-hidden="true" /> {t('heroKicker')}
            </p>
            <h1 className="hero__title">{pick(business.tagline)}</h1>
            <p className="hero__text">{t('heroText')}</p>
            <div className="hero__cta">
              <a href="#/shop" className="btn btn--primary btn--lg">
                {t('orderNow')} <ArrowRight size={20} aria-hidden="true" />
              </a>
              <a href={tel} className="btn btn--ghost btn--lg">
                <Phone size={20} aria-hidden="true" /> {t('callUs')}
              </a>
            </div>
            <ul className="hero__points">
              <li>
                <HandCoins size={18} aria-hidden="true" /> {t('heroPoint1')}
              </li>
              <li>
                <Sun size={18} aria-hidden="true" /> {t('heroPoint2')}
              </li>
              <li>
                <Truck size={18} aria-hidden="true" /> {t('heroPoint3')}
              </li>
            </ul>
          </div>
          <div className="hero__art">
            <FarmScene className="hero__scene" />
          </div>
        </div>
      </section>

      {festival && (
        <section className="prebook" aria-labelledby="prebook-title">
          <div className="container prebook__inner">
            <span className="prebook__icon">
              <CalendarHeart size={28} aria-hidden="true" />
            </span>
            <div className="prebook__body">
              <p className="kicker">{t('prebookKicker')}</p>
              <h2 id="prebook-title">{t('prebookTitle', { name: pick(festival.name) })}</h2>
              <p>
                {pick(festival.note)}{' '}
                {festival.bookBy && (
                  <strong>{t('prebookBy', { date: formatDate(festival.bookBy, lang) })}</strong>
                )}
              </p>
            </div>
            <a
              href="#/shop"
              className="btn btn--primary btn--lg"
              onClick={() => writeSession(PREBOOK_KEY, festival.id)}
            >
              {t('prebookCta')} <ArrowRight size={20} aria-hidden="true" />
            </a>
          </div>
        </section>
      )}

      <section className="section" aria-labelledby="offer-title">
        <div className="container">
          <OrderAgain />
          <SectionHeading id="offer-title" title={t('whatWeOffer')} text={t('whatWeOfferText')} />
          <ul className="category-grid">
            {categories.map((c) => (
              <li key={c.id}>
                <a className={`category-card cat--${c.id}`} href={`#/shop?cat=${c.id}`}>
                  <ProductArt name={c.art} className="category-card__art" />
                  <span className="category-card__body">
                    <span className="category-card__name">{pick(c.name)}</span>
                    <span className="category-card__blurb">{pick(c.blurb)}</span>
                    <span className="category-card__go">
                      {t('shopCategory')} <ChevronRight size={16} aria-hidden="true" />
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section--tint" aria-labelledby="why-title">
        <div className="container">
          <SectionHeading id="why-title" title={t('whyUs')} align="center" />
          <ul className="feature-grid">
            {WHY.map(([Icon, key]) => (
              <li key={key} className="feature">
                <span className="feature__icon">
                  <Icon size={26} aria-hidden="true" />
                </span>
                <h3>{t(`${key}Title`)}</h3>
                <p>{t(`${key}Text`)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="how-title">
        <div className="container">
          <SectionHeading id="how-title" title={t('howTitle')} align="center" />
          <ol className="steps">
            {HOW.map(([Icon, key], i) => (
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
          <div className="center">
            <a href="#/shop" className="btn btn--primary btn--lg">
              {t('orderNow')} <ArrowRight size={20} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <section className="section events-band" aria-labelledby="events-band-title">
        <div className="container events-band__grid">
          <div>
            <p className="kicker">{t('eventsKicker')}</p>
            <h2 id="events-band-title">{t('homeEventsTitle')}</h2>
            <p className="events-band__text">{t('homeEventsText')}</p>
            <ul className="events-band__points">
              <li>
                <Bird size={18} aria-hidden="true" /> {t('homeEventsPoint1')}
              </li>
              <li>
                <Truck size={18} aria-hidden="true" /> {t('homeEventsPoint2')}
              </li>
              <li>
                <ChefHat size={18} aria-hidden="true" /> {t('homeEventsPoint3')}
              </li>
            </ul>
            <a href="#/events" className="btn btn--primary btn--lg">
              {t('eventsCta')} <ArrowRight size={20} aria-hidden="true" />
            </a>
          </div>
          <CookingPot className="events-band__art" />
        </div>
      </section>

      <section className="section" aria-labelledby="more-title">
        <div className="container">
          <SectionHeading id="more-title" title={t('moreTitle')} align="center" />
          <ul className="more-grid">
            <li className="more-card more-card--eggs">
              <span className="more-card__icon">
                <Egg size={28} aria-hidden="true" />
              </span>
              <h3>{t('navEggPlan')}</h3>
              <p>{t('eggPlanCardText')}</p>
              <a href="#/egg-plan" className="btn btn--primary">
                {t('eggPlanCta')} <ArrowRight size={18} aria-hidden="true" />
              </a>
            </li>
            <li className="more-card more-card--farmers">
              <span className="more-card__icon">
                <Tractor size={28} aria-hidden="true" />
              </span>
              <h3>{t('navFarmers')}</h3>
              <p>{t('farmersCardText')}</p>
              <a href="#/farmers" className="btn btn--ghost">
                {t('farmersCta')} <ArrowRight size={18} aria-hidden="true" />
              </a>
            </li>
          </ul>
        </div>
      </section>

      <section className="section section--green" aria-labelledby="areas-title">
        <div className="container split">
          <div>
            <SectionHeading id="areas-title" title={t('areasTitle')} text={t('areasText')} />
            <ul className="area-list">
              {areas.map((a) => (
                <li key={a.id} className="area">
                  <MapPin size={20} aria-hidden="true" />
                  <span className="area__name">{pick(a.name)}</span>
                  <span className="area__meta">
                    {a.fee ? formatPrice(a.fee, lang) : t('free')} ·{' '}
                    {t('minOrder', { amount: formatPrice(a.minOrder, lang) })}
                  </span>
                </li>
              ))}
            </ul>
            <VillageChecker id="home-village" />
          </div>
          <div>
            <SectionHeading id="faq-title" title={t('faqTitle')} />
            <div className="faq faq--compact">
              {faq.slice(0, 3).map((f) => (
                <details key={f.id}>
                  <summary>{pick(f.q)}</summary>
                  <p>{pick(f.a)}</p>
                </details>
              ))}
            </div>
            <a href="#/help" className="link-arrow">
              {t('allQuestions')} <ChevronRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {gallery.length > 0 && (
        <section className="section" aria-labelledby="home-gallery-title">
          <div className="container">
            <SectionHeading id="home-gallery-title" title={t('galleryTitle')} align="center" />
            <PhotoGrid limit={3} />
            <div className="center">
              <a href="#/gallery" className="link-arrow">
                {t('seeAllPhotos')} <ChevronRight size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      )}

      <section className="section" aria-labelledby="visit-title">
        <div className="container">
          <div className="visit-card">
            <div>
              <h2 id="visit-title">{t('visitTitle')}</h2>
              <ul className="icon-list icon-list--lg">
                <li>
                  <MapPin size={20} aria-hidden="true" /> <span>{pick(business.address)}</span>
                </li>
                <li>
                  <Clock size={20} aria-hidden="true" /> <span>{pick(business.hours)}</span>
                </li>
                <li>
                  <Phone size={20} aria-hidden="true" /> <a href={tel}>{business.phone}</a>
                </li>
              </ul>
            </div>
            <div className="visit-card__actions">
              <a href={tel} className="btn btn--primary">
                <Phone size={18} aria-hidden="true" /> {t('callUs')}
              </a>
              <a
                href={directionsUrl()}
                className="btn btn--ghost"
                target="_blank"
                rel="noopener noreferrer"
              >
                <MapPin size={18} aria-hidden="true" /> {t('directions')}
              </a>
            </div>
          </div>
          <ReviewLinks />
        </div>
      </section>
    </>
  );
}
