import { useState } from 'react';
import { CheckCircle2, MapPinned, Phone } from 'lucide-react';
import { useLang } from '../lib/i18n.js';
import { areas, business } from '../lib/content.js';
import { formatPrice } from '../lib/format.js';
import { findPlace } from '../lib/places.js';

/**
 * "Do we deliver to you?" lookup by village name or PIN code.
 * No <form> of its own, so it can sit inside the checkout form; Enter runs the check.
 */
export default function VillageChecker({ id = 'village', onFound, title = true }) {
  const { t, pick, lang } = useLang();
  const [query, setQuery] = useState('');
  const [result, setResult] = useState(null);
  const tel = `tel:${business.phone.replace(/\s/g, '')}`;

  const check = () => {
    const found = findPlace(query, areas);
    setResult(found);
    if (found.status === 'found') onFound?.(found.area);
  };

  let message = null;
  if (result?.status === 'found') {
    const { area, place } = result;
    message = (
      <p className="village__result village__result--yes">
        <CheckCircle2 size={20} aria-hidden="true" />
        <span>
          {t('villageYes', {
            place: /^\d{6}$/.test(place) ? t('villagePinPlace', { pin: place }) : place,
            area: pick(area.name),
            fee: area.fee ? formatPrice(area.fee, lang) : t('free'),
            min: formatPrice(area.minOrder, lang),
          })}
          {onFound && ` ${t('villageAreaSet')}`}
        </span>
      </p>
    );
  } else if (result?.status === 'notfound') {
    message = (
      <p className="village__result">
        <span>{t('villageNo', { place: query.trim() })}</span>{' '}
        <a href={tel} className="village__call">
          <Phone size={16} aria-hidden="true" /> {business.phone}
        </a>
      </p>
    );
  } else if (result) {
    const key = { empty: 'villageEmpty', short: 'villageShort', pin: 'villagePin' }[result.status];
    message = <p className="village__result">{t(key)}</p>;
  }

  return (
    <div className="village">
      {title && (
        <h3 className="village__title">
          <MapPinned size={20} aria-hidden="true" /> {t('villageTitle')}
        </h3>
      )}
      <label htmlFor={id} className="village__label">
        {t('villageLabel')}
      </label>
      <div className="village__row">
        <input
          id={id}
          type="text"
          autoComplete="off"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setResult(null);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              check();
            }
          }}
          aria-describedby={`${id}-result`}
        />
        <button type="button" className="btn btn--ghost" onClick={check}>
          {t('villageCheck')}
        </button>
      </div>
      <div id={`${id}-result`} aria-live="polite">
        {message}
      </div>
    </div>
  );
}
