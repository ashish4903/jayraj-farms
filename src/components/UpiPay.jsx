import { useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { Copy, IndianRupee, Smartphone } from 'lucide-react';
import { useLang } from '../lib/i18n.js';
import { business } from '../lib/content.js';
import { formatPrice } from '../lib/format.js';
import { upiLink, upiReady } from '../lib/upi.js';

/** QR code drawn as one SVG path from the qrcode matrix (no canvas needed). */
function QrSvg({ text, label }) {
  const { size, path } = useMemo(() => {
    const { modules } = QRCode.create(text, { errorCorrectionLevel: 'M' });
    let d = '';
    for (let y = 0; y < modules.size; y += 1) {
      for (let x = 0; x < modules.size; x += 1) {
        if (modules.get(y, x)) d += `M${x + 4} ${y + 4}h1v1h-1z`;
      }
    }
    return { size: modules.size + 8, path: d };
  }, [text]);
  return (
    <svg
      className="upi__qr"
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
    >
      <rect width={size} height={size} fill="#fff" />
      <path d={path} fill="#000" />
    </svg>
  );
}

/** Pay-on-delivery UPI details for the order confirmation page. */
export default function UpiPay({ orderId, total }) {
  const { t, lang } = useLang();
  const [copied, setCopied] = useState(false);
  const upi = business.upi;

  if (!upiReady(upi)) {
    return (
      <div className="upi">
        <h2 className="upi__title">
          <IndianRupee size={20} aria-hidden="true" /> {t('upiTitle')}
        </h2>
        <p className="upi__soon">{t('upiSoon')}</p>
      </div>
    );
  }

  const amount = formatPrice(total, lang);
  const link = upiLink({ id: upi.id, payeeName: upi.payeeName, amount: total, note: orderId });
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(upi.id);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="upi">
      <h2 className="upi__title">
        <IndianRupee size={20} aria-hidden="true" /> {t('upiTitle')}
      </h2>
      <p>{t('upiText')}</p>
      <div className="upi__body">
        <QrSvg text={link} label={t('upiQrAlt', { amount, id: orderId })} />
        <dl className="upi__details">
          <dt>{t('upiId')}</dt>
          <dd className="upi__id">{upi.id}</dd>
          <dt>{t('upiPayee')}</dt>
          <dd>{upi.payeeName}</dd>
          <dt>{t('upiAmount')}</dt>
          <dd>{amount}</dd>
        </dl>
      </div>
      <div className="upi__actions">
        <button type="button" className="btn btn--ghost" onClick={copy}>
          <Copy size={18} aria-hidden="true" /> {copied ? t('upiCopied') : t('upiCopy')}
        </button>
        <a className="btn btn--primary upi__open" href={link}>
          <Smartphone size={18} aria-hidden="true" /> {t('upiOpen')}
        </a>
      </div>
      <p className="sr-only" role="status">
        {copied ? t('upiCopied') : ''}
      </p>
    </div>
  );
}
