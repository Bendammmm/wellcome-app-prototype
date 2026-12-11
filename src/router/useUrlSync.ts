import React, { useEffect, useSyncExternalStore } from 'react';
import type {
  AppLang,
  BrandId,
  CollectionLandingId,
  DesignVariant,
  RoutePage,
  SeedPresetId,
} from '../types';
import { computeAppTheme, useAppStore } from '../store/useAppStore';
import { getFlowById } from '../flows/flowRegistry';

export interface UrlViewFlags {
  compare: boolean;
  clean: boolean;
}

export interface ParsedUrlState {
  flowId: string | null;
  brand?: BrandId;
  variant?: DesignVariant;
  lang?: AppLang;
  page?: RoutePage;
  productId?: string;
  recipeId?: string;
  collectionId?: CollectionLandingId;
  couponId?: string;
  seed?: SeedPresetId;
  stepIndex?: number;
  compare?: boolean;
  clean?: boolean;
  isLegacyPath: boolean;
}

export interface ShareUrlOverrides {
  brand?: BrandId;
  variant?: DesignVariant;
  lang?: AppLang;
  flowId?: string | null;
  page?: RoutePage;
  productId?: string;
  recipeId?: string;
  collectionId?: CollectionLandingId;
  couponId?: string;
  seed?: SeedPresetId;
  compare?: boolean;
  clean?: boolean;
  origin?: string;
}

interface UrlHistoryState {
  __wellcomeUrlSync: true;
  index: number;
  page: RoutePage;
  productId: string;
  recipeId: string;
  collectionId?: CollectionLandingId;
  couponId?: string;
  flowId: string | null;
}

const VALID_ROUTE_PAGES = new Set<RoutePage>([
  'splash',
  'login',
  'home',
  'pdp',
  'cart',
  'smart-tips',
  'search',
  'search-results',
  'checkout',
  'payment-success',
  'categories',
  'me',
  'coupons',
  'coupon-select',
  'coupon-expired',
  'yuu-id',
  'my-card',
  'help-center',
  'order-list',
  'order-detail',
  'in-store',
  'shopping-list',
  'refund',
  'refund-success',
  'feedback',
  'pre-order',
  'olivers',
  'fresh-preorder',
  'collection',
  'coupon-landing',
  'recipes-list',
  'recipes-detail',
  'ui-kit',
]);

const VALID_SEED_PRESETS = new Set<SeedPresetId>([
  'default',
  'demo-cart',
  'fresh-guest',
  'smart-tips-near-free',
  'aftersales-ready',
]);

const ROOT_TAB_PAGES = new Set<RoutePage>([
  'home',
  'categories',
  'yuu-id',
  'cart',
  'me',
]);

const PAGE_LABELS: Record<RoutePage, { en: string; tc: string }> = {
  splash: { en: 'Welcome', tc: '歡迎' },
  login: { en: 'Sign In', tc: '登入' },
  home: { en: 'Home', tc: '首頁' },
  pdp: { en: 'Product Detail', tc: '商品詳情' },
  cart: { en: 'Cart', tc: '購物車' },
  'smart-tips': { en: 'Smart Tips', tc: '湊單推薦' },
  search: { en: 'Search', tc: '搜尋' },
  'search-results': { en: 'Search Results', tc: '搜尋結果' },
  checkout: { en: 'Checkout', tc: '結帳' },
  'payment-success': { en: 'Payment Result', tc: '付款結果' },
  categories: { en: 'Categories', tc: '商品分類' },
  me: { en: 'Me', tc: '我的帳戶' },
  coupons: { en: 'Coupon', tc: '優惠券' },
  'coupon-select': { en: 'Select Coupon', tc: '選擇優惠券' },
  'coupon-expired': { en: 'Expired Coupons', tc: '已過期優惠券' },
  'yuu-id': { en: 'yuu ID', tc: 'yuu ID' },
  'my-card': { en: 'My Card', tc: '我的銀行卡' },
  'help-center': { en: 'Help Center', tc: '幫助中心' },
  'order-list': { en: 'Orders', tc: '我的訂單' },
  'order-detail': { en: 'Order Detail', tc: '訂單詳情' },
  'in-store': { en: 'In-Store', tc: '門市模式' },
  'shopping-list': { en: 'Shopping List', tc: '購物清單' },
  refund: { en: 'Request Refund', tc: '申請退款' },
  'refund-success': { en: 'Refund Details', tc: '退款詳情' },
  feedback: { en: 'Feedback', tc: '訂單評價' },
  'pre-order': { en: '3hreesixty', tc: '3hreesixty' },
  olivers: { en: "Oliver's", tc: "Oliver's" },
  'fresh-preorder': { en: 'Fresh Pre-Order', tc: '新鮮預訂' },
  collection: { en: 'Featured Collection', tc: '精選商品' },
  'coupon-landing': { en: 'Coupon Offers', tc: '優惠券專區' },
  'recipes-list': { en: 'Recipes', tc: '精選食譜' },
  'recipes-detail': { en: 'Recipe Detail', tc: '食譜詳情' },
  'ui-kit': { en: 'UI Kit · Component Library', tc: 'UI Kit · 組件庫總覽' },
};

