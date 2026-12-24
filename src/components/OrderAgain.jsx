import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useLang } from '../lib/i18n.js';
import { useStore } from '../lib/store.js';
import { products } from '../lib/content.js';
import { loadReorder, restoreItems } from '../lib/reorder.js';

/** "Order again" card: shown while the basket is empty and a previous basket can be restored. */
export default function OrderAgain() {
  const { t, pick } = useLang();
  const { items, dispatch, openCart } = useStore();
  const [saved] = useState(loadReorder);
  const { items: restorable, skipped } = restoreItems(saved, products);

  if (items.length > 0 || restorable.length === 0) return null;

  const names = restorable.map((i) => {
    const product = products.find((p) => p.id === i.productId);
    const variant = product.variants.find((v) => v.id === i.variantId);
    return `${pick(product.name)} (${pick(variant.label)}) × ${i.qty}`;
  });

  const reorder = () => {
    for (const i of restorable) dispatch({ type: 'add', ...i });
    openCart();
  };

  return (
    <aside className="order-again" aria-labelledby="order-again-title">
      <span className="order-again__icon">
        <RotateCcw size={24} aria-hidden="true" />
      </span>
      <div className="order-again__body">
        <h2 id="order-again-title" className="order-again__title">
          {t('orderAgainTitle')}
        </h2>
        <p>{t('orderAgainText', { items: names.join(', ') })}</p>
        {skipped.length > 0 && (
          <p className="order-again__skipped">
            {t('orderAgainSkipped', { names: skipped.map((p) => pick(p.name)).join(', ') })}
          </p>
        )}
      </div>
      <button type="button" className="btn btn--primary" onClick={reorder}>
        {t('orderAgainCta')}
      </button>
    </aside>
  );
}
