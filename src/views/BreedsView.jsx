import { ArrowRight, Info } from 'lucide-react';
import { useLang } from '../lib/i18n.js';
import { breeds } from '../lib/content.js';
import { href } from '../lib/router.js';
import { ProductArt } from '../components/Art.jsx';

const ROWS = [
  ['raising', 'breedRaising'],
  ['texture', 'breedTexture'],
  ['cooking', 'breedCooking'],
  ['flavour', 'breedFlavour'],
  ['price', 'breedPrice'],
  ['bestFor', 'breedBestFor'],
];

// Shop category for the breeds the farm sells.
const SHOP_CATEGORY = { gavran: 'live', kadaknath: 'kadaknath' };

function ShopLink({ breed }) {
  const { t, pick } = useLang();
  if (!breed.sold) return <p className="breed__not-sold">{t('breedNotSold')}</p>;
  return (
    <a className="btn btn--primary btn--sm" href={href('/shop', { cat: SHOP_CATEGORY[breed.id] })}>
      {t('breedShop', { name: pick(breed.name) })} <ArrowRight size={16} aria-hidden="true" />
    </a>
  );
}

export default function BreedsView() {
  const { t, pick } = useLang();
  return (
    <section className="section section--top">
      <div className="container">
        <header className="page-head">
          <p className="kicker kicker--pill">{t('navBreeds')}</p>
          <h1>{t('breedsTitle')}</h1>
          <p className="page-head__lead">{t('breedsLead')}</p>
        </header>

        <div className="breed-table-wrap">
          <table className="breed-table">
            <caption className="sr-only">{t('breedsTitle')}</caption>
            <thead>
              <tr>
                <td />
                {breeds.map((b) => (
                  <th key={b.id} scope="col" className={b.sold ? '' : 'is-muted'}>
                    <ProductArt name={b.art} className="breed-table__art" />
                    {pick(b.name)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([field, key]) => (
                <tr key={field}>
                  <th scope="row">{t(key)}</th>
                  {breeds.map((b) => (
                    <td key={b.id}>{pick(b[field])}</td>
                  ))}
                </tr>
              ))}
              <tr>
                <td />
                {breeds.map((b) => (
                  <td key={b.id}>
                    <ShopLink breed={b} />
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        <ul className="breed-cards">
          {breeds.map((b) => (
            <li key={b.id} className={`breed-card${b.sold ? '' : ' is-muted'}`}>
              <ProductArt name={b.art} className="breed-card__art" />
              <h2>{pick(b.name)}</h2>
              <dl>
                {ROWS.map(([field, key]) => (
                  <div key={field}>
                    <dt>{t(key)}</dt>
                    <dd>{pick(b[field])}</dd>
                  </div>
                ))}
              </dl>
              <ShopLink breed={b} />
            </li>
          ))}
        </ul>

        <p className="breed-note">
          <Info size={16} aria-hidden="true" /> {t('breedsNote')}
        </p>
      </div>
    </section>
  );
}
