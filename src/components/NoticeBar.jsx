import { useState } from 'react';
import { ArrowRight, Megaphone, X } from 'lucide-react';
import { useLang } from '../lib/i18n.js';
import { notices } from '../lib/content.js';
import { activeNotices } from '../lib/calendar.js';
import { readJSON, writeJSON } from '../lib/storage.js';

export const DISMISSED_KEY = 'jf-notices-dismissed';

function loadDismissed() {
  const saved = readJSON(DISMISSED_KEY, []);
  return Array.isArray(saved) ? saved : [];
}

/** Shows the first active, not yet dismissed notice under the header. */
export default function NoticeBar({ now }) {
  const { t, pick } = useLang();
  const [dismissed, setDismissed] = useState(loadDismissed);
  const notice = activeNotices(notices, now || new Date()).find((n) => !dismissed.includes(n.id));
  if (!notice) return null;

  const dismiss = () => {
    const next = [...dismissed, notice.id];
    setDismissed(next);
    writeJSON(DISMISSED_KEY, next);
  };

  return (
    <div className="notice-bar" role="region" aria-label={t('noticeLabel')}>
      <div className="container notice-bar__inner">
        <Megaphone size={18} aria-hidden="true" className="notice-bar__icon" />
        <p className="notice-bar__text">
          {pick(notice.text)}
          {notice.link && (
            <>
              {' '}
              <a href={notice.link} className="notice-bar__link">
                {t('noticeMore')} <ArrowRight size={14} aria-hidden="true" />
              </a>
            </>
          )}
        </p>
        <button
          type="button"
          className="notice-bar__close"
          onClick={dismiss}
          aria-label={t('dismissNotice')}
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
