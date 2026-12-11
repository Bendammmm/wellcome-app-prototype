import type {
  AppLang,
  BrandId,
  DesignVariant,
  RoutePage,
  SeedPresetId,
} from '../types';
import { computeAppTheme, useAppStore } from '../store/useAppStore';

export interface DesignFlowStep {
  id: string;
  label: string;
  labelTc: string;
  page: RoutePage;
  productId?: string;
  recipeId?: string;
  description?: string;
}

export interface DesignFlowDefinition {
  id: string; // URL path slug: /flow/<id>
  title: string;
  titleTc: string;
  summary: string;
  figmaUrl?: string;
  defaultBrand: BrandId;
  defaultVariant: DesignVariant;
  defaultLang?: AppLang;
  recommendedCompare?: boolean;
  seedPresetId: SeedPresetId;
  entryPage: RoutePage;
  entryProductId?: string;
  entryRecipeId?: string;
  steps: DesignFlowStep[];
}

export interface ActivateFlowOptions {
  brand?: BrandId;
  variant?: DesignVariant;
  lang?: AppLang;
  seed?: SeedPresetId;
  page?: RoutePage;
  productId?: string;
  recipeId?: string;
  stepIndex?: number;
  /** Keep current store brand/variant/lang unless explicitly overridden in options */
  preserveTheme?: boolean;
  /** Suppress seed-loaded toast notification (e.g. during initial URL hydration) */
  silent?: boolean;
}

const LOCKED_BRAND = (
  import.meta as unknown as { env?: Record<string, string | undefined> }
).env?.VITE_BRAND_ONLY?.toLowerCase();

function resolveBrandLock(brand: BrandId): BrandId {
  if (LOCKED_BRAND === 'we') return 'we';
  if (LOCKED_BRAND === 'mp') return 'mp';
  return brand;
}