const LOCKED_BRAND = (
  import.meta as unknown as { env?: Record<string, string | undefined> }
).env?.VITE_BRAND_ONLY?.toLowerCase();

function resolveBrandLock(brand: BrandId): BrandId {
  if (LOCKED_BRAND === 'we') return 'we';
  if (LOCKED_BRAND === 'mp') return 'mp';
  return brand;
}

function parseBoolParam(raw: string | null): boolean | undefined {
  if (raw === null) return undefined;
  const v = raw.trim().toLowerCase();
  if (v === '1' || v === 'true') return true;
  if (v === '0' || v === 'false') return false;
  return undefined;
}

function parseBrandParam(raw: string | null): BrandId | undefined {
  if (!raw) return undefined;
  const v = raw.trim().toLowerCase();
  if (v === 'we' || v === 'wellcome') return 'we';
  if (v === 'mp' || v === 'marketplace') return 'mp';
  return undefined;
}

function parseVariantParam(raw: string | null): DesignVariant | undefined {
  if (!raw) return undefined;
  const v = raw.trim().toLowerCase();
  if (
    v === 'baseline' ||
    v === 'before' ||
    v === 'proposal' ||
    v === 'opt1' ||
    v === 'new'
  ) {
    return 'proposal';
  }
  return undefined;
}

function parseLangParam(raw: string | null): AppLang | undefined {
  if (!raw) return undefined;
  const v = raw.trim().toLowerCase();
  if (v === 'en') return 'en';
  if (v === 'tc' || v === 'zh-hk' || v === 'zh-hant') return 'tc';
  return undefined;
}

const ROUTE_PAGE_ALIASES: Record<string, RoutePage> = {
  orders: 'order-list',
  order: 'order-detail',
  cards: 'my-card',
  coupon: 'coupons',
  'my-coupons': 'coupons',
  'checkout-coupon': 'coupon-select',
  'cart-coupon': 'coupon-select',
  'expired-coupons': 'coupon-expired',
  faq: 'help-center',
  qa: 'help-center',
  'refund-request': 'refund',
  recipes: 'recipes-list',
  recipe: 'recipes-detail',
  '3hreesixty': 'pre-order',
  "oliver's": 'olivers',
  preorder: 'fresh-preorder',
  'fresh-pre-order': 'fresh-preorder',
  'coupon-use': 'coupon-landing',
  uikit: 'ui-kit',
  components: 'ui-kit',
  'component-library': 'ui-kit',
};

function parseRoutePageParam(raw: string | null): RoutePage | undefined {
  if (!raw) return undefined;
  const normalized = raw.trim().toLowerCase();
  if (normalized in ROUTE_PAGE_ALIASES) {
    return ROUTE_PAGE_ALIASES[normalized];
  }
  const v = normalized as RoutePage;
  return VALID_ROUTE_PAGES.has(v) ? v : undefined;
}

const VALID_COLLECTIONS = new Set<CollectionLandingId>([
  'recommended',
  'flash-deals',
  'todays-deal',
  'new',
  'signature',
  'buy-again',
  'top-sales',
]);

function parseCollectionParam(raw: string | null): CollectionLandingId | undefined {
  if (!raw) return undefined;
  const normalized = raw.trim().toLowerCase() as CollectionLandingId;
  return VALID_COLLECTIONS.has(normalized) ? normalized : undefined;
}

function parseSeedParam(raw: string | null): SeedPresetId | undefined {
  if (!raw) return undefined;
  const normalized = raw.trim().toLowerCase();
  if (normalized === 'empty' || normalized === 'empty-cart') return 'default';
  if (normalized === 'promo' || normalized === 'demo') return 'demo-cart';
  const v = normalized as SeedPresetId;
  return VALID_SEED_PRESETS.has(v) ? v : undefined;
}

