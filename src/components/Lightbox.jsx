import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useLang } from '../lib/i18n.js';

/** Full-size photo viewer. The native dialog keeps focus inside and closes on Esc. */
export default function Lightbox({ photos, index, onChange, onClose }) {
  const { t, pick } = useLang();
  const ref = useRef(null);
  const photo = photos[index];
  const total = photos.length;

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const step = (by) => onChange((index + by + total) % total);

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  };

  return (
    <dialog
      ref={ref}
      className="lightbox"
      aria-label={pick(photo.alt)}
      onClose={onClose}
      onKeyDown={onKeyDown}
    >
      <button
        type="button"
        className="lightbox__close"
        onClick={() => ref.current?.close()}
        aria-label={t('closePhoto')}
      >
        <X size={24} aria-hidden="true" />
      </button>
      <figure className="lightbox__figure">
        <img src={photo.file} alt={pick(photo.alt)} />
        <figcaption>
          {pick(photo.alt)}{' '}
          <span className="lightbox__count">{t('photoCount', { n: index + 1, total })}</span>
        </figcaption>
      </figure>
      {total > 1 && (
        <div className="lightbox__nav">
          <button type="button" onClick={() => step(-1)} aria-label={t('prevPhoto')}>
            <ChevronLeft size={28} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => step(1)} aria-label={t('nextPhoto')}>
            <ChevronRight size={28} aria-hidden="true" />
          </button>
        </div>
      )}
    </dialog>
  );
}
