import { useState } from 'react';
import { Camera } from 'lucide-react';
import { useLang } from '../lib/i18n.js';
import { gallery } from '../lib/content.js';
import { ProductArt } from './Art.jsx';
import Lightbox from './Lightbox.jsx';

const SOON_ART = ['hen', 'kadaknath', 'eggs'];

/** Farm photos with a lightbox; illustrated "coming soon" tiles until photos are added. */
export default function PhotoGrid({ limit }) {
  const { t, pick } = useLang();
  const [open, setOpen] = useState(-1);
  const photos = limit ? gallery.slice(0, limit) : gallery;

  if (photos.length === 0) {
    return (
      <ul className="photo-grid">
        {SOON_ART.map((art) => (
          <li key={art} className="photo-tile photo-tile--soon">
            <ProductArt name={art} className="photo-tile__art" />
            <span className="photo-tile__soon">
              <Camera size={18} aria-hidden="true" /> {t('photosSoon')}
            </span>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <>
      <ul className="photo-grid">
        {photos.map((p, i) => (
          <li key={p.file} className="photo-tile">
            <button
              type="button"
              className="photo-tile__btn"
              onClick={() => setOpen(i)}
              aria-label={t('openPhoto', { alt: pick(p.alt) })}
            >
              <img src={p.file} alt="" loading="lazy" width="480" height="360" />
            </button>
          </li>
        ))}
      </ul>
      {open >= 0 && (
        <Lightbox photos={photos} index={open} onChange={setOpen} onClose={() => setOpen(-1)} />
      )}
    </>
  );
}
