import React, { useEffect, useRef } from 'react';
import type { RoutePage } from './types';
import { HomePage } from './pages/Home/HomePage';
import { MpHomePage } from './pages/Home/MpHomePage';
import { PdpPage } from './pages/PDP/PdpPage';
import { CartPage } from './pages/Cart/CartPage';
import { SmartTipsPage } from './pages/Cart/SmartTipsPage';
import { CheckoutPage } from './pages/Checkout/CheckoutPage';
import { PaymentSuccessPage } from './pages/Checkout/PaymentSuccessPage';
import { SearchPage } from './pages/Search/SearchPage';
import { SearchResultsPage } from './pages/Search/SearchResultsPage';
import { CategoriesPage } from './pages/Categories/CategoriesPage';
import { MePage } from './pages/Me/MePage';
import { YuuIdPage } from './pages/Me/YuuIdPage';
import { OrderListPage } from './pages/Orders/OrderListPage';
import { OrderDetailPage } from './pages/Orders/OrderDetailPage';
import { InStorePage } from './pages/InStore/InStorePage';
import { ShoppingListPage } from './pages/InStore/ShoppingListPage';
import { RefundRequestPage } from './pages/Refund/RefundRequestPage';
import { RefundSuccessPage } from './pages/Refund/RefundSuccessPage';
import { FeedbackPage } from './pages/Feedback/FeedbackPage';
import { PreOrderPage } from './pages/PreOrder/PreOrderPage';
import { SplashPage } from './pages/Auth/SplashPage';
import { LoginPage } from './pages/Auth/LoginPage';
import { FulfillmentSheet } from './components/shared/FulfillmentSheet';
import { ThemeSwitcherPill } from './components/shared/ThemeSwitcherPill';
import { ToastBanner } from './components/shared/ToastBanner';
import { getTotalCartCount, useAppStore } from './store/useAppStore';
import { getThemeTokens } from './theme/themeConfig';

function renderPage(page: RoutePage, isMp: boolean): React.ReactNode {
  switch (page) {
    case 'splash':
      return <SplashPage />;
    case 'login':
      return <LoginPage />;
    case 'home':
      return isMp ? <MpHomePage /> : <HomePage />;
    case 'categories':
      return <CategoriesPage />;
    case 'search':
      return <SearchPage />;
    case 'search-results':
      return <SearchResultsPage />;
    case 'pdp':
      return <PdpPage />;
    case 'cart':
      return <CartPage />;
    case 'smart-tips':
      return <SmartTipsPage />;
    case 'checkout':
      return <CheckoutPage />;
    case 'payment-success':
      return <PaymentSuccessPage />;
    case 'me':
      return <MePage />;
    case 'yuu-id':
      return <YuuIdPage />;
    case 'order-list':
      return <OrderListPage />;
    case 'order-detail':
      return <OrderDetailPage />;
    case 'in-store':
      return <InStorePage />;
    case 'shopping-list':
      return <ShoppingListPage />;
    case 'refund':
      return <RefundRequestPage />;
    case 'refund-success':
      return <RefundSuccessPage />;
    case 'feedback':
      return <FeedbackPage />;
    case 'pre-order':
      return <PreOrderPage />;
    default:
      return isMp ? <MpHomePage /> : <HomePage />;
  }
}