function parseStepIndexParam(raw: string | null): number | undefined {
  if (raw === null || raw.trim() === '') return undefined;
  const num = Number(raw);
  if (!Number.isInteger(num) || num < 0) return undefined;
  return num;
}

function isUrlHistoryState(value: unknown): value is UrlHistoryState {
  return (
    typeof value === 'object' &&
    value !== null &&
    (value as Partial<UrlHistoryState>).__wellcomeUrlSync === true
  );
}

/**
 * Pure parser for URL pathname + search string.
 * Supports:
 * - Design flow paths: /flow/:flowId
 * - Legacy share paths: /mp, /mp-tc, /mp-before, /mp-before-tc, /wellcome-hk
 * - Standard query params (highest priority): brand, variant, lang, page, product, seed, step, compare, clean
 */
export function parseLocationToUrlState(locationLike?: {
  pathname: string;
  search: string;
}): ParsedUrlState {
  const pathname = (
    locationLike?.pathname ??
    (typeof window !== 'undefined' ? window.location.pathname : '/')
  ).replace(/\/+$/, '') || '/';
  const lowerPath = pathname.toLowerCase();
  const search =
    locationLike?.search ??
    (typeof window !== 'undefined' ? window.location.search : '');
  const params = new URLSearchParams(search);

  let flowId: string | null = null;
  let pathBrand: BrandId | undefined;
  let pathVariant: DesignVariant | undefined;
  let pathLang: AppLang | undefined;
  let isLegacyPath = false;

  // 1. Flow path: /flow/:flowId
  const flowMatch = pathname.match(/^\/flow\/([^/]+)$/i);
  if (flowMatch) {
    let decodedSlug = flowMatch[1];
    try {
      decodedSlug = decodeURIComponent(flowMatch[1]);
    } catch {
      // Keep raw slug if malformed percent-encoding
    }
    const matchedFlow = getFlowById(decodedSlug);
    if (matchedFlow) {
      flowId = matchedFlow.id;
    }
  } else if (
    lowerPath === '/mp-before-tc' ||
    lowerPath.startsWith('/mp-before-tc/')
  ) {
    pathBrand = 'mp';
    pathVariant = 'proposal';
    pathLang = 'tc';
    isLegacyPath = true;
  } else if (lowerPath === '/mp-before' || lowerPath.startsWith('/mp-before/')) {
    pathBrand = 'mp';
    pathVariant = 'proposal';
    pathLang = 'en';
    isLegacyPath = true;
  } else if (lowerPath === '/mp-tc' || lowerPath.startsWith('/mp-tc/')) {
    pathBrand = 'mp';
    pathVariant = 'proposal';
    pathLang = 'tc';
    isLegacyPath = true;
  } else if (lowerPath === '/mp' || lowerPath.startsWith('/mp/')) {
    pathBrand = 'mp';
    pathVariant = 'proposal';
    pathLang = 'en';
    isLegacyPath = true;
  } else if (
    lowerPath === '/wellcome-hk' ||
    lowerPath.startsWith('/wellcome-hk/')
  ) {
    pathBrand = 'we';
    pathVariant = 'proposal';
    pathLang = 'en';
    isLegacyPath = true;
  }

  // 2. Explicit query parameters override path-derived defaults
  const explicitBrand = parseBrandParam(params.get('brand'));
  const explicitVariant = parseVariantParam(params.get('variant'));
  const explicitLang = parseLangParam(params.get('lang'));
  const explicitPage = parseRoutePageParam(params.get('page'));
  const rawProduct = params.get('product')?.trim();
  const explicitProduct = rawProduct ? rawProduct : undefined;
  const rawRecipe = params.get('recipe')?.trim();
  const explicitRecipe = rawRecipe ? rawRecipe : undefined;
  const explicitCollection = parseCollectionParam(params.get('collection'));
  const rawCoupon = params.get('coupon')?.trim();
  const explicitCoupon = rawCoupon ? rawCoupon : undefined;
  const explicitSeed = parseSeedParam(params.get('seed'));
  const explicitStepIndex = parseStepIndexParam(params.get('step'));
  const explicitCompare = parseBoolParam(params.get('compare'));
  const explicitClean = parseBoolParam(params.get('clean'));

  return {
    flowId,
    brand: explicitBrand ?? pathBrand,
    variant: explicitVariant ?? pathVariant,
    lang: explicitLang ?? pathLang,
    page: explicitPage,
    productId: explicitProduct,
    recipeId: explicitRecipe,
    collectionId: explicitCollection,
    couponId: explicitCoupon,
    seed: explicitSeed,
    stepIndex: explicitStepIndex,
    compare: explicitCompare,
    clean: explicitClean,
    isLegacyPath,
  };
}

