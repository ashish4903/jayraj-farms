import { Camera } from 'lucide-react';
import { useLang } from '../lib/i18n.js';
import { gallery } from '../lib/content.js';
import PhotoGrid from '../components/PhotoGrid.jsx';

export default function GalleryView() {
  const { t } = useLang();
  return (
    <section className="section section--top">
      <div className="container">
        <header className="page-head">
          <p className="kicker kicker--pill">
            <Camera size={16} aria-hidden="true" /> {t('navGallery')}
          </p>
          <h1>{t('galleryTitle')}</h1>
          <p className="page-head__lead">
            {gallery.length ? t('galleryLead') : t('photosSoonText')}
          </p>
        </header>
        <PhotoGrid />
      </div>
    </section>
  );
}
