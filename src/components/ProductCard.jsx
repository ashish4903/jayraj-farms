import { useEffect, useId, useRef, useState } from 'react';
import { Check, Repeat, ShoppingBasket } from 'lucide-react';
import { useLang } from '../lib/i18n.js';
import { useStore } from '../lib/store.js';
import { formatPrice } from '../lib/format.js';
import { ProductArt } from './Art.jsx';
import { QtyStepper, StockBadge } from './ui.jsx';

export default function ProductCard({ product }) {
  const { t, pick, lang } = useLang();
  const { items, dispatch } = useStore();
  const [variantId, setVariantId] = useState(product.variants[0].id);
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const groupId = useId();
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);
  const variant = product.variants.find((v) => v.id === variantId) || product.variants[0];
  const soldOut = product.stock === 'soldout';
  const inBasket = items
    .filter((i) => i.productId === product.id)
    .reduce((sum, i) => sum + i.qty, 0);
  const name = pick(product.name);

  const add = () => {
    dispatch({ type: 'add', productId: product.id, variantId: variant.id, qty });
    setQty(1);
    setJustAdded(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setJustAdded(false), 1800);
  };

  return (
    <article className={`product-card cat--${product.category}${soldOut ? ' is-soldout' : ''}`}>
      <div className="product-card__media">
        {product.photo ? (
          <img src={product.photo} alt={name} loading="lazy" width="400" height="320" />
        ) : (
          <ProductArt name={product.art} className="product-card__art" />
        )}
        <StockBadge stock={product.stock} />
      </div>
      <div className="product-card__body">
        <h3 className="product-card__title">{name}</h3>
        <p className="product-card__desc">{pick(product.desc)}</p>
        <fieldset className="variant-picker" disabled={soldOut}>
          <legend className="sr-only">
            {t('chooseSize')}: {name}
          </legend>
          {product.variants.map((v) => (
            <label key={v.id} className="variant-chip">
              <input
                type="radio"
                name={groupId}
                value={v.id}
                checked={v.id === variant.id}
                onChange={() => setVariantId(v.id)}
              />
              <span>{pick(v.label)}</span>
            </label>
          ))}
        </fieldset>
        <div className="product-card__buy">
          <p className="price">{formatPrice(variant.price * qty, lang)}</p>
          {!soldOut && (
            <QtyStepper value={qty} onChange={setQty} label={t('qtyOf', { name })} size="sm" />
          )}
        </div>
        <button
          type="button"
          className={`btn btn--primary btn--block${justAdded ? ' is-done' : ''}`}
          onClick={add}
          disabled={soldOut}
        >
          {justAdded ? (
            <Check size={18} aria-hidden="true" />
          ) : (
            <ShoppingBasket size={18} aria-hidden="true" />
          )}
          {soldOut ? t('soldout') : justAdded ? t('added') : t('addToBasket')}
        </button>
        <p className="product-card__status" aria-live="polite">
          {inBasket > 0 ? t('inBasket', { count: inBasket }) : ''}
        </p>
        {product.eggPlan && !soldOut && (
          <a href="#/egg-plan" className="product-card__plan">
            <Repeat size={16} aria-hidden="true" /> {t('eggPlanCta')}
          </a>
        )}
      </div>
    </article>
  );
}