export const DESIGN_FLOWS: readonly DesignFlowDefinition[] = [
  {
    id: 'core-commerce',
    title: 'Core End to End Customer Journey',
    titleTc: 'Core End to End Customer Journey',
    summary:
      'Complete discovery-to-order journey from Home through Categories, PDP, Cart, Checkout, Payment Result, and Order Detail.',
    defaultBrand: 'we',
    defaultVariant: 'proposal',
    defaultLang: 'en',
    recommendedCompare: false,
    seedPresetId: 'default',
    entryPage: 'home',
    entryProductId: 'belena-shiraz',
    steps: [
      {
        id: 'home',
        label: 'Home',
        labelTc: '首頁導購',
        page: 'home',
        description: 'Immersive home feed with fulfillment header, coupons, and deals.',
      },
      {
        id: 'categories',
        label: 'Categories',
        labelTc: '商品分類',
        page: 'categories',
        description: 'Browse aisle categories and jump into product collections.',
      },
      {
        id: 'pdp',
        label: 'Product Detail',
        labelTc: '商品詳情',
        page: 'pdp',
        productId: 'belena-shiraz',
        description: 'Case-deal wine PDP with variant selector and live cart sync.',
      },
      {
        id: 'cart',
        label: 'Cart',
        labelTc: '購物車',
        page: 'cart',
        description: 'Multi-tier free delivery progress, promos, and quantity controls.',
      },
      {
        id: 'checkout',
        label: 'Checkout',
        labelTc: '結帳確認',
        page: 'checkout',
        description: 'Delivery slot, promo code, payment method, and order summary.',
      },
      {
        id: 'payment-success',
        label: 'Payment Success',
        labelTc: '付款結果',
        page: 'payment-success',
        description: 'Order confirmation with newly earned yuu points and stamps.',
      },
      {
        id: 'order-detail',
        label: 'Order Detail',
        labelTc: '訂單詳情',
        page: 'order-detail',
        description: 'Inspect order breakdown, fulfillment status, and after-sales entry.',
      },
    ],
  },
  {
    id: 'smart-tips-addon',
    title: 'Cart Threshold & Smart Tips Add-on',
    titleTc: 'Cart Threshold & Smart Tips Add-on',
    summary:
      'Home Delivery cart pre-loaded at $464 ($36 short of $500 free delivery), guiding users to Smart Tips add-on picks, unlocking free delivery back in Cart, and proceeding to Checkout.',
    defaultBrand: 'we',
    defaultVariant: 'proposal',
    defaultLang: 'en',
    recommendedCompare: false,
    seedPresetId: 'smart-tips-near-free',
    entryPage: 'cart',
    steps: [
      {
        id: 'cart-shortfall',
        label: 'Cart ($36 to Free)',
        labelTc: '購物車（差 $36 免運）',
        page: 'cart',
        description: 'Cart at $464 highlights $36 gap to $500 free delivery.',
      },
      {
        id: 'smart-tips',
        label: 'Smart Tips Add-on',
        labelTc: '湊單推薦頁',
        page: 'smart-tips',
        description: 'Curated add-on suggestions sorted to close the delivery threshold.',
      },
      {
        id: 'cart-unlocked',
        label: 'Cart Unlocked',
        labelTc: '滿額回購物車',
        page: 'cart',
        description: 'Verify $500 free delivery unlocked and savings updated.',
      },
      {
        id: 'checkout',
        label: 'Checkout',
        labelTc: '前往結帳',
        page: 'checkout',
        description: 'Confirm $0 delivery fee in Checkout summary.',
      },
    ],
  },
  {
    id: 'mp-heritage-rebrand',
    title: 'Market Place Brand Upgrade Showcase',
    titleTc: 'Market Place Brand Upgrade Showcase',
    summary:
      'End-to-end showcase of Market Place visual upgrade (forest green #28443C, warm canvas #F7F5F0, Lora serif, 0px sharp geometry), recommended with Baseline vs Proposal split compare.',
    defaultBrand: 'mp',
    defaultVariant: 'proposal',
    defaultLang: 'en',
    recommendedCompare: true,
    seedPresetId: 'default',
    entryPage: 'home',
    entryProductId: 'belena-shiraz',
    steps: [
      {
        id: 'home',
        label: 'MP Home',
        labelTc: 'MP 品牌首頁',
        page: 'home',
        description: 'Editorial Market Place hero, serif headers, and curated picks.',
      },
      {
        id: 'categories',
        label: 'Categories',
        labelTc: '商品分類',
        page: 'categories',
        description: 'Sharp-edged department navigation under MP design tokens.',
      },
      {
        id: 'search-results',
        label: 'Search Results',
        labelTc: '搜尋結果',
        page: 'search-results',
        description: 'Filter bar and product grid in MP Proposal styling.',
      },
      {
        id: 'pdp',
        label: 'PDP (Belena Shiraz)',
        labelTc: '紅酒詳情頁',
        page: 'pdp',
        productId: 'belena-shiraz',
        description: 'Wine ratings, case-deal pricing, and sharp action footer.',
      },
      {
        id: 'cart',
        label: 'Cart',
        labelTc: '購物車',
        page: 'cart',
        description: 'Threshold bar and product cards in Market Place tokens.',
      },
      {
        id: 'checkout',
        label: 'Checkout',
        labelTc: '確認結帳',
        page: 'checkout',
        description: 'Consistent heritage typography and brand accent through checkout.',
      },
    ],
  },
  {
    id: 'mp-shoppable-recipes',
    title: 'MP Shoppable Recipes & One-Tap Add All',
    titleTc: 'MP Shoppable Recipes & One-Tap Add All',
    summary:
      'Market Place exclusive editorial recipe discovery from Search Trending Recipes to categorized Recipes List, shoppable ingredient & seasoning rows on Recipe Detail, one-tap Add All Items, and Cart verification.',
    defaultBrand: 'mp',
    defaultVariant: 'proposal',
    defaultLang: 'en',
    recommendedCompare: false,
    seedPresetId: 'default',
    entryPage: 'search',
    entryRecipeId: 'grilled-chicken-avocado-salad',
    steps: [
      {
        id: 'search-trending-recipes',
        label: 'Search (Trending Recipes)',
        labelTc: '搜尋頁（人氣食譜）',
        page: 'search',
        description: 'MP-exclusive Trending Recipes shelf in Search landing state.',
      },
      {
        id: 'recipes-list',
        label: 'Recipes List',
        labelTc: '精選食譜列表',
        page: 'recipes-list',
        description: 'Filter editorial recipes by category pills (Recommend, One-person meal, Quick dish, Healthy eating).',
      },
      {
        id: 'recipes-detail',
        label: 'Recipes Detail (Add all items)',
        labelTc: '食譜詳情（一鍵加購）',
        page: 'recipes-detail',
        recipeId: 'grilled-chicken-avocado-salad',
        description: 'Shoppable ingredients & seasonings, 5 cooking steps, pairings, and sticky Add all items CTA.',
      },
      {
        id: 'cart',
        label: 'My Cart',
        labelTc: '我的購物車',
        page: 'cart',
        description: 'Verify all recipe ingredients & seasonings added into Cart.',
      },
    ],
  },
  {
    id: 'aftersales-refund-loop',
    title: 'After-Sales Refund & Review Journey',
    titleTc: 'After-Sales Refund & Review Journey',
    summary:
      'Pre-loaded with a completed mixed order ready to request item refunds, track refund case status, and submit post-order feedback.',
    defaultBrand: 'we',
    defaultVariant: 'proposal',
    defaultLang: 'en',
    recommendedCompare: false,
    seedPresetId: 'aftersales-ready',
    entryPage: 'order-list',
    steps: [
      {
        id: 'order-list',
        label: 'Order List',
        labelTc: '訂單列表',
        page: 'order-list',
        description: 'Locate the freshly delivered completed order.',
      },
      {
        id: 'order-detail',
        label: 'Order Detail',
        labelTc: '訂單詳情',
        page: 'order-detail',
        description: 'Review purchased items and enter Request Refund.',
      },
      {
        id: 'refund',
        label: 'Request Refund',
        labelTc: '申請售後退款',
        page: 'refund',
        description: 'Select affected items, reason, photo proof, and submit case.',
      },
      {
        id: 'refund-success',
        label: 'Refund Details',
        labelTc: '退款申請詳情',
        page: 'refund-success',
        description: 'Review generated refund case number and refund breakdown.',
      },
      {
        id: 'feedback',
        label: 'Order Feedback',
        labelTc: '訂單服務評價',
        page: 'feedback',
        description: 'Rate delivery, packing, and earn +50 yuu points.',
      },
    ],
  },
  {
    id: 'onboarding-and-instore',
    title: 'Guest Onboarding & In-Store Shopping List',
    titleTc: 'Guest Onboarding & In-Store Shopping List',
    summary:
      'Fresh guest state starting from Splash and Sign-in, moving into In-Store mode, managing a Shopping List, and converting items into the online Cart.',
    defaultBrand: 'we',
    defaultVariant: 'proposal',
    defaultLang: 'en',
    recommendedCompare: false,
    seedPresetId: 'fresh-guest',
    entryPage: 'splash',
    steps: [
      {
        id: 'splash',
        label: 'Splash',
        labelTc: '啟動歡迎頁',
        page: 'splash',
        description: 'Brand launch screen for first-time guest onboarding.',
      },
      {
        id: 'login',
        label: 'Login / Sign Up',
        labelTc: '登入與註冊',
        page: 'login',
        description: 'Phone or third-party authentication flow.',
      },
      {
        id: 'in-store',
        label: 'In-Store Mode',
        labelTc: '線下門市模式',
        page: 'in-store',
        description: 'Store companion with barcode scan and aisle helper.',
      },
      {
        id: 'shopping-list',
        label: 'Shopping List',
        labelTc: '門市購物清單',
        page: 'shopping-list',
        description: 'Check off items and one-tap move selected items to online cart.',
      },
      {
        id: 'cart',
        label: 'Cart',
        labelTc: '網購購物車',
        page: 'cart',
        description: 'Verify converted shopping list items in online Cart.',
      },
    ],
  },
] as const;

