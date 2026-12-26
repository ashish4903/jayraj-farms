import { ArrowLeft, ChefHat, Clock, ShoppingBasket, Users } from 'lucide-react';
import { useLang } from '../lib/i18n.js';
import { useStore } from '../lib/store.js';
import { products, recipes } from '../lib/content.js';
import { formatNumber, formatPrice } from '../lib/format.js';
import { ProductArt } from '../components/Art.jsx';

function Meta({ recipe }) {
  const { t, lang } = useLang();
  return (
    <p className="recipe-meta">
      <span>
        <Clock size={16} aria-hidden="true" />{' '}
        {t('recipeTime', { minutes: formatNumber(recipe.minutes, lang) })}
      </span>
      <span>
        <Users size={16} aria-hidden="true" />{' '}
        {t('recipeServes', { count: formatNumber(recipe.serves, lang) })}
      </span>
    </p>
  );
}

export default function RecipesView() {
  const { t, pick } = useLang();
  return (
    <section className="section section--top">
      <div className="container">
        <header className="page-head">
          <p className="kicker kicker--pill">
            <ChefHat size={16} aria-hidden="true" /> {t('navRecipes')}
          </p>
          <h1>{t('recipesTitle')}</h1>
          <p className="page-head__lead">{t('recipesLead')}</p>
        </header>
        <ul className="recipe-grid">
          {recipes.map((r) => (
            <li key={r.id}>
              <a className="recipe-card" href={`#/recipes/${r.id}`}>
                <ProductArt name={r.art} className="recipe-card__art" />
                <span className="recipe-card__body">
                  <span className="recipe-card__name">{pick(r.name)}</span>
                  <span className="recipe-card__intro">{pick(r.intro)}</span>
                  <Meta recipe={r} />
                  <span className="recipe-card__go">{t('readRecipe')}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function RecipeView({ params }) {
  const { t, pick, lang } = useLang();
  const { dispatch, openCart } = useStore();
  const recipe = recipes.find((r) => r.id === params.id);

  if (!recipe) {
    return (
      <section className="section section--top">
        <div className="container narrow center">
          <h1>{t('recipeNotFound')}</h1>
          <a className="btn btn--primary" href="#/recipes">
            {t('allRecipes')}
          </a>
        </div>
      </section>
    );
  }

  const product = products.find((p) => p.id === recipe.product);
  const variant = product.variants.find((v) => v.id === recipe.variant);
  const soldOut = product.stock === 'soldout';
  const buy = () => {
    dispatch({ type: 'add', productId: product.id, variantId: variant.id, qty: 1 });
    openCart();
  };

  return (
    <article className="section section--top">
      <div className="container">
        <a className="link-arrow recipe-back" href="#/recipes">
          <ArrowLeft size={16} aria-hidden="true" /> {t('allRecipes')}
        </a>
        <div className="recipe-hero">
          <div>
            <h1>{pick(recipe.name)}</h1>
            <p className="page-head__lead">{pick(recipe.intro)}</p>
            <Meta recipe={recipe} />
          </div>
          <ProductArt name={recipe.art} className="recipe-hero__art" />
        </div>
        <div className="recipe-body">
          <section className="panel recipe-ingredients" aria-labelledby="ingredients-title">
            <h2 id="ingredients-title" className="panel__title">
              {t('ingredients')}
            </h2>
            <ul>
              {pick(recipe.ingredients).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <div className="recipe-buy">
              <p>
                {pick(product.name)} · {pick(variant.label)} ·{' '}
                <strong>{formatPrice(variant.price, lang)}</strong>
              </p>
              <button
                type="button"
                className="btn btn--primary btn--block"
                onClick={buy}
                disabled={soldOut}
              >
                <ShoppingBasket size={18} aria-hidden="true" />
                {soldOut ? t('soldout') : t('buyForRecipe')}
              </button>
            </div>
          </section>
          <section className="recipe-steps" aria-labelledby="method-title">
            <h2 id="method-title">{t('method')}</h2>
            <ol>
              {pick(recipe.steps).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </article>
  );
}
