import { useLang } from '../lib/i18n.js';
import { business } from '../lib/content.js';

/* Simple original glyphs; the icon set in use has no brand icons. */
function FacebookGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="11" fill="currentColor" />
      <path
        d="M13.2 19v-6h2l.3-2.4h-2.3V9.2c0-.7.2-1.2 1.2-1.2h1.2V5.9c-.2 0-1-.1-1.8-.1-1.8 0-3 1.1-3 3.1v1.7h-2V13h2v6z"
        fill="var(--social-ink, #fff)"
      />
    </svg>
  );
}

function InstagramGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <rect
        x="2.5"
        y="2.5"
        width="19"
        height="19"
        rx="5.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="17.3" cy="6.7" r="1.3" fill="currentColor" />
    </svg>
  );
}

export const NETWORKS = [
  { id: 'facebook', name: 'Facebook', Glyph: FacebookGlyph },
  { id: 'instagram', name: 'Instagram', Glyph: InstagramGlyph },
];

export default function SocialLinks({ variant = 'light' }) {
  const { t, pick } = useLang();
  const social = business.social || {};
  return (
    <ul className={`social social--${variant}`}>
      {NETWORKS.map(({ id, name, Glyph }) => {
        const url = social[id];
        return (
          <li key={id}>
            {url ? (
              <a
                className="social__item"
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t('onSocial', { name: pick(business.name), network: name })}
              >
                <Glyph />
                <span>{name}</span>
              </a>
            ) : (
              <span className="social__item is-soon">
                <Glyph />
                <span>
                  {name} · {t('comingSoon')}
                </span>
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
