import { ExternalLink, Star } from 'lucide-react';
import { useLang } from '../lib/i18n.js';
import { business } from '../lib/content.js';

/** "Review us" and "See our reviews" on Google; "coming soon" until the links are added. */
export default function ReviewLinks({ title = true }) {
  const { t } = useLang();
  const { reviewUrl = '', profileUrl = '' } = business.google || {};
  const links = [
    [reviewUrl, 'reviewUs'],
    [profileUrl, 'seeReviews'],
  ].filter(([url]) => url);

  return (
    <div className="reviews">
      {title && (
        <h2 className="reviews__title">
          <Star size={20} aria-hidden="true" /> {t('reviewsTitle')}
        </h2>
      )}
      {links.length === 0 ? (
        <p className="reviews__soon">{t('reviewsSoon')}</p>
      ) : (
        <>
          <p className="reviews__text">{t('reviewsText')}</p>
          <div className="reviews__actions">
            {links.map(([url, key]) => (
              <a
                key={key}
                className="btn btn--ghost"
                href={url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t(key)} <ExternalLink size={16} aria-hidden="true" />
              </a>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
