import { Clock, MapPin, Phone } from 'lucide-react';
import { useLang } from '../lib/i18n.js';
import { business } from '../lib/content.js';
import { Logo } from './Header.jsx';
import SocialLinks from './Social.jsx';

export default function Footer() {
  const { t, pick } = useLang();
  return (
    <footer className="site-footer">
      <div className="container site-footer__grid">
        <div>
          <Logo />
          <p className="site-footer__tag">{t('footerTag')}</p>
        </div>
        <div>
          <h2 className="site-footer__title">{t('navContact')}</h2>
          <ul className="icon-list">
            <li>
              <Phone size={18} aria-hidden="true" />
              <a href={`tel:${business.phone.replace(/\s/g, '')}`}>{business.phone}</a>
            </li>
            <li>
              <MapPin size={18} aria-hidden="true" />
              <span>{pick(business.address)}</span>
            </li>
            <li>
              <Clock size={18} aria-hidden="true" />
              <span>{pick(business.hours)}</span>
            </li>
          </ul>
          <h2 className="site-footer__title site-footer__title--follow">{t('followUs')}</h2>
          <SocialLinks variant="dark" />
        </div>
        <div>
          <h2 className="site-footer__title">{t('quickLinks')}</h2>
          <ul className="link-list">
            <li>
              <a href="#/shop">{t('navShop')}</a>
            </li>
            <li>
              <a href="#/egg-plan">{t('navEggPlan')}</a>
            </li>
            <li>
              <a href="#/events">{t('navEvents')}</a>
            </li>
            <li>
              <a href="#/farmers">{t('navFarmers')}</a>
            </li>
            <li>
              <a href="#/recipes">{t('navRecipes')}</a>
            </li>
            <li>
              <a href="#/breeds">{t('navBreeds')}</a>
            </li>
            <li>
              <a href="#/gallery">{t('navGallery')}</a>
            </li>
            <li>
              <a href="#/about">{t('navAbout')}</a>
            </li>
            <li>
              <a href="#/help">{t('navHelp')}</a>
            </li>
            <li>
              <a href="#/credits">{t('creditsTitle')}</a>
            </li>
          </ul>
        </div>
      </div>
      <div className="container site-footer__base">
        <span>{t('rights', { year: new Date().getFullYear() })}</span>
        {business.fssai && <span>{t('fssai', { number: business.fssai })}</span>}
      </div>
    </footer>
  );
}
