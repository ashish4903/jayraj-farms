import { Minus, Plus } from 'lucide-react';
import { useLang } from '../lib/i18n.js';
import { MAX_QTY } from '../lib/cart.js';

export function QtyStepper({ value, onChange, label, min = 1, size = 'md' }) {
  const { t } = useLang();
  return (
    <div className={`stepper stepper--${size}`} role="group" aria-label={label}>
      <button
        type="button"
        className="stepper__btn"
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label={t('decrease')}
      >
        <Minus size={16} aria-hidden="true" />
      </button>
      <output className="stepper__value" aria-live="polite">
        {value}
      </output>
      <button
        type="button"
        className="stepper__btn"
        onClick={() => onChange(value + 1)}
        disabled={value >= MAX_QTY}
        aria-label={t('increase')}
      >
        <Plus size={16} aria-hidden="true" />
      </button>
    </div>
  );
}

export function StockBadge({ stock }) {
  const { t } = useLang();
  return <span className={`badge badge--${stock}`}>{t(stock)}</span>;
}

export function SectionHeading({ kicker, title, text, id, align = 'start' }) {
  return (
    <header className={`section-head section-head--${align}`}>
      {kicker && <p className="kicker">{kicker}</p>}
      <h2 id={id}>{title}</h2>
      {text && <p className="section-head__text">{text}</p>}
    </header>
  );
}
