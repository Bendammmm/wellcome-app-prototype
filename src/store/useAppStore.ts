import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  AppLang,
  AppTheme,
  AuthUser,
  BrandId,
  CartItem,
  CartPromoEvaluation,
  CollectionLandingId,
  Coupon,
  DesignVariant,
  FeedbackRecord,
  FulfillmentMode,
  OrderLineItem,
  OrderRecord,
  PromoGroupId,
  RefundLineItem,
  RefundRecord,
  RoutePage,
  SeedPresetId,
  ShoppingListItem,
  UserProfile,
} from '../types';
import {
  DELIVERY_ADDRESSES,
  PICKUP_STORES,
  getEffectiveItemMeta,
  getProductById,
} from '../data/catalog';
import { evaluateCartPromotions } from '../data/promotions';
import { getRecipeById } from '../data/recipes';
import { SEED_PRESETS, cloneSeedSnapshot } from '../data/seeds';

export interface ThresholdConfig {
  minOrder: number;       // Delivery: 200, C&C: 50
  freeFeeAt: number;      // Delivery: 500, C&C: 200
  bonusRewardAt: number;  // Both: 800 (12% off)
  baseFee: number;        // Delivery: 50, C&C: 20
}

export const THRESHOLD_CONFIG: Record<FulfillmentMode, ThresholdConfig> = {
  delivery: {
    minOrder: 200,
    freeFeeAt: 500,
    bonusRewardAt: 800,
    baseFee: 50,
  },
  click_and_collect: {
    minOrder: 50,
    freeFeeAt: 200,
    bonusRewardAt: 800,
    baseFee: 20,
  },
};

export interface PricingSummary {
  config: ThresholdConfig;
  selectedCount: number;
  totalUnits: number;
  rawSubtotal: number;
  promoDiscount: number;
  tier12Discount: number;
  couponDiscount: number;
  subtotalAfterPromo: number;
  deliveryFee: number;
  freeDeliverySaved: number;
  packagingFee: number;
  finalTotal: number;
  totalSaved: number;
  meetsMinimum: boolean;
  hasFreeDelivery: boolean;
  hasMaxReward: boolean;
  progressPercent: number; // 0 to 100 across 3 milestones (node1=25%, node2=62.5%, node3=100%)
  yuuPoints: number;
  stamps: number;
  hasExtraLeadTimeSelected: boolean;
  earliestDateLabel: string;
  promoEvaluation?: CartPromoEvaluation;
}

export interface ToastMessage {
  id: number;
  text: string;
  undoLabel?: string;
  onUndo?: () => void;
}

export interface ActiveOrderContext {
  id: string;
  title: string;
  fulfillment: 'delivery' | 'click_and_collect' | 'instore';
  status: string;
  total: number;
  itemCount: number;
}

export interface SubmitRefundPayload {
  reasonSummary: string;
  issueDetails: string;
  items: RefundLineItem[];
  itemSubtotal: number;
  packagingFee: number;
  pickupServiceFee: number;
  totalRefund: number;
}

export interface SubmitFeedbackPayload {
  overallRating: number;
  deliveryRating: number;
  packingRating: number;
  tags: string[];
  comment: string;
  anonymous?: boolean;
  productRatings?: {
    productId: string;
    rating: number;
    tags: string[];
    comment: string;
  }[];
}

export type NavTransitionType = 'none' | 'push' | 'pop' | 'tab' | 'modal' | 'modal-dismiss';

export interface RouteSnapshot {
  page: RoutePage;
  productId?: string;
  scrollY: number;
}

export function computeAppTheme(
  brand: BrandId,
  _variant: DesignVariant,
  lang: AppLang
): AppTheme {
  if (brand === 'we') return 'we';
  return lang === 'tc' ? 'mp-opt1-tc' : 'mp-opt1';
}

export function parseAppTheme(theme: AppTheme): {
  brand: BrandId;
  variant: DesignVariant;
  lang: AppLang;
} {
  switch (theme) {
    case 'we':
      return { brand: 'we', variant: 'proposal', lang: 'en' };
    case 'mp-before':
      return { brand: 'mp', variant: 'proposal', lang: 'en' };
    case 'mp-before-tc':
    case 'mp-opt1-tc':
      return { brand: 'mp', variant: 'proposal', lang: 'tc' };
    case 'mp-opt1':
    default:
      return { brand: 'mp', variant: 'proposal', lang: 'en' };
  }
}

function toActiveOrderContext(order: OrderRecord): ActiveOrderContext {
  return {
    id: order.id,
    title: order.title,
    fulfillment: order.channel === 'instore' ? 'instore' : order.fulfillmentMode,
    status: order.status,
    total: order.total,
    itemCount: order.itemCount,
  };
}

