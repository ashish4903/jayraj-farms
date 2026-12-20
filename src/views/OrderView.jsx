import { CheckCircle2, MessageCircle, Phone } from 'lucide-react';
import { useLang } from '../lib/i18n.js';
import { business } from '../lib/content.js';
import { readJSON } from '../lib/storage.js';
import { LAST_ORDER_KEY } from './CheckoutView.jsx';

export default function OrderView() {
  const { t } = useLang();
  const order = readJSON(LAST_ORDER_KEY, null);
  const tel = `tel:${business.phone.replace(/\s/g, '')}`;
  const enquiry = order?.kind === 'enquiry';

  if (!order) {
    return (
      <section className="section section--top">
        <div className="container narrow center">
          <h1>{t('noOrder')}</h1>
          <a className="btn btn--primary" href="#/shop">
            {t('goShop')}
          </a>
        </div>
      </section>
    );
  }

  return (
    <section className="section section--top">
      <div className="container narrow">
        <div className="thanks">
          <CheckCircle2 size={64} className="thanks__icon" aria-hidden="true" />
          <h1>{enquiry ? t('enquiryThanksTitle') : t('thanksTitle')}</h1>
          <p className="thanks__id">
            {enquiry ? t('refNo', { id: order.id }) : t('orderNo', { id: order.id })}
          </p>
          <p>
            {business.placeholder
              ? t(enquiry ? 'enquiryPreview' : 'thanksPreview')
              : t(enquiry ? 'enquiryThanksText' : 'thanksText')}
          </p>
        </div>
        <figure className="message-preview">
          <figcaption>{t('messagePreview')}</figcaption>
          <pre>{order.message}</pre>
        </figure>
        <div className="thanks__actions">
          {!business.placeholder && (
            <a
              className="btn btn--whatsapp btn--lg"
              href={order.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={20} aria-hidden="true" /> {t('resend')}
            </a>
          )}
          <a className="btn btn--ghost btn--lg" href={tel}>
            <Phone size={20} aria-hidden="true" /> {t('callFarm')}
          </a>
          <a className="btn btn--ghost btn--lg" href="#/shop">
            {t('continueShopping')}
          </a>
        </div>
      </div>
    </section>
  );
}