export const App: React.FC = () => {
  const activePage = useAppStore((s) => s.activePage);
  const navigate = useAppStore((s) => s.navigate);
  const goBack = useAppStore((s) => s.goBack);
  const historyLength = useAppStore((s) => s.history.length);
  const navTransition = useAppStore((s) => s.navTransition);
  const navTransitionKey = useAppStore((s) => s.navTransitionKey);
  const prevRouteSnapshot = useAppStore((s) => s.prevRouteSnapshot);
  const restoreScrollY = useAppStore((s) => s.restoreScrollY);
  const clearNavTransition = useAppStore((s) => s.clearNavTransition);
  const fulfillmentMode = useAppStore((s) => s.fulfillmentMode);
  const openFulfillmentSheet = useAppStore((s) => s.openFulfillmentSheet);
  const resetToActiveSeed = useAppStore((s) => s.resetToActiveSeed);
  const cartCount = useAppStore((s) => getTotalCartCount(s.cartItems));
  const brand = useAppStore((s) => s.brand);
  const variant = useAppStore((s) => s.variant);
  const lang = useAppStore((s) => s.lang);
  const appTheme = useAppStore((s) => s.appTheme);
  const t = getThemeTokens(appTheme);

  // Clean up dual-layer transition stage after iOS duration completes and restore scroll position
  useEffect(() => {
    if (navTransition === 'none') return;
    const duration =
      navTransition === 'tab' ? 170 : navTransition === 'modal-dismiss' ? 350 : 390;
    const timer = window.setTimeout(() => {
      clearNavTransition();
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: restoreScrollY, behavior: 'instant' as ScrollBehavior });
      });
    }, duration);
    return () => window.clearTimeout(timer);
  }, [navTransition, navTransitionKey, restoreScrollY, clearNavTransition]);

  // Native iOS left-edge swipe-back gesture (touch starts within left 28px of shell)
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const handleShellTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    if (historyLength === 0 || navTransition !== 'none') return;
    const touch = e.touches[0];
    const rect = e.currentTarget.getBoundingClientRect();
    const localX = touch.clientX - rect.left;
    if (localX <= 28) {
      swipeStart.current = { x: touch.clientX, y: touch.clientY };
    } else {
      swipeStart.current = null;
    }
  };

  const handleShellTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    if (!swipeStart.current) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - swipeStart.current.x;
    const dy = Math.abs(touch.clientY - swipeStart.current.y);
    swipeStart.current = null;
    if (dx > 64 && dx > dy * 1.4) {
      goBack();
    }
  };

  const isDualLayer =
    prevRouteSnapshot !== null &&
    (navTransition === 'push' ||
      navTransition === 'pop' ||
      navTransition === 'modal' ||
      navTransition === 'modal-dismiss');

  return (
    <div className="app-viewport-outer">
      {/* Desktop-only preview helper sidebar (WE only; hidden on MP /mp & /mp-before) */}
      {!t.isMp && (
      <aside className="hidden lg:flex fixed left-6 top-6 max-h-[calc(100vh-48px)] overflow-y-auto flex-col gap-3 w-[230px] bg-white/95 backdrop-blur rounded-[16px] p-4 shadow-[0_8px_30px_rgba(0,0,0,0.08)] border border-black/5 z-40">
        <div>
          <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-[#E40032] bg-[#FFF0F2] px-2 py-0.5 rounded-full">
            Wellcome Prototype
          </span>
          <h2 className="text-[15px] font-bold text-[#1A1A1A] mt-1.5">
            393px Mobile Preview
          </h2>
          <p className="text-[11px] text-[#666666] leading-[16px] mt-0.5">
            Open this URL on iPhone/Android &amp; &ldquo;Add to Home Screen&rdquo; for fullscreen app feel.
          </p>
        </div>

        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold text-[#858585]">Quick Jump</p>
          {(
            [
              { id: 'splash', label: 'Splash Screen' },
              { id: 'login', label: 'Login / Sign up' },
              { id: 'home', label: 'Home (Immersive)' },
              { id: 'categories', label: 'Categories (分类)' },
              { id: 'search', label: 'Search Entry' },
              { id: 'search-results', label: 'Search Results (Milk)' },
              { id: 'pdp', label: 'PDP (Case Deal Wine)' },
              { id: 'cart', label: `Cart (${cartCount})` },
              { id: 'smart-tips', label: 'Smart Tips (凑单页)' },
              { id: 'checkout', label: 'Checkout' },
              { id: 'payment-success', label: 'Payment Result' },
              { id: 'me', label: 'Me (个人中心)' },
              { id: 'yuu-id', label: 'yuu ID (会员码)' },
              { id: 'order-list', label: 'Order List (订单列表)' },
              { id: 'order-detail', label: 'Order Detail (订单详情)' },
              { id: 'in-store', label: 'In-Store (WESTWOOD)' },
              { id: 'shopping-list', label: 'Shopping List' },
              { id: 'refund', label: 'Request Refund' },
              { id: 'refund-success', label: 'Refund Details' },
              { id: 'feedback', label: 'Order Feedback' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id, item.id === 'pdp' ? 'belena-shiraz' : undefined)}
              className={`w-full text-left px-3 py-2 rounded-[8px] text-[12px] font-semibold transition-colors ${
                activePage === item.id
                  ? 'bg-[#E40032] text-white'
                  : 'bg-[#F5F5F5] text-[#3D3D3D] hover:bg-[#EAEAEA]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="pt-2 border-t border-[#EFEFEF] space-y-2">
          <p className="text-[11px] font-semibold text-[#858585]">Fulfillment Mode</p>
          <button
            type="button"
            onClick={openFulfillmentSheet}
            className="w-full px-3 py-2 rounded-[8px] border border-[#E0E0E0] text-[12px] font-medium text-[#1A1A1A] hover:bg-[#FAFAFA] text-left"
          >
            {fulfillmentMode === 'delivery'
              ? '🚚 Delivery ($200/$500/$800)'
              : '🛍️ Click & Collect ($50/$200/$800)'}
          </button>
          <button
            type="button"
            onClick={resetToActiveSeed}
            className="w-full px-3 py-1.5 rounded-[8px] text-[11px] font-medium text-[#666666] hover:bg-[#F5F5F5]"
          >
            Reset Demo Scenario
          </button>
        </div>
      </aside>
      )}

      {/* Main 393px Mobile App Shell */}
      <main
        data-brand={brand}
        data-variant={variant}
        data-lang={lang}
        data-theme={appTheme}
        className="app-viewport-shell"
        style={{ backgroundColor: t.canvasBg }}
        onTouchStart={handleShellTouchStart}
        onTouchEnd={handleShellTouchEnd}
      >
        {isDualLayer && prevRouteSnapshot ? (
          <div key={navTransitionKey} className="ios-nav-stage">
            {navTransition === 'push' && (
              <>
                {/* Outgoing previous page: parallax -30% + dim scrim */}
                <div
                  className="ios-nav-layer ios-push-out pointer-events-none"
                  style={{ backgroundColor: t.canvasBg }}
                >
                  <div style={{ marginTop: -prevRouteSnapshot.scrollY }}>
                    {renderPage(prevRouteSnapshot.page, t.isMp)}
                  </div>
                  <div className="absolute inset-0 bg-black ios-nav-scrim-in pointer-events-none" />
                </div>
                {/* Incoming secondary page: slides in from right */}
                <div
                  className="ios-nav-layer ios-push-in ios-nav-edge-shadow"
                  style={{ backgroundColor: t.canvasBg }}
                >
                  {renderPage(activePage, t.isMp)}
                </div>
              </>
            )}

            {navTransition === 'pop' && (
              <>
                {/* Incoming previous page: parallax returns -30% -> 0 + scrim clears */}
                <div
                  className="ios-nav-layer ios-pop-in"
                  style={{ backgroundColor: t.canvasBg }}
                >
                  <div style={{ marginTop: -restoreScrollY }}>
                    {renderPage(activePage, t.isMp)}
                  </div>
                  <div className="absolute inset-0 bg-black ios-nav-scrim-out pointer-events-none" />
                </div>
                {/* Outgoing secondary page: slides out to right */}
                <div
                  className="ios-nav-layer ios-pop-out ios-nav-edge-shadow pointer-events-none"
                  style={{ backgroundColor: t.canvasBg }}
                >
                  <div style={{ marginTop: -prevRouteSnapshot.scrollY }}>
                    {renderPage(prevRouteSnapshot.page, t.isMp)}
                  </div>
                </div>
              </>
            )}

            {navTransition === 'modal' && (
              <>
                <div
                  className="ios-nav-layer ios-modal-bg-in pointer-events-none"
                  style={{ backgroundColor: t.canvasBg }}
                >
                  <div style={{ marginTop: -prevRouteSnapshot.scrollY }}>
                    {renderPage(prevRouteSnapshot.page, t.isMp)}
                  </div>
                </div>
                <div
                  className="ios-nav-layer ios-modal-in shadow-2xl"
                  style={{ backgroundColor: t.canvasBg }}
                >
                  {renderPage(activePage, t.isMp)}
                </div>
              </>
            )}

            {navTransition === 'modal-dismiss' && (
              <>
                <div
                  className="ios-nav-layer ios-modal-bg-out"
                  style={{ backgroundColor: t.canvasBg }}
                >
                  <div style={{ marginTop: -restoreScrollY }}>
                    {renderPage(activePage, t.isMp)}
                  </div>
                </div>
                <div
                  className="ios-nav-layer ios-modal-out shadow-2xl pointer-events-none"
                  style={{ backgroundColor: t.canvasBg }}
                >
                  <div style={{ marginTop: -prevRouteSnapshot.scrollY }}>
                    {renderPage(prevRouteSnapshot.page, t.isMp)}
                  </div>
                </div>
              </>
            )}
          </div>
        ) : navTransition === 'tab' ? (
          <div key={navTransitionKey} className="ios-tab-fade">
            {renderPage(activePage, t.isMp)}
          </div>
        ) : (
          renderPage(activePage, t.isMp)
        )}

        <ThemeSwitcherPill />
        <FulfillmentSheet />
        <ToastBanner />
      </main>
    </div>
  );
};

export default App;