export function getFlowById(flowId: string | null | undefined): DesignFlowDefinition | undefined {
  if (!flowId) return undefined;
  const normalized = flowId.trim().toLowerCase();
  return DESIGN_FLOWS.find((flow) => flow.id === normalized);
}

/**
 * Resolve which step index best matches the current page/product within a flow.
 */
export function getActiveFlowStepIndex(
  flowId: string | null | undefined,
  activePage: RoutePage,
  activeProductId?: string
): number {
  const flow = getFlowById(flowId);
  if (!flow) return -1;

  if (activeProductId) {
    const exact = flow.steps.findIndex(
      (step) => step.page === activePage && step.productId === activeProductId
    );
    if (exact >= 0) return exact;
  }

  return flow.steps.findIndex((step) => step.page === activePage);
}

/**
 * Activate a design flow: loads its scenario seed, applies theme defaults
 * (unless overridden or preserveTheme is true), sets activeFlowId, and lands on entry/step page.
 * Users remain free to explore any other page in the app afterwards.
 */
export function activateFlow(
  flowId: string,
  options: ActivateFlowOptions = {}
): DesignFlowDefinition | null {
  const flow = getFlowById(flowId);
  if (!flow) return null;

  const current = useAppStore.getState();

  const targetBrand = resolveBrandLock(
    options.brand ?? (options.preserveTheme ? current.brand : flow.defaultBrand)
  );
  const targetVariant =
    options.variant ?? (options.preserveTheme ? current.variant : flow.defaultVariant);
  const targetLang =
    options.lang ??
    (options.preserveTheme ? current.lang : flow.defaultLang ?? current.lang);
  const nextAppTheme = computeAppTheme(targetBrand, targetVariant, targetLang);

  const targetSeed = options.seed ?? flow.seedPresetId;
  current.loadSeedPreset(targetSeed, options.silent ?? true);

  const selectedStep =
    typeof options.stepIndex === 'number' &&
    options.stepIndex >= 0 &&
    options.stepIndex < flow.steps.length
      ? flow.steps[options.stepIndex]
      : undefined;

  const rawTargetPage = options.page ?? selectedStep?.page ?? flow.entryPage;
  const targetPage: RoutePage =
    targetBrand === 'we' &&
    (rawTargetPage === 'recipes-list' || rawTargetPage === 'recipes-detail')
      ? 'search'
      : rawTargetPage;
  const targetProductId =
    options.productId ??
    selectedStep?.productId ??
    flow.entryProductId ??
    useAppStore.getState().activeProductId;
  const targetRecipeId =
    options.recipeId ??
    selectedStep?.recipeId ??
    flow.entryRecipeId ??
    useAppStore.getState().activeRecipeId;

  useAppStore.setState({
    brand: targetBrand,
    variant: targetVariant,
    lang: targetLang,
    appTheme: nextAppTheme,
    activeFlowId: flow.id,
    activePage: targetPage,
    activeProductId: targetProductId,
    activeRecipeId: targetRecipeId,
    history: [],
    navTransition: 'none',
    prevRouteSnapshot: null,
    restoreScrollY: 0,
  });

  if (typeof window !== 'undefined') {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }

  return flow;
}

