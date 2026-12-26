import { useLang } from '../lib/i18n.js';
import { categories, products } from '../lib/content.js';
import { href } from '../lib/router.js';
import ProductCard from '../components/ProductCard.jsx';
import OrderAgain from '../components/OrderAgain.jsx';

export default function ShopView({ params }) {
  const { t, pick } = useLang();
  const active = categories.some((c) => c.id === params.cat) ? params.cat : 'all';
  const shown = active === 'all' ? products : products.filter((p) => p.category === active);
  const tabs = [
    { id: 'all', label: t('all') },
    ...categories.map((c) => ({ id: c.id, label: pick(c.name) })),
  ];

  return (
    <section className="section section--top">
      <div className="container">
        <header className="page-head">
          <h1>{t('shopTitle')}</h1>
          <p>{t('shopIntro')}</p>
          <a className="link-arrow" href="#/breeds">
            {t('breedGuideLink')}
          </a>
        </header>
        <OrderAgain />
        <nav className="filter-bar" aria-label={t('filterLabel')}>
          {tabs.map((tab) => (
            <a
              key={tab.id}
              href={tab.id === 'all' ? href('/shop') : href('/shop', { cat: tab.id })}
              className={`filter-chip${active === tab.id ? ' is-active' : ''}`}
              aria-current={active === tab.id ? 'true' : undefined}
            >
              {tab.label}
            </a>
          ))}
        </nav>
        {shown.length === 0 ? (
          <p className="empty">{t('noProducts')}</p>
        ) : (
          <div className="product-grid">
            {shown.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
        <aside className="shop-events">
          <p>{t('shopEventsBanner')}</p>
          <a href="#/events" className="btn btn--ghost">
            {t('seeEvents')}
          </a>
        </aside>
      </div>
    </section>
  );
}
