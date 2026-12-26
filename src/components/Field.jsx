import { AlertCircle } from 'lucide-react';
import { useLang } from '../lib/i18n.js';

/** Form field with a label, optional hint and an error message linked by id. */
export default function Field({ id, label, error, hint, children }) {
  const { t } = useLang();
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      {hint && !error && (
        <p className="field__hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
      {error && (
        <p className="field__error" id={`${id}-error`}>
          <AlertCircle size={16} aria-hidden="true" /> {t(error)}
        </p>
      )}
    </div>
  );
}