// ============================================================================
// Reactive view flags (compare & clean) shared with TASK-05 DirectorDock / SplitView
// ============================================================================
let viewFlagsSnapshot: UrlViewFlags = { compare: false, clean: false };
const viewFlagListeners = new Set<() => void>();

function emitViewFlagsChange() {
  viewFlagListeners.forEach((listener) => listener());
}

function updateViewFlagsInternal(next: UrlViewFlags) {
  if (
    viewFlagsSnapshot.compare === next.compare &&
    viewFlagsSnapshot.clean === next.clean
  ) {
    return;
  }
  viewFlagsSnapshot = next;
  emitViewFlagsChange();
}

export function getUrlViewFlags(): UrlViewFlags {
  return viewFlagsSnapshot;
}

export function subscribeUrlViewFlags(listener: () => void): () => void {
  viewFlagListeners.add(listener);
  return () => {
    viewFlagListeners.delete(listener);
  };
}

export function useUrlViewFlags(): UrlViewFlags {
  return useSyncExternalStore(
    subscribeUrlViewFlags,
    getUrlViewFlags,
    getUrlViewFlags
  );
}

/**
 * Update ?compare=1 and/or ?clean=1 flags and immediately reflect via replaceState.
 */
export function setUrlViewFlags(partial: Partial<UrlViewFlags>): void {
  const next: UrlViewFlags = {
    compare: partial.compare ?? viewFlagsSnapshot.compare,
    clean: partial.clean ?? viewFlagsSnapshot.clean,
  };
  updateViewFlagsInternal(next);
  if (typeof window !== 'undefined') {
    syncBrowserUrl('replace');
  }
}

// ============================================================================
// Document title, <meta name="theme-color">, and URL builder
// ============================================================================
function getThemeColorHex(brand: BrandId, _variant: DesignVariant): string {
  if (brand === 'we') return '#E40032';
  return '#28443C';
}

export function syncDocumentMeta(params: {
  brand: BrandId;
  variant: DesignVariant;
  lang: AppLang;
  activePage: RoutePage;
  activeFlowId: string | null;
}): void {
  if (typeof document === 'undefined') return;

  const { brand, variant, lang, activePage, activeFlowId } = params;
  const flow = getFlowById(activeFlowId);
  const brandLabel =
    brand === 'we' ? (lang === 'tc' ? '惠康 Wellcome' : 'Wellcome') : 'Market Place';

  if (flow) {
    const flowTitle = lang === 'tc' ? flow.titleTc : flow.title;
    document.title = `${flowTitle} · ${brandLabel}`;
  } else if (activePage === 'home') {
    document.title =
      brand === 'we'
        ? lang === 'tc'
          ? '惠康 App 原型'
          : 'Wellcome App Prototype'
        : lang === 'tc'
          ? 'Market Place App 原型'
          : 'Market Place App Prototype';
  } else {
    const pageLabel =
      lang === 'tc' ? PAGE_LABELS[activePage].tc : PAGE_LABELS[activePage].en;
    document.title = `${pageLabel} · ${brandLabel}`;
  }

  document.documentElement.lang = lang === 'tc' ? 'zh-Hant-HK' : 'en';

  const themeColor = getThemeColorHex(brand, variant);
  let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'theme-color';
    document.head.appendChild(meta);
  }
  meta.content = themeColor;
}

interface CanonicalUrlInput {
  brand: BrandId;
  variant: DesignVariant;
  lang: AppLang;
  flowId: string | null;
  page: RoutePage;
  productId?: string;
  recipeId?: string;
  collectionId?: CollectionLandingId;
  couponId?: string;
  seed: SeedPresetId;
  compare: boolean;
  clean: boolean;
}

