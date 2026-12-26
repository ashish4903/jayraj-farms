import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import { LANG_CODES, LANG_KEY, LangContext, translate } from './lib/i18n.js';
import { StoreContext } from './lib/store.js';
import { cartReducer, loadCart, saveCart } from './lib/cart.js';
import { resolveLines } from './lib/pricing.js';
import { readJSON, writeJSON } from './lib/storage.js';
import { useRoute } from './lib/router.js';
import { business, products } from './lib/content.js';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import { PreviewBanner, StickyCartBar, WhatsAppFab } from './components/Floating.jsx';
import HomeView from './views/HomeView.jsx';
import ShopView from './views/ShopView.jsx';
import NoticeBar from './components/NoticeBar.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import PageLoading from './components/PageLoading.jsx';

// Home and Shop are in the first download; other pages load when first opened.
const CheckoutView = lazy(() => import('./views/CheckoutView.jsx'));
const OrderView = lazy(() => import('./views/OrderView.jsx'));
const EventsView = lazy(() => import('./views/EventsView.jsx'));
const EggPlanView = lazy(() => import('./views/EggPlanView.jsx'));
const FarmersView = lazy(() => import('./views/FarmersView.jsx'));
const info = (name) =>
  lazy(() => import('./views/InfoViews.jsx').then((m) => ({ default: m[name] })));
const AboutView = info('AboutView');
const ContactView = info('ContactView');
const CreditsView = info('CreditsView');
const HelpView = info('HelpView');
const NotFoundView = info('NotFoundView');
const GalleryView = lazy(() => import('./views/GalleryView.jsx'));
const BreedsView = lazy(() => import('./views/BreedsView.jsx'));
const RecipesView = lazy(() => import('./views/RecipesView.jsx'));
const RecipeView = lazy(() =>
  import('./views/RecipesView.jsx').then((m) => ({ default: m.RecipeView })),
);

const ROUTES = {
  '/': [HomeView, null],
  '/shop': [ShopView, 'navShop'],
  '/checkout': [CheckoutView, 'checkoutTitle'],
  '/order': [OrderView, 'thanksTitle'],
  '/events': [EventsView, 'navEvents'],
  '/egg-plan': [EggPlanView, 'navEggPlan'],
  '/farmers': [FarmersView, 'navFarmers'],
  '/about': [AboutView, 'navAbout'],
  '/help': [HelpView, 'navHelp'],
  '/contact': [ContactView, 'navContact'],
  '/credits': [CreditsView, 'creditsTitle'],
  '/gallery': [GalleryView, 'navGallery'],
  '/breeds': [BreedsView, 'navBreeds'],
  '/recipes': [RecipesView, 'navRecipes'],
};

function initialLang() {
  const saved = readJSON(LANG_KEY, null);
  return LANG_CODES.includes(saved) ? saved : 'mr';
}

export default function App() {
  const [lang, setLangState] = useState(initialLang);
  const [items, dispatch] = useReducer(cartReducer, undefined, loadCart);
  const [cartOpen, setCartOpen] = useState(false);
  const route = useRoute();
  const mainRef = useRef(null);
  const firstRender = useRef(true);

  const setLang = useCallback((next) => {
    setLangState(next);
    writeJSON(LANG_KEY, next);
  }, []);

  useEffect(() => saveCart(items), [items]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const recipeId = route.path.startsWith('/recipes/') ? route.path.slice('/recipes/'.length) : '';
  const [View, titleKey] = recipeId
    ? [RecipeView, 'navRecipes']
    : ROUTES[route.path] || [NotFoundView, 'notFoundTitle'];
  const params = recipeId ? { ...route.params, id: recipeId } : route.params;

  useEffect(() => {
    const brand = business.name[lang];
    document.title = titleKey
      ? `${translate(lang, titleKey)} · ${brand}`
      : `${brand} · ${business.tagline[lang]}`;
  }, [lang, titleKey]);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    window.scrollTo(0, 0);
    mainRef.current?.focus({ preventScroll: true });
  }, [route.path]);

  const openCart = useCallback(() => setCartOpen(true), []);
  const closeCart = useCallback(() => setCartOpen(false), []);

  const store = useMemo(() => {
    const lines = resolveLines(items, products);
    return {
      items,
      dispatch,
      lines,
      count: lines.reduce((s, l) => s + l.qty, 0),
      subtotal: lines.reduce((s, l) => s + l.total, 0),
      cartOpen,
      openCart,
      closeCart,
    };
  }, [items, cartOpen, openCart, closeCart]);

  const langValue = useMemo(() => ({ lang, setLang }), [lang, setLang]);
  const onCheckout = route.path === '/checkout' || route.path === '/order';

  return (
    <LangContext.Provider value={langValue}>
      <StoreContext.Provider value={store}>
        <a
          href="#main"
          className="skip-link"
          onClick={(e) => {
            e.preventDefault();
            mainRef.current?.focus();
          }}
        >
          {translate(lang, 'skip')}
        </a>
        <PreviewBanner />
        <Header path={route.path} />
        <NoticeBar />
        <main id="main" tabIndex={-1} ref={mainRef} className={onCheckout ? '' : 'has-sticky'}>
          <ErrorBoundary key={route.path}>
            <Suspense fallback={<PageLoading />}>
              <View params={params} />
            </Suspense>
          </ErrorBoundary>
        </main>
        <Footer />
        <StickyCartBar hidden={onCheckout} />
        <WhatsAppFab />
        <CartDrawer />
      </StoreContext.Provider>
    </LangContext.Provider>
  );
}
