import { useEffect, useRef } from 'react';
import { ShoppingBasket, Trash2, X } from 'lucide-react';
import { useLang } from '../lib/i18n.js';
import { useStore } from '../lib/store.js';
import { formatPrice } from '../lib/format.js';
import { navigate } from '../lib/router.js';
import { ProductArt } from './Art.jsx';
import { QtyStepper } from './ui.jsx';

export function CartLines({ compact = false }) {
  const { t, pick, lang } = useLang();
  const { lines, dispatch } = useStore();
  return (
    <ul className={`cart-lines${compact ? ' cart-lines--compact' : ''}`}>
      {lines.map((line) => {
        const name = pick(line.product.name);
        const ids = { productId: line.product.id, variantId: line.variant.id };
        return (
          <li key={line.key} className={`cart-line${line.soldOut ? ' is-soldout' : ''}`}>
            <ProductArt name={line.product.art} className="cart-line__art" />
            <div className="cart-line__info">
              <p className="cart-line__name">{name}</p>
              <p className="cart-line__variant">
                {pick(line.variant.label)} · {formatPrice(line.variant.price, lang)}
              </p>
              {line.soldOut && <p className="cart-line__warn">{t('soldout')}</p>}
              {!compact && (
                <div className="cart-line__controls">
                  <QtyStepper
                    size="sm"
                    value={line.qty}
                    label={t('qtyOf', { name })}
                    onChange={(qty) => dispatch({ type: 'set', ...ids, qty })}
                  />
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => dispatch({ type: 'remove', ...ids })}
                    aria-label={t('removeItem', { name })}
                  >
                    <Trash2 size={18} aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
            <p className="cart-line__total">
              {compact && <span className="cart-line__qty">× {line.qty} </span>}
              {formatPrice(line.total, lang)}
            </p>
          </li>
        );
      })}
    </ul>
  );
}

export default function CartDrawer() {
  const { t, lang } = useLang();
  const { cartOpen, closeCart, lines, subtotal } = useStore();
  const panelRef = useRef(null);
  const closeRef = useRef(null);

  useEffect(() => {
    if (!cartOpen) return undefined;
    const previous = document.activeElement;
    closeRef.current?.focus();
    document.body.classList.add('no-scroll');
    const onKey = (e) => {
      if (e.key === 'Escape') closeCart();
      if (e.key !== 'Tab' || !panelRef.current) return;
      const focusables = panelRef.current.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled])',
      );
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('no-scroll');
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, [cartOpen, closeCart]);

  if (!cartOpen) return null;

  const goCheckout = () => {
    closeCart();
    navigate('/checkout');
  };

  return (
    <div className="drawer-root">
      <div className="drawer-backdrop" onClick={closeCart} aria-hidden="true" />
      <div
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        ref={panelRef}
      >
        <div className="drawer__head">
          <h2 id="drawer-title">{t('basketTitle')}</h2>
          <button
            type="button"
            className="icon-btn"
            onClick={closeCart}
            aria-label={t('closeBasket')}
            ref={closeRef}
          >
            <X size={22} aria-hidden="true" />
          </button>
        </div>
        {lines.length === 0 ? (
          <div className="drawer__empty">
            <ShoppingBasket size={48} aria-hidden="true" />
            <p className="drawer__empty-title">{t('basketEmpty')}</p>
            <p>{t('basketEmptyHint')}</p>
            <a href="#/shop" className="btn btn--primary" onClick={closeCart}>
              {t('goShop')}
            </a>
          </div>
        ) : (
          <>
            <div className="drawer__body">
              <CartLines />
            </div>
            <div className="drawer__foot">
              <div className="drawer__total">
                <span>{t('subtotal')}</span>
                <strong>{formatPrice(subtotal, lang)}</strong>
              </div>
              <p className="drawer__note">{t('deliveryNote')}</p>
              <button
                type="button"
                className="btn btn--primary btn--block btn--lg"
                onClick={goCheckout}
              >
                {t('checkout')}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
