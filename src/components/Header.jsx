import { useEffect, useState } from 'react';
import { Languages, Menu, ShoppingBasket, X } from 'lucide-react';
import { LANGUAGES, useLang } from '../lib/i18n.js';
import { useStore } from '../lib/store.js';
import { business } from '../lib/content.js';
import { LogoMark } from './Art.jsx';

const NAV = [
  ['/', 'navHome'],
  ['/shop', 'navShop'],
  ['/egg-plan', 'navEggPlan'],
  ['/events', 'navEvents'],
  ['/recipes', 'navRecipes'],
  ['/about', 'navAbout'],
  ['/contact', 'navContact'],
];

export function Logo() {
  const { pick } = useLang();
  return (
    <a href="#/" className="logo">
      <LogoMark size={42} />
      <span className="logo__text">{pick(business.name)}</span>
    </a>
  );
}

export function isActive(current, path) {
  if (path === '/') return current === '/';
  return current === path || current.startsWith(`${path}/`);
}

export default function Header({ path }) {
  const { t, lang, setLang } = useLang();
  const { count, openCart } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => setMenuOpen(false), [path]);

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Logo />
        <nav
          id="site-nav"
          className={`site-nav${menuOpen ? ' is-open' : ''}`}
          aria-label={t('menu')}
        >
          <ul>
            {NAV.map(([to, key]) => (
              <li key={to}>
                <a href={`#${to}`} aria-current={isActive(path, to) ? 'page' : undefined}>
                  {t(key)}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="site-header__actions">
          <label className="lang-select">
            <Languages size={18} aria-hidden="true" className="lang-select__icon" />
            <span className="sr-only">{t('language')}</span>
            <select value={lang} onChange={(e) => setLang(e.target.value)}>
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code} lang={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="cart-btn"
            onClick={openCart}
            aria-label={t('cartCount', { count })}
          >
            <ShoppingBasket size={22} aria-hidden="true" />
            <span className="cart-btn__label">{t('cart')}</span>
            {count > 0 && (
              <span className="cart-btn__count" aria-hidden="true">
                {count}
              </span>
            )}
          </button>
          <button
            type="button"
            className="menu-btn"
            aria-expanded={menuOpen}
            aria-controls="site-nav"
            aria-label={menuOpen ? t('closeMenu') : t('menu')}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  );
}
