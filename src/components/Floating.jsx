import { MessageCircle, ShoppingBasket } from 'lucide-react';
import { useLang } from '../lib/i18n.js';
import { useStore } from '../lib/store.js';
import { business } from '../lib/content.js';
import { formatPrice } from '../lib/format.js';
import { whatsappUrl } from '../lib/whatsapp.js';

export function PreviewBanner() {
  const { t } = useLang();
  if (!business.placeholder) return null;
  return (
    <div className="preview-banner" role="note">
      {t('previewBanner')}
    </div>
  );
}

export function StickyCartBar({ hidden }) {
  const { t, lang } = useLang();
  const { count, subtotal, openCart } = useStore();
  if (hidden || count === 0) return null;
  return (
    <div className="sticky-cart">
      <button type="button" className="btn btn--primary btn--block" onClick={openCart}>
        <ShoppingBasket size={20} aria-hidden="true" />
        {t('viewBasket', { amount: formatPrice(subtotal, lang) })}
      </button>
    </div>
  );
}

export function WhatsAppFab() {
  const { t } = useLang();
  if (business.placeholder) return null;
  return (
    <a
      className="wa-fab"
      href={whatsappUrl(business.whatsapp)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t('chatWhatsApp')}
    >
      <MessageCircle size={26} aria-hidden="true" />
    </a>
  );
}