function formatNowDateTime(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

interface AppState {
  // Orthogonal Theme Triplet + Backward-compatible AppTheme
  brand: BrandId;
  variant: DesignVariant;
  lang: AppLang;
  appTheme: AppTheme;
  setBrand: (brand: BrandId) => void;
  setVariant: (variant: DesignVariant) => void;
  setLang: (lang: AppLang) => void;
  setThemeTriplet: (next: {
    brand?: BrandId;
    variant?: DesignVariant;
    lang?: AppLang;
  }) => void;
  setAppTheme: (theme: AppTheme) => void;

  // Flow & Scenario Seeds
  activeFlowId: string | null;
  setActiveFlowId: (flowId: string | null) => void;
  activeSeedId: SeedPresetId;
  loadSeedPreset: (seedId: SeedPresetId, silent?: boolean) => void;
  resetToActiveSeed: () => void;

  // Routing & iOS Native Transition State
  activePage: RoutePage;
  activeProductId: string;
  activeRecipeId: string;
  activeCollectionId: CollectionLandingId;
  activeLandingCouponId: string;
  orderListInitialTab: 'All' | 'To Pay' | 'To Ship' | 'To Receive' | 'To Review';
  activePromoGroupFilter: PromoGroupId | null;
  activeOrderId: string | null;
  activeRefundCaseNumber: string | null;
  activeOrderContext: ActiveOrderContext | null;
  setActiveOrderContext: (ctx: ActiveOrderContext | null) => void;
  history: { page: RoutePage; productId?: string; scrollY?: number }[];
  navTransition: NavTransitionType;
  navTransitionKey: number;
  prevRouteSnapshot: RouteSnapshot | null;
  restoreScrollY: number;
  clearNavTransition: () => void;

  // Fulfillment
  fulfillmentMode: FulfillmentMode;
  selectedAddressId: string;
  selectedStoreId: string;
  fulfillmentSheetOpen: boolean;

  // Cart & Commerce
  cartItems: CartItem[];
  coupons: Coupon[];
  selectedCouponIds: string[];
  appliedPromoCode: string | null;
  promoCodeDiscount: number;
  wishlistIds: string[];
  redeemVisible: boolean; // Configurable per Figma sticky note 8025:103687

  // Relational Entities
  userProfile: UserProfile;
  orders: OrderRecord[];
  refunds: RefundRecord[];
  feedbacks: FeedbackRecord[];
  shoppingList: ShoppingListItem[];

  // Transient UI
  toast: ToastMessage | null;

  // Search
  searchQuery: string;
  searchHistory: string[];

  // Auth
  authUser: AuthUser | null;

  // Navigation actions
  navigate: (page: RoutePage, productId?: string) => void;
  goBack: () => void;
  openRecipeDetail: (recipeId: string) => void;
  openCollection: (collectionId: CollectionLandingId) => void;
  openCouponLanding: (couponId: string) => void;
  openOrderListTab: (tab: 'All' | 'To Pay' | 'To Ship' | 'To Receive' | 'To Review') => void;
  addAllRecipeItemsToCart: (recipeId: string) => number;
  setActivePromoGroupFilter: (promoGroupId: PromoGroupId | null) => void;
  openSmartTipsForPromo: (promoGroupId: PromoGroupId | null) => void;
  openOrderDetail: (orderId: string) => void;
  openRefundForOrder: (orderId: string) => void;
  openRefundDetail: (caseNumber: string) => void;
  openFeedbackForOrder: (orderId: string) => void;

  // Fulfillment actions
  openFulfillmentSheet: () => void;
  closeFulfillmentSheet: () => void;
  setFulfillment: (mode: FulfillmentMode, addressId?: string, storeId?: string) => void;

  // Cart actions
  addToCart: (productId: string, qty?: number, variantId?: string, silent?: boolean) => void;
  setCartItemQty: (key: string, qty: number) => void;
  removeCartItem: (key: string, allowUndo?: boolean) => void;
  toggleItemSelected: (key: string) => void;
  toggleSelectAll: () => void;
  removeSelectedItems: () => void;
  deselectExtraLeadTimeItems: () => void;
  clearCart: () => void;
  resetDemoCart: () => void;

  // Promos & Wishlist
  claimCoupon: (couponId: string) => void;
  toggleSelectCoupon: (couponId: string) => void;
  redeemPromoCouponCode: (rawCode: string, autoSelectIfEligible?: boolean) => boolean;
  applyPromoCode: (code: string) => boolean;
  removePromoCode: () => void;
  toggleWishlist: (productId: string) => void;
  setRedeemVisible: (visible: boolean) => void;

  // Relational Transaction & After-sales Actions
  submitMockOrder: (options?: {
    deliverySlot?: string;
    paymentMethod?: string;
    remarks?: string;
    outOfStockPreference?: string;
    extraDiscount?: number;
  }) => OrderRecord;
  submitRefundRequest: (orderId: string, payload: SubmitRefundPayload) => RefundRecord;
  submitOrderFeedback: (orderId: string, payload: SubmitFeedbackPayload) => FeedbackRecord;

  // In-Store Shopping List Actions
  toggleShoppingListItem: (id: string) => void;
  setShoppingListItemQty: (id: string, qty: number) => void;
  addProductToShoppingList: (productId: string, qty?: number) => void;
  moveCheckedShoppingListToCart: () => number;

  // Toast
  showToast: (text: string, undoLabel?: string, onUndo?: () => void) => void;
  dismissToast: () => void;

  // Search actions
  setSearchQuery: (query: string) => void;
  submitSearch: (query: string) => void;
  clearSearchHistory: () => void;

  // Auth actions
  signIn: (user: Omit<AuthUser, 'signedInAt'>) => void;
  signOut: () => void;
}

export interface CouponUsabilityResult {
  usable: boolean;
  reasonEn?: string;
  reasonTc?: string;
}

export function evaluateCouponUsability(
  coupon: Coupon,
  subtotalAfterPromo: number,
  fulfillmentMode: FulfillmentMode
): CouponUsabilityResult {
  if (coupon.expired) {
    return {
      usable: false,
      reasonEn: 'This coupon has expired',
      reasonTc: '此優惠券已過期',
    };
  }
  if (!coupon.claimed) {
    return {
      usable: false,
      reasonEn: 'Claim this coupon before use',
      reasonTc: '請先領取此優惠券',
    };
  }
  const channels =
    coupon.channels && coupon.channels.length > 0 ? coupon.channels : ['online'];
  if (!channels.includes('online')) {
    return {
      usable: false,
      reasonEn: 'Valid for in-store purchases only',
      reasonTc: '只適用於門市消費',
    };
  }
  if (
    coupon.fulfillmentRestriction &&
    coupon.fulfillmentRestriction !== fulfillmentMode
  ) {
    const isDeliveryOnly = coupon.fulfillmentRestriction === 'delivery';
    return {
      usable: false,
      reasonEn: isDeliveryOnly
        ? 'Valid for Home Delivery orders only'
        : 'Valid for Click & Collect orders only',
      reasonTc: isDeliveryOnly
        ? '只適用於送貨上門訂單'
        : '只適用於網購店取訂單',
    };
  }
  if (subtotalAfterPromo <= 0) {
    return {
      usable: false,
      reasonEn: `Select items totaling $${coupon.minSpend.toFixed(2)} or more to use this coupon`,
      reasonTc: `請選擇滿 $${coupon.minSpend.toFixed(2)} 之貨品以使用此優惠券`,
    };
  }
  if (subtotalAfterPromo + 1e-6 < coupon.minSpend) {
    const shortfall = Math.max(0, coupon.minSpend - subtotalAfterPromo).toFixed(2);
    return {
      usable: false,
      reasonEn: `Spend $${shortfall} more to use this coupon`,
      reasonTc: `再買 $${shortfall} 即可使用此優惠券`,
    };
  }
  return { usable: true };
}

export function computePricingSummary(
  cartItems: CartItem[],
  fulfillmentMode: FulfillmentMode,
  promoCodeDiscount: number,
  coupons: Coupon[] = [],
  selectedCouponIds: string[] = []
): PricingSummary {
  const config = THRESHOLD_CONFIG[fulfillmentMode];
  const selectedItems = cartItems.filter((item) => item.selected && item.qty > 0);
  const selectedCount = selectedItems.length;
  const totalUnits = selectedItems.reduce((sum, i) => sum + i.qty, 0);

  let rawSubtotal = 0;
  let originalCompareTotal = 0;
  let hasExtraLeadTimeSelected = false;

  for (const item of selectedItems) {
    const meta = getEffectiveItemMeta(item.productId, item.variantId);
    const lineRaw = meta.price * item.qty;
    rawSubtotal += lineRaw;
    originalCompareTotal += (meta.originalPrice ?? meta.price) * item.qty;
    if (meta.isExtraLeadTime) {
      hasExtraLeadTimeSelected = true;
    }
  }

  const promoEvaluation = evaluateCartPromotions(cartItems);
  const promoDiscount = promoEvaluation.totalPromoDiscount;

  const subtotalAfterPromo = Math.max(0, Number((rawSubtotal - promoDiscount).toFixed(2)));
  const meetsMinimum = subtotalAfterPromo >= config.minOrder;
  const hasFreeDelivery = subtotalAfterPromo >= config.freeFeeAt;
  const hasMaxReward = subtotalAfterPromo >= config.bonusRewardAt;

  const tier12Discount = hasMaxReward ? Number((subtotalAfterPromo * 0.12).toFixed(2)) : 0;

  let selectedTicketsDiscount = 0;
  if (subtotalAfterPromo > 0 && selectedCouponIds.length > 0 && coupons.length > 0) {
    for (const couponId of selectedCouponIds) {
      const matched = coupons.find((c) => c.id === couponId);
      if (
        matched &&
        evaluateCouponUsability(matched, subtotalAfterPromo, fulfillmentMode).usable
      ) {
        selectedTicketsDiscount += matched.amount;
      }
    }
  }

  const rawCouponTotal = promoCodeDiscount + selectedTicketsDiscount;
  const couponDiscount =
    subtotalAfterPromo > 0 ? Math.min(rawCouponTotal, subtotalAfterPromo) : 0;

  const deliveryFee =
    subtotalAfterPromo === 0 || hasFreeDelivery ? 0 : config.baseFee;
  const freeDeliverySaved = subtotalAfterPromo > 0 && hasFreeDelivery ? config.baseFee : 0;
  const packagingFee = subtotalAfterPromo > 0 ? 2 : 0;

  const finalTotal = Math.max(
    0,
    Number(
      (
        subtotalAfterPromo -
        tier12Discount -
        couponDiscount +
        deliveryFee
      ).toFixed(2)
    )
  );

  const retailMarkdownSaved = Math.max(0, originalCompareTotal - rawSubtotal);
  const totalSaved = Number(
    (retailMarkdownSaved + promoDiscount + tier12Discount + couponDiscount + freeDeliverySaved).toFixed(2)
  );

  // Compute piecewise progress bar matching Figma's 3 visually spaced nodes (25%, 62.5%, 100%)
  let progressPercent = 0;
  if (subtotalAfterPromo <= 0) {
    progressPercent = 0;
  } else if (subtotalAfterPromo < config.minOrder) {
    progressPercent = (subtotalAfterPromo / config.minOrder) * 25;
  } else if (subtotalAfterPromo < config.freeFeeAt) {
    progressPercent =
      25 +
      ((subtotalAfterPromo - config.minOrder) / (config.freeFeeAt - config.minOrder)) * 37.5;
  } else if (subtotalAfterPromo < config.bonusRewardAt) {
    progressPercent =
      62.5 +
      ((subtotalAfterPromo - config.freeFeeAt) / (config.bonusRewardAt - config.freeFeeAt)) * 37.5;
  } else {
    progressPercent = 100;
  }

  return {
    config,
    selectedCount,
    totalUnits,
    rawSubtotal,
    promoDiscount,
    tier12Discount,
    couponDiscount,
    subtotalAfterPromo,
    deliveryFee,
    freeDeliverySaved,
    packagingFee,
    finalTotal,
    totalSaved,
    meetsMinimum,
    hasFreeDelivery,
    hasMaxReward,
    progressPercent: Math.min(100, Math.max(0, progressPercent)),
    yuuPoints: Math.round(finalTotal / 10),
    stamps: Math.floor(finalTotal / 100),
    hasExtraLeadTimeSelected,
    earliestDateLabel: hasExtraLeadTimeSelected ? '15 Jun 18:00' : '12 Jun 14:00',
    promoEvaluation,
  };
}

let toastTimer: ReturnType<typeof setTimeout> | null = null;

const ROOT_TAB_PAGES = new Set<RoutePage>([
  'home',
  'categories',
  'yuu-id',
  'cart',
  'me',
]);

const LOCKED_BRAND = (
  import.meta as unknown as { env?: Record<string, string | undefined> }
).env?.VITE_BRAND_ONLY?.toLowerCase();

function getInitialThemeFromUrl(): AppTheme {
  if (LOCKED_BRAND === 'we') return 'we';
  if (typeof window === 'undefined') return LOCKED_BRAND === 'mp' ? 'mp-opt1' : 'we';
  const pathname = window.location.pathname.toLowerCase();
  if (LOCKED_BRAND === 'mp') {
    if (pathname.startsWith('/mp-before-tc') || pathname.startsWith('/mp-tc')) {
      return 'mp-opt1-tc';
    }
    return 'mp-opt1';
  }
  if (pathname.startsWith('/wellcome-hk')) return 'we';
  if (pathname.startsWith('/mp-before-tc') || pathname.startsWith('/mp-tc')) {
    return 'mp-opt1-tc';
  }
  if (pathname.startsWith('/mp')) return 'mp-opt1';
  return 'mp-opt1';
}

function syncBrowserThemeMeta(theme: AppTheme) {
  if (typeof window === 'undefined') return;
  document.title =
    theme === 'we' ? 'Wellcome App Prototype' : 'Market Place App Prototype';
  const targetPath =
    theme === 'we'
      ? LOCKED_BRAND === 'we'
        ? '/'
        : '/wellcome-hk'
      : theme === 'mp-opt1-tc' || theme === 'mp-before-tc'
        ? '/mp-tc'
        : '/mp';
  const url = new URL(window.location.href);
  url.pathname = targetPath;
  url.searchParams.delete('theme');
  url.searchParams.delete('brand');
  url.searchParams.delete('variant');
  window.history.replaceState({}, '', url.toString());
}

const INITIAL_APP_THEME = getInitialThemeFromUrl();
const INITIAL_TRIPLET = parseAppTheme(INITIAL_APP_THEME);
const INITIAL_SEED = cloneSeedSnapshot('default');

if (typeof document !== 'undefined') {
  document.title =
    INITIAL_APP_THEME === 'we'
      ? 'Wellcome App Prototype'
      : 'Market Place App Prototype';
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      brand: INITIAL_TRIPLET.brand,
      variant: 'proposal' as DesignVariant,
      lang: INITIAL_TRIPLET.lang,
      appTheme: INITIAL_APP_THEME,

      setBrand: (brand) => {
        const s = get();
        const nextTheme = computeAppTheme(brand, 'proposal', s.lang);
        set({
          brand,
          variant: 'proposal',
          appTheme: nextTheme,
        });
        syncBrowserThemeMeta(nextTheme);
      },

      setVariant: (_variant) => {
        const s = get();
        const nextTheme = computeAppTheme(s.brand, 'proposal', s.lang);
        set({
          variant: 'proposal',
          appTheme: nextTheme,
        });
        syncBrowserThemeMeta(nextTheme);
      },

      setLang: (lang) => {
        const s = get();
        const nextTheme = computeAppTheme(s.brand, 'proposal', lang);
        set({
          lang,
          variant: 'proposal',
          appTheme: nextTheme,
        });
        syncBrowserThemeMeta(nextTheme);
      },

      setThemeTriplet: (next) => {
        const s = get();
        const brand = next.brand ?? s.brand;
        const lang = next.lang ?? s.lang;
        const nextTheme = computeAppTheme(brand, 'proposal', lang);
        set({
          brand,
          variant: 'proposal',
          lang,
          appTheme: nextTheme,
        });
        syncBrowserThemeMeta(nextTheme);
      },

      setAppTheme: (theme) => {
        const s = get();
        const parsed = parseAppTheme(theme);
        const nextLang = theme === 'we' ? s.lang : parsed.lang;
        const normalizedTheme = computeAppTheme(parsed.brand, 'proposal', nextLang);
        set({
          brand: parsed.brand,
          variant: 'proposal',
          lang: nextLang,
          appTheme: normalizedTheme,
        });
        syncBrowserThemeMeta(normalizedTheme);
      },

      activeFlowId: null,
      setActiveFlowId: (flowId) => set({ activeFlowId: flowId }),

      activeSeedId: 'default',
      loadSeedPreset: (seedId, silent = false) => {
        const snap = cloneSeedSnapshot(seedId);
        const firstOrder = snap.orders.find((o) => o.id === snap.activeOrderId) ?? snap.orders[0] ?? null;
        set({
          activeSeedId: seedId,
          authUser: snap.authUser,
          userProfile: snap.userProfile,
          fulfillmentMode: snap.fulfillmentMode,
          selectedAddressId: snap.selectedAddressId,
          selectedStoreId: snap.selectedStoreId,
          cartItems: snap.cartItems,
          coupons: snap.coupons,
          selectedCouponIds: [],
          appliedPromoCode: snap.appliedPromoCode,
          promoCodeDiscount: snap.promoCodeDiscount,
          wishlistIds: snap.wishlistIds,
          orders: snap.orders,
          refunds: snap.refunds,
          feedbacks: snap.feedbacks,
          shoppingList: snap.shoppingList,
          activeOrderId: snap.activeOrderId,
          activeRefundCaseNumber: snap.activeRefundCaseNumber,
          activeOrderContext: firstOrder ? toActiveOrderContext(firstOrder) : null,
          activePromoGroupFilter: null,
        });
        if (!silent) {
          get().showToast(`Scenario loaded: ${SEED_PRESETS[seedId].label}`);
        }
      },

      resetToActiveSeed: () => {
        const seedId = get().activeSeedId;
        get().loadSeedPreset(seedId, true);
        get().showToast(`Reset to "${SEED_PRESETS[seedId].label}"`);
      },

      activePage: 'home',
      activeProductId: 'belena-shiraz',
      activeRecipeId: 'grilled-chicken-avocado-salad',
      activeCollectionId: 'recommended',
      activeLandingCouponId: 'cp-we-30',
      orderListInitialTab: 'All',
      activePromoGroupFilter: null,
      activeOrderId: INITIAL_SEED.activeOrderId,
      activeRefundCaseNumber: INITIAL_SEED.activeRefundCaseNumber,
      activeOrderContext: INITIAL_SEED.orders[0]
        ? toActiveOrderContext(INITIAL_SEED.orders[0])
        : null,
      setActiveOrderContext: (ctx) =>
        set({
          activeOrderContext: ctx,
          activeOrderId: ctx?.id ?? get().activeOrderId,
        }),
      history: [],
      navTransition: 'none',
      navTransitionKey: 0,
      prevRouteSnapshot: null,
      restoreScrollY: 0,
      clearNavTransition: () => set({ navTransition: 'none', prevRouteSnapshot: null }),

      fulfillmentMode: INITIAL_SEED.fulfillmentMode,
      selectedAddressId: INITIAL_SEED.selectedAddressId,
      selectedStoreId: INITIAL_SEED.selectedStoreId,
      fulfillmentSheetOpen: false,

      cartItems: INITIAL_SEED.cartItems,
      coupons: INITIAL_SEED.coupons,
      selectedCouponIds: [],
      appliedPromoCode: INITIAL_SEED.appliedPromoCode,
      promoCodeDiscount: INITIAL_SEED.promoCodeDiscount,
      wishlistIds: INITIAL_SEED.wishlistIds,
      redeemVisible: true,

      userProfile: INITIAL_SEED.userProfile,
      orders: INITIAL_SEED.orders,
      refunds: INITIAL_SEED.refunds,
      feedbacks: INITIAL_SEED.feedbacks,
      shoppingList: INITIAL_SEED.shoppingList,

      toast: null,
      searchQuery: 'Milk',
      searchHistory: ['Wine', 'Noodles', 'Milk', 'Beef', 'Zespri Kiwifruit'],
      authUser: INITIAL_SEED.authUser,

      navigate: (page, productId) => {
        const state = get();
        const targetProductId = productId ?? state.activeProductId;
        if (page === state.activePage && targetProductId === state.activeProductId) {
          return;
        }
        const currentScrollY = typeof window !== 'undefined' ? window.scrollY : 0;
        const transition: NavTransitionType =
          ROOT_TAB_PAGES.has(state.activePage) && ROOT_TAB_PAGES.has(page)
            ? 'tab'
            : page === 'login'
              ? 'modal'
              : page === 'splash'
                ? 'tab'
                : 'push';
        const nextHistory = [
          ...state.history.slice(-15),
          { page: state.activePage, productId: state.activeProductId, scrollY: currentScrollY },
        ];
        set({
          activePage: page,
          activeProductId: targetProductId,
          history: nextHistory,
          navTransition: transition,
          navTransitionKey: state.navTransitionKey + 1,
          prevRouteSnapshot:
            transition === 'tab'
              ? null
              : {
                  page: state.activePage,
                  productId: state.activeProductId,
                  scrollY: currentScrollY,
                },
          restoreScrollY: 0,
        });
        if (transition === 'tab' && typeof window !== 'undefined') {
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        }
      },

      goBack: () => {
        const state = get();
        const currentScrollY = typeof window !== 'undefined' ? window.scrollY : 0;
        const transition: NavTransitionType =
          state.activePage === 'login' ? 'modal-dismiss' : 'pop';
        if (state.history.length > 0) {
          const prev = state.history[state.history.length - 1];
          set({
            activePage: prev.page,
            activeProductId: prev.productId ?? state.activeProductId,
            history: state.history.slice(0, -1),
            navTransition: transition,
            navTransitionKey: state.navTransitionKey + 1,
            prevRouteSnapshot: {
              page: state.activePage,
              productId: state.activeProductId,
              scrollY: currentScrollY,
            },
            restoreScrollY: prev.scrollY ?? 0,
          });
        } else {
          if (state.activePage === 'home') return;
          set({
            activePage: 'home',
            navTransition: transition,
            navTransitionKey: state.navTransitionKey + 1,
            prevRouteSnapshot: {
              page: state.activePage,
              productId: state.activeProductId,
              scrollY: currentScrollY,
            },
            restoreScrollY: 0,
          });
        }
      },

      openRecipeDetail: (recipeId) => {
        set({ activeRecipeId: recipeId });
        get().navigate('recipes-detail');
      },

      openCollection: (collectionId) => {
        set({ activeCollectionId: collectionId });
        get().navigate('collection');
      },

      openCouponLanding: (couponId) => {
        set({ activeLandingCouponId: couponId });
        get().navigate('coupon-landing');
      },

      openOrderListTab: (tab) => {
        set({ orderListInitialTab: tab });
        get().navigate('order-list');
      },

      addAllRecipeItemsToCart: (recipeId) => {
        const recipe = getRecipeById(recipeId);
        const rows = [...recipe.ingredients, ...recipe.seasonings];
        let addedCount = 0;
        for (const row of rows) {
          const qty = Math.max(1, row.qty ?? 1);
          get().addToCart(row.productId, qty, undefined, true);
          addedCount += 1;
        }
        const isTc = get().lang === 'tc';
        get().showToast(
          isTc
            ? `已將食譜全部 ${addedCount} 款食材及調料加入購物車`
            : `Added all ${addedCount} recipe items to cart`
        );
        return addedCount;
      },

      setActivePromoGroupFilter: (promoGroupId) =>
        set({ activePromoGroupFilter: promoGroupId }),

      openSmartTipsForPromo: (promoGroupId) => {
        set({ activePromoGroupFilter: promoGroupId });
        get().navigate('smart-tips');
      },

      openOrderDetail: (orderId) => {
        const order = get().orders.find((o) => o.id === orderId) ?? null;
        set({
          activeOrderId: orderId,
          activeOrderContext: order ? toActiveOrderContext(order) : get().activeOrderContext,
        });
        get().navigate('order-detail');
      },

      openRefundForOrder: (orderId) => {
        const order = get().orders.find((o) => o.id === orderId) ?? null;
        set({
          activeOrderId: orderId,
          activeOrderContext: order ? toActiveOrderContext(order) : get().activeOrderContext,
        });
        get().navigate('refund');
      },

      openRefundDetail: (caseNumber) => {
        set({ activeRefundCaseNumber: caseNumber });
        get().navigate('refund-success');
      },

      openFeedbackForOrder: (orderId) => {
        const order = get().orders.find((o) => o.id === orderId) ?? null;
        set({
          activeOrderId: orderId,
          activeOrderContext: order ? toActiveOrderContext(order) : get().activeOrderContext,
        });
        get().navigate('feedback');
      },

      openFulfillmentSheet: () => set({ fulfillmentSheetOpen: true }),
      closeFulfillmentSheet: () => set({ fulfillmentSheetOpen: false }),

      setFulfillment: (mode, addressId, storeId) => {
        set((s) => ({
          fulfillmentMode: mode,
          selectedAddressId: addressId ?? s.selectedAddressId,
          selectedStoreId: storeId ?? s.selectedStoreId,
          fulfillmentSheetOpen: false,
        }));
        get().showToast(
          mode === 'delivery'
            ? 'Switched to Home Delivery ($200 min · $500 free)'
            : 'Switched to Click & Collect ($50 min · $200 free)'
        );
      },

      addToCart: (productId, qty = 1, variantId, _silent = false) => {
        const product = getProductById(productId);
        const resolvedVariantId = variantId ?? product.variants?.[0]?.id;
        const key = `${productId}::${resolvedVariantId || 'default'}`;

        set((state) => {
          const existing = state.cartItems.find((i) => i.key === key);
          if (existing) {
            return {
              cartItems: state.cartItems.map((i) =>
                i.key === key ? { ...i, qty: i.qty + qty, selected: true } : i
              ),
            };
          }
          return {
            cartItems: [
              ...state.cartItems,
              {
                key,
                productId,
                variantId: resolvedVariantId,
                qty,
                selected: true,
                section: product.isPreOrder ? 'preorder' : 'main',
              },
            ],
          };
        });
      },

      setCartItemQty: (key, qty) => {
        if (qty <= 0) {
          get().removeCartItem(key, true);
          return;
        }
        set((state) => ({
          cartItems: state.cartItems.map((i) => (i.key === key ? { ...i, qty } : i)),
        }));
      },

      removeCartItem: (key, allowUndo = true) => {
        const removed = get().cartItems.find((i) => i.key === key);
        if (!removed) return;
        set((state) => ({
          cartItems: state.cartItems.filter((i) => i.key !== key),
        }));
        if (allowUndo) {
          get().showToast('Item removed from cart', 'Undo', () => {
            set((state) => ({
              cartItems: [...state.cartItems, removed],
            }));
          });
        }
      },

      toggleItemSelected: (key) =>
        set((state) => ({
          cartItems: state.cartItems.map((i) =>
            i.key === key ? { ...i, selected: !i.selected } : i
          ),
        })),

      toggleSelectAll: () =>
        set((state) => {
          const allSelected =
            state.cartItems.length > 0 && state.cartItems.every((i) => i.selected);
          return {
            cartItems: state.cartItems.map((i) => ({ ...i, selected: !allSelected })),
          };
        }),

      removeSelectedItems: () => {
        const removed = get().cartItems.filter((i) => i.selected);
        if (removed.length === 0) return;
        set((state) => ({
          cartItems: state.cartItems.filter((i) => !i.selected),
        }));
        get().showToast(`Removed ${removed.length} item(s)`, 'Undo', () => {
          set((state) => ({
            cartItems: [...state.cartItems, ...removed],
          }));
        });
      },

      deselectExtraLeadTimeItems: () => {
        set((state) => ({
          cartItems: state.cartItems.map((item) => {
            const meta = getEffectiveItemMeta(item.productId, item.variantId);
            return meta.isExtraLeadTime ? { ...item, selected: false } : item;
          }),
        }));
        get().showToast('Earliest delivery advanced to 12 Jun');
      },

      clearCart: () => set({ cartItems: [] }),

      resetDemoCart: () => {
        const seedCart = cloneSeedSnapshot(get().activeSeedId).cartItems;
        set({
          cartItems: seedCart.length > 0 ? seedCart : cloneSeedSnapshot('demo-cart').cartItems,
          selectedCouponIds: [],
          appliedPromoCode: null,
          promoCodeDiscount: 0,
        });
        get().showToast(
          get().lang === 'tc' ? '已載入示範購物車商品' : 'Demo cart restored'
        );
      },

      claimCoupon: (couponId) => {
        set((state) => ({
          coupons: state.coupons.map((c) =>
            c.id === couponId ? { ...c, claimed: true } : c
          ),
        }));
        get().showToast(
          get().lang === 'tc' ? '優惠券已存入你的帳戶' : 'Coupon saved to your wallet'
        );
      },

      toggleSelectCoupon: (couponId) => {
        const state = get();
        const target = state.coupons.find((c) => c.id === couponId);
        if (!target) return;

        if (state.selectedCouponIds.includes(couponId)) {
          set({
            selectedCouponIds: state.selectedCouponIds.filter(
              (id) => id !== couponId
            ),
          });
          return;
        }

        const mainItems = state.cartItems.filter((i) => i.section === 'main');
        const mainPricing = computePricingSummary(
          mainItems,
          state.fulfillmentMode,
          state.promoCodeDiscount
        );
        const check = evaluateCouponUsability(
          target,
          mainPricing.subtotalAfterPromo,
          state.fulfillmentMode
        );

        if (!check.usable) {
          const isTc = state.lang === 'tc';
          get().showToast(
            (isTc ? check.reasonTc : check.reasonEn) ??
              (isTc ? '此優惠券暫不適用' : 'This coupon cannot be used on this order')
          );
          return;
        }

        const nextSelected = target.combinable
          ? [...state.selectedCouponIds, couponId]
          : [
              ...state.selectedCouponIds.filter((id) => {
                const existing = state.coupons.find((c) => c.id === id);
                return existing?.combinable === true;
              }),
              couponId,
            ];

        set({ selectedCouponIds: nextSelected });
      },

      redeemPromoCouponCode: (rawCode, autoSelectIfEligible = false) => {
        const state = get();
        const cleaned = rawCode.trim().toUpperCase();
        if (!cleaned) return false;
        const isTc = state.lang === 'tc';

        const duplicate = state.coupons.find(
          (c) => c.code?.toUpperCase() === cleaned
        );
        if (duplicate) {
          get().showToast(
            isTc
              ? '此優惠碼已兌換至你的優惠券帳戶'
              : 'This promo code is already in your coupon wallet'
          );
          return false;
        }

        const presetMap: Record<
          string,
          {
            amount: number;
            minSpend: number;
            combinable: boolean;
            channels: ('online' | 'instore')[];
            daysLeft: number;
          }
        > = {
          SAVE40: {
            amount: 40,
            minSpend: 300,
            combinable: false,
            channels: ['online', 'instore'],
            daysLeft: 7,
          },
          WELLCOME30: {
            amount: 30,
            minSpend: 200,
            combinable: true,
            channels: ['online', 'instore'],
            daysLeft: 14,
          },
          VIP100: {
            amount: 100,
            minSpend: 600,
            combinable: true,
            channels: ['online'],
            daysLeft: 10,
          },
        };

        const preset = presetMap[cleaned] ?? {
          amount: 25,
          minSpend: 200,
          combinable: true,
          channels: ['online', 'instore'] as ('online' | 'instore')[],
          daysLeft: 7,
        };

        const newCoupon: Coupon = {
          id: `cp-code-${cleaned.toLowerCase()}`,
          code: cleaned,
          amount: preset.amount,
          minSpend: preset.minSpend,
          condition: `Orders over $${preset.minSpend}`,
          claimed: true,
          title: `eCoupon (${cleaned})`,
          titleTc: `電子優惠券 (${cleaned})`,
          validPeriod: '6 Nov – 31 Dec 26',
          validPeriodTc: '2026年11月6日 – 12月31日',
          daysLeft: preset.daysLeft,
          channels: preset.channels,
          combinable: preset.combinable,
          description: `Promo code ${cleaned}: HK$${preset.amount} off single order over HK$${preset.minSpend}.`,
          descriptionTc: `優惠碼 ${cleaned}：單一訂單買滿 HK$${preset.minSpend} 即減 HK$${preset.amount}。`,
          detail: `1. Redeemed via promo code ${cleaned}.\n2. Valid on net merchandise subtotal of HK$${preset.minSpend} or above.`,
          detailTc: `1. 透過優惠碼 ${cleaned} 兌換。\n2. 折實貨品小計滿 HK$${preset.minSpend} 或以上方可使用。`,
        };

        const nextCoupons = [newCoupon, ...state.coupons];
        let nextSelected = state.selectedCouponIds;

        if (autoSelectIfEligible) {
          const mainItems = state.cartItems.filter((i) => i.section === 'main');
          const mainPricing = computePricingSummary(
            mainItems,
            state.fulfillmentMode,
            state.promoCodeDiscount
          );
          const check = evaluateCouponUsability(
            newCoupon,
            mainPricing.subtotalAfterPromo,
            state.fulfillmentMode
          );
          if (check.usable) {
            nextSelected = newCoupon.combinable
              ? [...state.selectedCouponIds, newCoupon.id]
              : [
                  ...state.selectedCouponIds.filter((id) => {
                    const existing = nextCoupons.find((c) => c.id === id);
                    return existing?.combinable === true;
                  }),
                  newCoupon.id,
                ];
          }
        }

        set({
          coupons: nextCoupons,
          selectedCouponIds: nextSelected,
        });

        get().showToast(
          isTc
            ? `已兌換優惠碼 ${cleaned}（滿 $${newCoupon.minSpend} 減 $${newCoupon.amount}）`
            : `Promo code ${cleaned} redeemed (-$${newCoupon.amount} on $${newCoupon.minSpend}+)`
        );
        return true;
      },

      applyPromoCode: (code) => {
        const cleaned = code.trim().toUpperCase();
        if (!cleaned) return false;
        const discount = cleaned === 'WELLCOME30' ? 30 : 24;
        set({ appliedPromoCode: cleaned, promoCodeDiscount: discount });
        get().showToast(`Promo code ${cleaned} applied (-$${discount}.00)`);
        return true;
      },

      removePromoCode: () => {
        set({ appliedPromoCode: null, promoCodeDiscount: 0 });
        get().showToast('Promo code removed');
      },

      toggleWishlist: (productId) => {
        const exists = get().wishlistIds.includes(productId);
        set((state) => ({
          wishlistIds: exists
            ? state.wishlistIds.filter((id) => id !== productId)
            : [...state.wishlistIds, productId],
        }));
        get().showToast(exists ? 'Removed from favorites' : 'Saved to favorites');
      },

      setRedeemVisible: (visible) => set({ redeemVisible: visible }),

      submitMockOrder: (options) => {
        const state = get();
        const selectedCartItems = state.cartItems.filter((i) => i.selected && i.qty > 0);
        const pricing = computePricingSummary(
          state.cartItems,
          state.fulfillmentMode,
          state.promoCodeDiscount,
          state.coupons,
          state.selectedCouponIds
        );
        const dest =
          state.fulfillmentMode === 'delivery'
            ? DELIVERY_ADDRESSES.find((a) => a.id === state.selectedAddressId)?.title ??
              'Laguna Verde Tower 3 18/F'
            : PICKUP_STORES.find((s) => s.id === state.selectedStoreId)?.name ?? 'Lok Ma Chau';

        const extraDiscount = options?.extraDiscount ?? 0;
        const adjustedTotal = Math.max(
          0,
          Number((pricing.finalTotal + pricing.packagingFee - extraDiscount).toFixed(2))
        );
        const adjustedSaved = Number((pricing.totalSaved + extraDiscount).toFixed(2));
        const discountTotal = Number(
          (
            pricing.promoDiscount +
            pricing.tier12Discount +
            pricing.couponDiscount +
            extraDiscount
          ).toFixed(2)
        );

        const lineItems: OrderLineItem[] = selectedCartItems.map((item) => {
          const meta = getEffectiveItemMeta(item.productId, item.variantId);
          return {
            key: item.key,
            productId: item.productId,
            variantId: item.variantId,
            name: meta.title,
            shortSpec: meta.variant?.label ?? meta.product.shortSpec,
            image: meta.image,
            unitPrice: meta.price,
            originalPrice: meta.originalPrice,
            qty: item.qty,
            giftItem: meta.product.giftItem ? { ...meta.product.giftItem } : undefined,
            refundedQty: 0,
            refundStatus: 'none',
          };
        });

        const order: OrderRecord = {
          id: `WE${Date.now().toString().slice(-8)}`,
          createdAt: formatNowDateTime(),
          channel: 'online',
          title: state.fulfillmentMode === 'delivery' ? 'Home delivery' : 'Click & collect',
          fulfillmentMode: state.fulfillmentMode,
          destination: dest,
          status: 'To Ship',
          statusTab: 'To Ship',
          lineItems,
          itemCount: pricing.totalUnits,
          subtotal: pricing.rawSubtotal,
          deliveryFee: pricing.deliveryFee,
          packagingFee: pricing.packagingFee,
          discountTotal,
          total: adjustedTotal,
          saved: adjustedSaved,
          deliverySlot: options?.deliverySlot,
          paymentMethod: options?.paymentMethod,
          remarks: options?.remarks,
          outOfStockPreference: options?.outOfStockPreference,
          yuuPoints: pricing.yuuPoints,
          stamps: pricing.stamps,
          reviewed: false,
          refundCaseIds: [],
        };

        set((s) => ({
          orders: [order, ...s.orders],
          activeOrderId: order.id,
          activeOrderContext: toActiveOrderContext(order),
          cartItems: s.cartItems.filter((i) => !i.selected),
          selectedCouponIds: [],
          appliedPromoCode: null,
          promoCodeDiscount: 0,
          userProfile: {
            ...s.userProfile,
            yuuPoints: s.userProfile.yuuPoints + pricing.yuuPoints,
            stamps: s.userProfile.stamps + pricing.stamps,
          },
        }));

        return order;
      },

      submitRefundRequest: (orderId, payload) => {
        const now = new Date();
        const dateStamp = now.toISOString().slice(0, 10).replace(/-/g, '');
        const suffix = String(Date.now()).slice(-6);
        const caseNumber = `AS${dateStamp}${suffix}`;

        const record: RefundRecord = {
          caseNumber,
          orderId,
          createdAt: formatNowDateTime(),
          status: 'Processing',
          reasonSummary: payload.reasonSummary,
          issueDetails: payload.issueDetails,
          items: payload.items,
          itemSubtotal: payload.itemSubtotal,
          packagingFee: payload.packagingFee,
          pickupServiceFee: payload.pickupServiceFee,
          totalRefund: payload.totalRefund,
        };

        set((s) => ({
          refunds: [record, ...s.refunds],
          activeRefundCaseNumber: caseNumber,
          orders: s.orders.map((order) => {
            if (order.id !== orderId) return order;
            const updatedLines = order.lineItems.map((li) => {
              const matched = payload.items.find(
                (ri) =>
                  (ri.lineKey && ri.lineKey === li.key) ||
                  ri.productId === li.productId
              );
              if (!matched) return li;
              const nextRefundedQty = Math.min(li.qty, (li.refundedQty ?? 0) + matched.qty);
              return {
                ...li,
                refundedQty: nextRefundedQty,
                refundStatus: 'processing' as const,
              };
            });
            return {
              ...order,
              lineItems: updatedLines,
              refundCaseIds: [...(order.refundCaseIds ?? []), caseNumber],
            };
          }),
        }));

        get().showToast(`Refund request #${caseNumber} submitted`);
        return record;
      },

      submitOrderFeedback: (orderId, payload) => {
        const rewardPoints = 500;
        const record: FeedbackRecord = {
          id: `FB${Date.now().toString().slice(-8)}`,
          orderId,
          createdAt: formatNowDateTime(),
          overallRating: payload.overallRating,
          deliveryRating: payload.deliveryRating,
          packingRating: payload.packingRating,
          tags: payload.tags,
          comment: payload.comment,
          rewardPoints,
          anonymous: payload.anonymous,
          productRatings: payload.productRatings,
        };

        set((s) => ({
          feedbacks: [record, ...s.feedbacks],
          orders: s.orders.map((order) =>
            order.id === orderId ? { ...order, reviewed: true } : order
          ),
          userProfile: {
            ...s.userProfile,
            yuuPoints: s.userProfile.yuuPoints + rewardPoints,
          },
        }));

        get().showToast(`Feedback submitted! +${rewardPoints} yuu points earned`);
        return record;
      },

      toggleShoppingListItem: (id) =>
        set((s) => ({
          shoppingList: s.shoppingList.map((item) =>
            item.id === id ? { ...item, checked: !item.checked } : item
          ),
        })),

      setShoppingListItemQty: (id, qty) => {
        const clamped = Math.max(1, Math.min(99, qty));
        set((s) => ({
          shoppingList: s.shoppingList.map((item) =>
            item.id === id ? { ...item, qty: clamped } : item
          ),
        }));
      },

      addProductToShoppingList: (productId, qty = 1) => {
        const product = getProductById(productId);
        const existing = get().shoppingList.find((i) => i.productId === product.id);
        if (existing) {
          set((s) => ({
            shoppingList: s.shoppingList.map((i) =>
              i.productId === product.id
                ? { ...i, qty: i.qty + qty, checked: false }
                : i
            ),
          }));
          get().showToast(`Increased "${product.name}" in Shopping List`);
        } else {
          set((s) => ({
            shoppingList: [
              ...s.shoppingList,
              {
                id: `sl-${Date.now()}`,
                productId: product.id,
                qty,
                checked: false,
              },
            ],
          }));
          get().showToast(`Added "${product.name}" to Shopping List`);
        }
      },

      moveCheckedShoppingListToCart: () => {
        const checkedItems = get().shoppingList.filter((i) => i.checked);
        if (checkedItems.length === 0) {
          get().showToast('Please check at least 1 item to add to cart');
          return 0;
        }
        checkedItems.forEach((item) => {
          get().addToCart(item.productId, item.qty, undefined, true);
        });
        get().showToast(
          `Added ${checkedItems.length} shopping list item${checkedItems.length > 1 ? 's' : ''} to cart`
        );
        return checkedItems.length;
      },

      showToast: (text, undoLabel, onUndo) => {
        if (toastTimer) clearTimeout(toastTimer);
        const id = Date.now();
        set({ toast: { id, text, undoLabel, onUndo } });
        toastTimer = setTimeout(() => {
          if (get().toast?.id === id) {
            set({ toast: null });
          }
        }, 2800);
      },

      dismissToast: () => {
        if (toastTimer) clearTimeout(toastTimer);
        set({ toast: null });
      },

      setSearchQuery: (query) => set({ searchQuery: query }),

      submitSearch: (query) => {
        const state = get();
        const cleaned = query.trim();
        if (!cleaned) return;
        const deduped = [
          cleaned,
          ...state.searchHistory.filter((item) => item.toLowerCase() !== cleaned.toLowerCase()),
        ].slice(0, 12);
        const nextHistory = [
          ...state.history.slice(-15),
          { page: state.activePage, productId: state.activeProductId },
        ];
        set({
          searchQuery: cleaned,
          searchHistory: deduped,
          activePage: 'search-results',
          history: nextHistory,
        });
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      },

      clearSearchHistory: () => {
        set({ searchHistory: [] });
        get().showToast('Search history cleared');
      },

      signIn: (user) => {
        set((s) => ({
          authUser: {
            ...user,
            signedInAt: new Date().toISOString(),
          },
          userProfile: {
            ...s.userProfile,
            name: user.name || s.userProfile.name || 'Lucy',
            phone: user.phone ?? s.userProfile.phone,
            email: user.email ?? s.userProfile.email,
            memberTier: 'yuu Member',
          },
        }));
      },

      signOut: () => {
        set({ authUser: null });
        get().showToast('Signed out');
      },
    }),
    {
      name: 'wellcome-prototype-v2',
      version: 3,
      migrate: (persistedState: unknown, version: number) => {
        const stateObj =
          typeof persistedState === 'object' && persistedState !== null
            ? (persistedState as Record<string, unknown>)
            : {};
        const normalizedBase: Record<string, unknown> = {
          ...stateObj,
          variant: 'proposal' as DesignVariant,
        };
        if (stateObj.appTheme === 'mp-before') {
          normalizedBase.appTheme = 'mp-opt1';
        } else if (stateObj.appTheme === 'mp-before-tc') {
          normalizedBase.appTheme = 'mp-opt1-tc';
        }
        if (version < 3) {
          const prevHistory = Array.isArray(stateObj.searchHistory)
            ? (stateObj.searchHistory as string[])
            : [];
          const hasLegacyDefault =
            prevHistory.length === 0 ||
            prevHistory.includes('Vitamins') ||
            prevHistory.includes('Collagen peptides');
          if (hasLegacyDefault) {
            normalizedBase.searchHistory = [
              'Wine',
              'Noodles',
              'Milk',
              'Beef',
              'Zespri Kiwifruit',
            ];
          }
        }
        if (version < 2) {
          let hasExplicitNonEmptyUrlSeed = false;
          if (typeof window !== 'undefined') {
            const seedParam = new URLSearchParams(window.location.search)
              .get('seed')
              ?.trim()
              .toLowerCase();
            if (
              seedParam &&
              seedParam !== 'default' &&
              seedParam !== 'fresh-guest'
            ) {
              hasExplicitNonEmptyUrlSeed = true;
            }
          }
          if (!hasExplicitNonEmptyUrlSeed) {
            return {
              ...normalizedBase,
              activeSeedId: 'default' as SeedPresetId,
              cartItems: [] as CartItem[],
            };
          }
        }
        return normalizedBase;
      },
      merge: (persistedState: unknown, currentState: AppState) => {
        const persisted =
          typeof persistedState === 'object' && persistedState !== null
            ? (persistedState as Partial<AppState>)
            : {};
        return {
          ...currentState,
          ...persisted,
          variant: 'proposal' as DesignVariant,
          appTheme: computeAppTheme(
            persisted.brand ?? currentState.brand,
            'proposal',
            persisted.lang ?? currentState.lang
          ),
        };
      },
      partialize: (state) => ({
        activeSeedId: state.activeSeedId,
        activeRecipeId: state.activeRecipeId,
        fulfillmentMode: state.fulfillmentMode,
        selectedAddressId: state.selectedAddressId,
        selectedStoreId: state.selectedStoreId,
        cartItems: state.cartItems,
        coupons: state.coupons,
        selectedCouponIds: state.selectedCouponIds,
        wishlistIds: state.wishlistIds,
        redeemVisible: state.redeemVisible,
        userProfile: state.userProfile,
        orders: state.orders,
        refunds: state.refunds,
        feedbacks: state.feedbacks,
        shoppingList: state.shoppingList,
        activeOrderId: state.activeOrderId,
        activeRefundCaseNumber: state.activeRefundCaseNumber,
        searchHistory: state.searchHistory,
        authUser: state.authUser,
      }),
    }
  )
);

export function getCartQtyForProduct(cartItems: CartItem[], productId: string, variantId?: string) {
  if (variantId) {
    return cartItems.find((i) => i.key === `${productId}::${variantId}`)?.qty ?? 0;
  }
  return cartItems
    .filter((i) => i.productId === productId)
    .reduce((sum, i) => sum + i.qty, 0);
}

export function getTotalCartCount(cartItems: CartItem[]) {
  return cartItems.reduce((sum, i) => sum + i.qty, 0);
}