function buildCanonicalPathAndSearch(input: CanonicalUrlInput): string {
  const flow = getFlowById(input.flowId);
  const pathname = flow ? `/flow/${encodeURIComponent(flow.id)}` : '/';
  const params = new URLSearchParams();

  params.set('brand', input.brand);
  params.set('lang', input.lang);

  if (input.page !== 'home' || flow) {
    params.set('page', input.page);
  }
  if (input.page === 'pdp' && input.productId) {
    params.set('product', input.productId);
  }
  if (input.page === 'recipes-detail' && input.recipeId) {
    params.set('recipe', input.recipeId);
  }
  if (input.page === 'collection' && input.collectionId) {
    params.set('collection', input.collectionId);
  }
  if (input.page === 'coupon-landing' && input.couponId) {
    params.set('coupon', input.couponId);
  }
  if (input.seed !== 'default') {
    params.set('seed', input.seed);
  }
  if (input.compare) {
    params.set('compare', '1');
  }
  if (input.clean) {
    params.set('clean', '1');
  }

  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

/**
 * Construct a shareable absolute URL reflecting current store state + optional overrides.
 * Intended for DirectorDock "Copy Share Link" and presentation deep links.
 */
export function buildShareUrl(overrides: ShareUrlOverrides = {}): string {
  const state = useAppStore.getState();
  const flags = getUrlViewFlags();

  const resolvedFlowId =
    overrides.flowId !== undefined ? overrides.flowId : state.activeFlowId;
  const flow = getFlowById(resolvedFlowId);
  const isSwitchingFlow =
    overrides.flowId !== undefined && overrides.flowId !== state.activeFlowId;

  const brand = resolveBrandLock(
    overrides.brand ?? (isSwitchingFlow && flow ? flow.defaultBrand : state.brand)
  );
  const variant: DesignVariant = 'proposal';
  const lang =
    overrides.lang ??
    (isSwitchingFlow && flow?.defaultLang ? flow.defaultLang : state.lang);
  const rawPage =
    overrides.page ?? (isSwitchingFlow && flow ? flow.entryPage : state.activePage);
  const page: RoutePage =
    brand === 'we' && (rawPage === 'recipes-list' || rawPage === 'recipes-detail')
      ? 'search'
      : rawPage;
  const productId =
    overrides.productId ??
    (page === 'pdp'
      ? isSwitchingFlow && flow?.entryProductId
        ? flow.entryProductId
        : state.activeProductId
      : undefined);
  const recipeId =
    overrides.recipeId ??
    (page === 'recipes-detail'
      ? isSwitchingFlow && flow?.entryRecipeId
        ? flow.entryRecipeId
        : state.activeRecipeId
      : undefined);
  const collectionId =
    overrides.collectionId ??
    (page === 'collection' ? state.activeCollectionId : undefined);
  const couponId =
    overrides.couponId ??
    (page === 'coupon-landing' ? state.activeLandingCouponId : undefined);
  const seed =
    overrides.seed ??
    (isSwitchingFlow && flow ? flow.seedPresetId : state.activeSeedId);
  const compare = overrides.compare ?? flags.compare;
  const clean = overrides.clean ?? flags.clean;

  const pathAndSearch = buildCanonicalPathAndSearch({
    brand,
    variant,
    lang,
    flowId: flow ? flow.id : null,
    page,
    productId,
    recipeId,
    collectionId,
    couponId,
    seed,
    compare,
    clean,
  });

  const origin =
    overrides.origin ??
    (typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://wellcome-app.vercel.app');

  return `${origin.replace(/\/+$/, '')}${pathAndSearch}`;
}

// ============================================================================
// Bidirectional Hydration & History Synchronization Engine
// ============================================================================
interface SyncedSnapshot {
  brand: BrandId;
  variant: DesignVariant;
  lang: AppLang;
  activePage: RoutePage;
  activeProductId: string;
  activeRecipeId: string;
  activeCollectionId: CollectionLandingId;
  activeLandingCouponId: string;
  activeFlowId: string | null;
  activeSeedId: SeedPresetId;
}

let hasInitialHydrated = false;
let isApplyingPopState = false;
let currentHistoryIndex = 0;
let lastSynced: SyncedSnapshot | null = null;
let scheduledMode: 'replace' | 'push' | null = null;

function readStoreSnapshot(): SyncedSnapshot {
  const s = useAppStore.getState();
  return {
    brand: s.brand,
    variant: s.variant,
    lang: s.lang,
    activePage: s.activePage,
    activeProductId: s.activeProductId,
    activeRecipeId: s.activeRecipeId,
    activeCollectionId: s.activeCollectionId,
    activeLandingCouponId: s.activeLandingCouponId,
    activeFlowId: s.activeFlowId,
    activeSeedId: s.activeSeedId,
  };
}

function syncBrowserUrl(mode: 'push' | 'replace'): void {
  if (typeof window === 'undefined') return;

  const snap = readStoreSnapshot();
  const flags = getUrlViewFlags();
  const relativeTarget = buildCanonicalPathAndSearch({
    brand: snap.brand,
    variant: snap.variant,
    lang: snap.lang,
    flowId: snap.activeFlowId,
    page: snap.activePage,
    productId: snap.activeProductId,
    recipeId: snap.activeRecipeId,
    collectionId: snap.activeCollectionId,
    couponId: snap.activeLandingCouponId,
    seed: snap.activeSeedId,
    compare: flags.compare,
    clean: flags.clean,
  });

  const currentRelative = `${window.location.pathname}${window.location.search}`;
  const currentHistoryState = window.history.state;

  if (mode === 'push' && relativeTarget !== currentRelative) {
    currentHistoryIndex += 1;
    const nextHistoryState: UrlHistoryState = {
      __wellcomeUrlSync: true,
      index: currentHistoryIndex,
      page: snap.activePage,
      productId: snap.activeProductId,
      recipeId: snap.activeRecipeId,
      collectionId: snap.activeCollectionId,
      couponId: snap.activeLandingCouponId,
      flowId: snap.activeFlowId,
    };
    window.history.pushState(nextHistoryState, '', relativeTarget);
  } else if (
    relativeTarget !== currentRelative ||
    !isUrlHistoryState(currentHistoryState)
  ) {
    const nextHistoryState: UrlHistoryState = {
      __wellcomeUrlSync: true,
      index: currentHistoryIndex,
      page: snap.activePage,
      productId: snap.activeProductId,
      recipeId: snap.activeRecipeId,
      collectionId: snap.activeCollectionId,
      couponId: snap.activeLandingCouponId,
      flowId: snap.activeFlowId,
    };
    window.history.replaceState(nextHistoryState, '', relativeTarget);
  }

  syncDocumentMeta({
    brand: snap.brand,
    variant: snap.variant,
    lang: snap.lang,
    activePage: snap.activePage,
    activeFlowId: snap.activeFlowId,
  });

  lastSynced = snap;
}

function scheduleStoreToUrlSync(mode: 'push' | 'replace'): void {
  if (scheduledMode === null) {
    scheduledMode = mode;
    queueMicrotask(() => {
      const resolvedMode = scheduledMode ?? 'replace';
      scheduledMode = null;
      if (isApplyingPopState) return;
      syncBrowserUrl(resolvedMode);
    });
  } else if (mode === 'push') {
    scheduledMode = 'push';
  }
}

/**
 * Hydrate Zustand store from the current browser URL once on startup.
 * Safe to invoke before createRoot().render() so the first frame renders with exact URL state.
 */
export function hydrateStoreFromUrl(): void {
  if (typeof window === 'undefined' || hasInitialHydrated) return;
  hasInitialHydrated = true;

  const parsed = parseLocationToUrlState();
  const current = useAppStore.getState();
  const flow = getFlowById(parsed.flowId);

  // 1. Update compare / clean view flags
  updateViewFlagsInternal({
    compare: parsed.compare ?? false,
    clean: parsed.clean ?? false,
  });

  // 2. Load scenario seed when explicitly specified OR entering a flow
  const targetSeed = parsed.seed ?? flow?.seedPresetId;
  if (targetSeed) {
    current.loadSeedPreset(targetSeed, true);
  }

  // 3. Resolve theme triplet: explicit query > legacy path > flow default > current store default
  const resolvedBrand = resolveBrandLock(
    parsed.brand ?? flow?.defaultBrand ?? current.brand
  );
  const resolvedVariant: DesignVariant = 'proposal';
  const resolvedLang = parsed.lang ?? flow?.defaultLang ?? current.lang;
  const resolvedAppTheme = computeAppTheme(
    resolvedBrand,
    resolvedVariant,
    resolvedLang
  );

  // 4. Resolve landing page & product: explicit page > explicit step > flow entry > current page
  const matchedStep =
    flow &&
    parsed.stepIndex !== undefined &&
    parsed.stepIndex >= 0 &&
    parsed.stepIndex < flow.steps.length
      ? flow.steps[parsed.stepIndex]
      : undefined;

  const rawResolvedPage: RoutePage =
    parsed.page ?? matchedStep?.page ?? flow?.entryPage ?? current.activePage;
  const resolvedPage: RoutePage =
    resolvedBrand === 'we' &&
    (rawResolvedPage === 'recipes-list' || rawResolvedPage === 'recipes-detail')
      ? 'search'
      : rawResolvedPage;
  const resolvedProductId: string =
    parsed.productId ??
    matchedStep?.productId ??
    flow?.entryProductId ??
    current.activeProductId;
  const resolvedRecipeId: string =
    parsed.recipeId ??
    matchedStep?.recipeId ??
    flow?.entryRecipeId ??
    current.activeRecipeId;
  const resolvedCollectionId: CollectionLandingId =
    parsed.collectionId ?? current.activeCollectionId;
  const resolvedCouponId: string =
    parsed.couponId ?? current.activeLandingCouponId;

  useAppStore.setState({
    brand: resolvedBrand,
    variant: resolvedVariant,
    lang: resolvedLang,
    appTheme: resolvedAppTheme,
    activeFlowId: flow ? flow.id : null,
    activePage: resolvedPage,
    activeProductId: resolvedProductId,
    activeRecipeId: resolvedRecipeId,
    activeCollectionId: resolvedCollectionId,
    activeLandingCouponId: resolvedCouponId,
    history: [],
    navTransition: 'none',
    prevRouteSnapshot: null,
    restoreScrollY: 0,
  });

  if (isUrlHistoryState(window.history.state)) {
    currentHistoryIndex = window.history.state.index;
  } else {
    currentHistoryIndex = 0;
  }

  syncBrowserUrl('replace');
}

function handlePopState(event: PopStateEvent): void {
  if (typeof window === 'undefined') return;

  isApplyingPopState = true;
  try {
    const parsed = parseLocationToUrlState();
    const current = useAppStore.getState();
    const flow = getFlowById(parsed.flowId);
    const poppedState = isUrlHistoryState(event.state) ? event.state : null;

    const prevIndex = currentHistoryIndex;
    const nextIndex = poppedState ? poppedState.index : 0;
    const isMovingBack = nextIndex < prevIndex;
    currentHistoryIndex = nextIndex;

    updateViewFlagsInternal({
      compare: parsed.compare ?? false,
      clean: parsed.clean ?? false,
    });

    // Only reload seed during popstate if explicitly changed from current seed
    const explicitOrFlowSeed = parsed.seed ?? flow?.seedPresetId;
    if (explicitOrFlowSeed && explicitOrFlowSeed !== current.activeSeedId) {
      current.loadSeedPreset(explicitOrFlowSeed, true);
    }

    const latest = useAppStore.getState();
    const resolvedBrand = resolveBrandLock(
      parsed.brand ?? flow?.defaultBrand ?? latest.brand
    );
    const resolvedVariant: DesignVariant = 'proposal';
    const resolvedLang = parsed.lang ?? flow?.defaultLang ?? latest.lang;
    const resolvedAppTheme = computeAppTheme(
      resolvedBrand,
      resolvedVariant,
      resolvedLang
    );

    const matchedStep =
      flow &&
      parsed.stepIndex !== undefined &&
      parsed.stepIndex >= 0 &&
      parsed.stepIndex < flow.steps.length
        ? flow.steps[parsed.stepIndex]
        : undefined;

    const rawTargetPage: RoutePage =
      parsed.page ??
      poppedState?.page ??
      matchedStep?.page ??
      flow?.entryPage ??
      'home';
    const targetPage: RoutePage =
      resolvedBrand === 'we' &&
      (rawTargetPage === 'recipes-list' || rawTargetPage === 'recipes-detail')
        ? 'search'
        : rawTargetPage;
    const targetProductId: string =
      parsed.productId ??
      poppedState?.productId ??
      matchedStep?.productId ??
      flow?.entryProductId ??
      latest.activeProductId;
    const targetRecipeId: string =
      parsed.recipeId ??
      poppedState?.recipeId ??
      matchedStep?.recipeId ??
      flow?.entryRecipeId ??
      latest.activeRecipeId;
    const targetCollectionId: CollectionLandingId =
      parsed.collectionId ??
      poppedState?.collectionId ??
      latest.activeCollectionId;
    const targetCouponId: string =
      parsed.couponId ??
      poppedState?.couponId ??
      latest.activeLandingCouponId;
    const targetFlowId = flow ? flow.id : null;

    // Apply theme/flow updates silently without invoking legacy syncBrowserThemeMeta
    useAppStore.setState({
      brand: resolvedBrand,
      variant: resolvedVariant,
      lang: resolvedLang,
      appTheme: resolvedAppTheme,
      activeFlowId: targetFlowId,
      activeRecipeId: targetRecipeId,
      activeCollectionId: targetCollectionId,
      activeLandingCouponId: targetCouponId,
    });

    const pageChanged =
      targetPage !== latest.activePage ||
      (targetPage === 'pdp' && targetProductId !== latest.activeProductId) ||
      (targetPage === 'recipes-detail' && targetRecipeId !== latest.activeRecipeId) ||
      (targetPage === 'collection' && targetCollectionId !== latest.activeCollectionId) ||
      (targetPage === 'coupon-landing' && targetCouponId !== latest.activeLandingCouponId);

    if (pageChanged) {
      const topHistory = latest.history[latest.history.length - 1];
      if (
        isMovingBack &&
        topHistory &&
        topHistory.page === targetPage &&
        (targetPage !== 'pdp' ||
          !topHistory.productId ||
          topHistory.productId === targetProductId)
      ) {
        // Trigger native iOS pop animation and scroll restoration
        useAppStore.getState().goBack();
      } else {
        const currentScrollY = window.scrollY;
        const transition =
          ROOT_TAB_PAGES.has(latest.activePage) && ROOT_TAB_PAGES.has(targetPage)
            ? 'tab'
            : isMovingBack
              ? latest.activePage === 'login'
                ? 'modal-dismiss'
                : 'pop'
              : targetPage === 'login'
                ? 'modal'
                : 'push';

        useAppStore.setState({
          activePage: targetPage,
          activeProductId: targetProductId,
          history: isMovingBack
            ? latest.history.slice(0, -1)
            : [
                ...latest.history.slice(-15),
                {
                  page: latest.activePage,
                  productId: latest.activeProductId,
                  scrollY: currentScrollY,
                },
              ],
          navTransition: transition,
          navTransitionKey: latest.navTransitionKey + 1,
          prevRouteSnapshot:
            transition === 'tab'
              ? null
              : {
                  page: latest.activePage,
                  productId: latest.activeProductId,
                  scrollY: currentScrollY,
                },
          restoreScrollY: 0,
        });

        if (transition === 'tab') {
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        }
      }
    }

    const finalSnap = readStoreSnapshot();
    syncDocumentMeta({
      brand: finalSnap.brand,
      variant: finalSnap.variant,
      lang: finalSnap.lang,
      activePage: finalSnap.activePage,
      activeFlowId: finalSnap.activeFlowId,
    });
    lastSynced = finalSnap;
  } finally {
    isApplyingPopState = false;
  }
}

/**
 * React hook bridging Zustand store <-> Browser URL / History API.
 * - Hydrates initial URL on first run (idempotent with pre-render hydrateStoreFromUrl).
 * - Pushes history entries on page/product/flow navigation so browser Back/Forward works natively.
 * - Replaces history entries on pure brand/variant/lang/seed changes without polluting Back stack.
 * - Runs store->URL sync in a coalesced microtask so legacy syncBrowserThemeMeta calls in
 *   useAppStore.ts are immediately canonicalized back to the true route & query params.
 */
export function useUrlSync(): void {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (!hasInitialHydrated) {
      hydrateStoreFromUrl();
    } else {
      syncBrowserUrl('replace');
    }

    const unsubscribe = useAppStore.subscribe((state) => {
      if (isApplyingPopState) return;

      const prev = lastSynced;
      const isNavChange =
        prev !== null &&
        (state.activePage !== prev.activePage ||
          (state.activePage === 'pdp' &&
            state.activeProductId !== prev.activeProductId) ||
          (state.activePage === 'recipes-detail' &&
            state.activeRecipeId !== prev.activeRecipeId) ||
          (state.activePage === 'collection' &&
            state.activeCollectionId !== prev.activeCollectionId) ||
          (state.activePage === 'coupon-landing' &&
            state.activeLandingCouponId !== prev.activeLandingCouponId) ||
          state.activeFlowId !== prev.activeFlowId);

      // Always schedule a microtask check so even theme actions that trigger legacy
      // syncBrowserThemeMeta (which overwrites pathname to /mp or /wellcome-hk)
      // are immediately restored to the canonical URL before browser paint.
      scheduleStoreToUrlSync(isNavChange ? 'push' : 'replace');
    });

    window.addEventListener('popstate', handlePopState);

    return () => {
      unsubscribe();
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);
}

/**
 * Lightweight zero-DOM bridge component mounted in src/main.tsx alongside <App />.
 */
export const UrlSyncBridge: React.FC = () => {
  useUrlSync();
  return null;
};
