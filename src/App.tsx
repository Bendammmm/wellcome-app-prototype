import React, { useCallback, useEffect, useRef, useState } from 'react';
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
import { CouponPage } from './pages/Coupons/CouponPage';
import { YuuIdPage } from './pages/Me/YuuIdPage';
import { MyCardPage } from './pages/Me/MyCardPage';
import { HelpCenterPage } from './pages/Me/HelpCenterPage';
import { OrderListPage } from './pages/Orders/OrderListPage';
import { OrderDetailPage } from './pages/Orders/OrderDetailPage';
import { InStorePage } from './pages/InStore/InStorePage';
import { ShoppingListPage } from './pages/InStore/ShoppingListPage';
import { RefundRequestPage } from './pages/Refund/RefundRequestPage';
import { RefundSuccessPage } from './pages/Refund/RefundSuccessPage';
import { FeedbackPage } from './pages/Feedback/FeedbackPage';
import { PreOrderPage } from './pages/PreOrder/PreOrderPage';
import { OliversPage } from './pages/PreOrder/OliversPage';
import { FreshPreOrderPage } from './pages/PreOrder/FreshPreOrderPage';
import { CollectionLandingPage } from './pages/Landing/CollectionLandingPage';
import { CouponLandingPage } from './pages/Landing/CouponLandingPage';
import { RecipesListPage } from './pages/Recipes/RecipesListPage';
import { RecipesDetailPage } from './pages/Recipes/RecipesDetailPage';
import { UIKitPage } from './pages/UIKit/UIKitPage';
import { SplashPage } from './pages/Auth/SplashPage';
import { LoginPage } from './pages/Auth/LoginPage';
import { FulfillmentSheet } from './components/shared/FulfillmentSheet';
import { ThemeSwitcherPill } from './components/shared/ThemeSwitcherPill';
import { ToastBanner } from './components/shared/ToastBanner';
import { CartFlyOverlay } from './components/shared/CartFlyOverlay';
import { DirectorDock } from './components/director/DirectorDock';
import { SplitCompareStage } from './components/director/SplitCompareStage';
import {
  ViewportProvider,
  type CompareAxis,
} from './components/director/ViewportContext';
import { useAppStore } from './store/useAppStore';
import { getThemeTokens } from './theme/themeConfig';
import { setUrlViewFlags, useUrlViewFlags } from './router/useUrlSync';
import { useIosElasticScroll } from './hooks/useIosElasticScroll';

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
    case 'coupons':
      return <CouponPage mode="account" />;
    case 'coupon-select':
      return <CouponPage mode="select" />;
    case 'coupon-expired':
      return <CouponPage mode="expired" />;
    case 'yuu-id':
      return <YuuIdPage />;
    case 'my-card':
      return <MyCardPage />;
    case 'help-center':
      return <HelpCenterPage />;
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
    case 'olivers':
      return <OliversPage />;
    case 'fresh-preorder':
      return <FreshPreOrderPage />;
    case 'collection':
      return <CollectionLandingPage />;
    case 'coupon-landing':
      return <CouponLandingPage />;
    case 'recipes-list':
      return isMp ? <RecipesListPage /> : <SearchPage />;
    case 'recipes-detail':
      return isMp ? <RecipesDetailPage /> : <SearchPage />;
    case 'ui-kit':
      return <UIKitPage />;
    default:
      return isMp ? <MpHomePage /> : <HomePage />;
  }
}

function getIsDesktopViewport(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return true;
  return window.matchMedia('(min-width: 1024px)').matches;
}