/**
 * Jump to a specific step inside a registered design flow.
 */
export function activateFlowStep(
  flowId: string,
  stepIndex: number
): DesignFlowStep | null {
  const flow = getFlowById(flowId);
  if (!flow) return null;
  if (!Number.isInteger(stepIndex) || stepIndex < 0 || stepIndex >= flow.steps.length) {
    return null;
  }

  const step = flow.steps[stepIndex];
  const state = useAppStore.getState();

  if (state.activeFlowId !== flow.id) {
    useAppStore.setState({ activeFlowId: flow.id });
  }

  // Recipes are strictly MP-only; auto-switch brand to MP when stepping into a recipe step
  if (
    (step.page === 'recipes-list' || step.page === 'recipes-detail') &&
    state.brand === 'we' &&
    LOCKED_BRAND !== 'we'
  ) {
    state.setBrand('mp');
  }

  if (step.recipeId) {
    useAppStore.setState({ activeRecipeId: step.recipeId });
  }

  // Ensure order-dependent pages always have an active order selected if orders exist
  if (
    (step.page === 'order-detail' ||
      step.page === 'refund' ||
      step.page === 'feedback') &&
    !state.activeOrderId &&
    state.orders.length > 0
  ) {
    const firstOrder = state.orders[0];
    useAppStore.setState({
      activeOrderId: firstOrder.id,
      activeOrderContext: {
        id: firstOrder.id,
        title: firstOrder.title,
        fulfillment:
          firstOrder.channel === 'instore' ? 'instore' : firstOrder.fulfillmentMode,
        status: firstOrder.status,
        total: firstOrder.total,
        itemCount: firstOrder.itemCount,
      },
    });
  }

  const latest = useAppStore.getState();
  if (
    latest.activePage === step.page &&
    (!step.productId || latest.activeProductId === step.productId)
  ) {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
    return step;
  }

  latest.navigate(step.page, step.productId);
  return step;
}

/**
 * Exit active flow mode back to full-app exploration without resetting user data.
 */
export function deactivateFlow(): void {
  if (useAppStore.getState().activeFlowId !== null) {
    useAppStore.setState({ activeFlowId: null });
  }
}
