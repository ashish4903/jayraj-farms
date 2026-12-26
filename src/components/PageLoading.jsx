import { useLang } from '../lib/i18n.js';

/** Shown briefly while a page's code is downloading. */
export default function PageLoading() {
  const { t } = useLang();
  return (
    <div className="page-loading" role="status" data-loading="">
      <span className="page-loading__spinner" aria-hidden="true" />
      <span className="sr-only">{t('loading')}</span>
    </div>
  );
}