function isEditableElement(el: Element | null): boolean {
  if (!el) return false;
  const tag = el.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return (el as HTMLElement).isContentEditable === true;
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
  const brand = useAppStore((s) => s.brand);
  const variant = useAppStore((s) => s.variant);
  const lang = useAppStore((s) => s.lang);
  const appTheme = useAppStore((s) => s.appTheme);
  const t = getThemeTokens(brand, variant, lang);

  const urlFlags = useUrlViewFlags();
  const [dockOpen, setDockOpen] = useState<boolean>(() => !urlFlags.clean);
  const [compareAxis, setCompareAxis] = useState<CompareAxis>('variant');
  const [syncScroll, setSyncScroll] = useState<boolean>(true);
  const [isDesktop, setIsDesktop] = useState<boolean>(getIsDesktopViewport);

  useIosElasticScroll();

  // Sync dock initial/popstate visibility with ?clean=1 URL flag
  useEffect(() => {
    setDockOpen(!urlFlags.clean);
  }, [urlFlags.clean]);

  // Track desktop lg (>= 1024px) viewport for SplitCompareStage eligibility
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Desktop keyboard shortcut: press `H` (outside form inputs) to toggle DirectorDock
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      if (e.key !== 'h' && e.key !== 'H') return;
      if (isEditableElement(document.activeElement)) return;
      if (!getIsDesktopViewport()) return;
      e.preventDefault();
      setDockOpen((prev) => !prev);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleToggleCompare = useCallback((enabled: boolean) => {
    setUrlViewFlags({ compare: enabled });
  }, []);

  const isSplitActive = isDesktop && urlFlags.compare;

  // Brand isolation guard: recipes are strictly MP-exclusive; redirect to 'search' if brand switches to WE
  useEffect(() => {
    if (
      !isSplitActive &&
      brand === 'we' &&
      (activePage === 'recipes-list' || activePage === 'recipes-detail')
    ) {
      navigate('search');
    }
  }, [brand, activePage, isSplitActive, navigate]);

  // Clean up dual-layer transition stage after iOS duration completes and restore scroll position
  useEffect(() => {
    if (navTransition === 'none') return;
    const duration =
      navTransition === 'tab' ? 170 : navTransition === 'modal-dismiss' ? 350 : 390;
    const timer = window.setTimeout(() => {
      clearNavTransition();
      if (!isSplitActive) {
        window.requestAnimationFrame(() => {
          window.scrollTo({
            top: restoreScrollY,
            behavior: 'instant' as ScrollBehavior,
          });
        });
      }
    }, duration);
    return () => window.clearTimeout(timer);
  }, [navTransition, navTransitionKey, restoreScrollY, clearNavTransition, isSplitActive]);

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

  const renderPhoneStage = (isMp: boolean, canvasBg: string): React.ReactNode => {
    if (isDualLayer && prevRouteSnapshot) {
      return (
        <div key={navTransitionKey} className="ios-nav-stage">
          {navTransition === 'push' && (
            <>
              {/* Outgoing previous page: parallax -30% + dim scrim */}
              <div
                aria-hidden="true"
                className="ios-nav-layer ios-push-out pointer-events-none"
                style={{ backgroundColor: canvasBg }}
              >
                <div style={{ marginTop: -prevRouteSnapshot.scrollY }}>
                  {renderPage(prevRouteSnapshot.page, isMp)}
                </div>
                <div className="absolute inset-0 bg-black ios-nav-scrim-in pointer-events-none" />
              </div>
              {/* Incoming secondary page: slides in from right */}
              <div
                className="ios-nav-layer ios-push-in ios-nav-edge-shadow"
                style={{ backgroundColor: canvasBg }}
              >
                {renderPage(activePage, isMp)}
              </div>
            </>
          )}

          {navTransition === 'pop' && (
            <>
              {/* Incoming previous page: parallax returns -30% -> 0 + scrim clears */}
              <div
                className="ios-nav-layer ios-pop-in"
                style={{ backgroundColor: canvasBg }}
              >
                <div style={{ marginTop: -restoreScrollY }}>
                  {renderPage(activePage, isMp)}
                </div>
                <div className="absolute inset-0 bg-black ios-nav-scrim-out pointer-events-none" />
              </div>
              {/* Outgoing secondary page: slides out to right */}
              <div
                aria-hidden="true"
                className="ios-nav-layer ios-pop-out ios-nav-edge-shadow pointer-events-none"
                style={{ backgroundColor: canvasBg }}
              >
                <div style={{ marginTop: -prevRouteSnapshot.scrollY }}>
                  {renderPage(prevRouteSnapshot.page, isMp)}
                </div>
              </div>
            </>
          )}

          {navTransition === 'modal' && (
            <>
              <div
                aria-hidden="true"
                className="ios-nav-layer ios-modal-bg-in pointer-events-none"
                style={{ backgroundColor: canvasBg }}
              >
                <div style={{ marginTop: -prevRouteSnapshot.scrollY }}>
                  {renderPage(prevRouteSnapshot.page, isMp)}
                </div>
              </div>
              <div
                className="ios-nav-layer ios-modal-in shadow-2xl"
                style={{ backgroundColor: canvasBg }}
              >
                {renderPage(activePage, isMp)}
              </div>
            </>
          )}

          {navTransition === 'modal-dismiss' && (
            <>
              <div
                className="ios-nav-layer ios-modal-bg-out"
                style={{ backgroundColor: canvasBg }}
              >
                <div style={{ marginTop: -restoreScrollY }}>
                  {renderPage(activePage, isMp)}
                </div>
              </div>
              <div
                aria-hidden="true"
                className="ios-nav-layer ios-modal-out shadow-2xl pointer-events-none"
                style={{ backgroundColor: canvasBg }}
              >
                <div style={{ marginTop: -prevRouteSnapshot.scrollY }}>
                  {renderPage(prevRouteSnapshot.page, isMp)}
                </div>
              </div>
            </>
          )}
        </div>
      );
    }

    if (navTransition === 'tab') {
      return (
        <div key={navTransitionKey} className="ios-tab-fade">
          {renderPage(activePage, isMp)}
        </div>
      );
    }

    return renderPage(activePage, isMp);
  };

  return (
    <div className="app-viewport-outer">
      {/* Desktop Presentation Director Dock (both WE & MP; hidden on mobile & ?clean=1) */}
      <DirectorDock
        dockOpen={dockOpen}
        onSetDockOpen={setDockOpen}
        compareMode={urlFlags.compare}
        onToggleCompare={handleToggleCompare}
        compareAxis={compareAxis}
        onChangeCompareAxis={setCompareAxis}
        syncScroll={syncScroll}
        onToggleSyncScroll={setSyncScroll}
      />

      {isSplitActive ? (
        <SplitCompareStage
          compareAxis={compareAxis}
          syncScroll={syncScroll}
          dockOpen={dockOpen}
          onChangeCompareAxis={setCompareAxis}
          onToggleSyncScroll={setSyncScroll}
          renderPhoneContent={renderPhoneStage}
        />
      ) : (
        <ViewportProvider value={null}>
          {/* Single 393px Mobile App Shell */}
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
            {renderPhoneStage(t.isMp, t.canvasBg)}
            <ThemeSwitcherPill />
            <FulfillmentSheet />
            <ToastBanner />
          </main>
        </ViewportProvider>
      )}
      <CartFlyOverlay />
    </div>
  );
};

export default App;
