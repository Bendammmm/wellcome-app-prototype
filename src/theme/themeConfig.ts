import { useMemo } from 'react';
import type { AppLang, AppTheme, BrandId, DesignVariant } from '../types';
import { useEffectiveViewport } from '../components/director/ViewportContext';

export interface BrandThemeTokens {
  theme: AppTheme;
  brand: BrandId;
  variant: DesignVariant;
  lang: AppLang;
  isMp: boolean;
  isMpBefore: boolean;
  isMpOpt1: boolean;
  isTc: boolean;
  brandName: string;
  /** Primary brand accent (#E40032 WE | #155D2D MP Baseline | #28443C MP Proposal Brand 500) */
  primary: string;
  /** Price text color (#E40032 WE | #155D2D MP Baseline | #426D5E MP Proposal Brand 400) */
  priceColor: string;
  /** Soft tint background for pills/badges/chips (#FFF0F2 WE | #EBF3ED Baseline | #E3EFE8 Proposal) */
  primarySoftBg: string;
  /** Softest brand tint (#FFF6F5 WE | #F2F7F4 Baseline | #F3F8F5 Proposal) */
  brand50: string;
  /** Brand scale 100–700 */
  brand100: string;
  brand200: string;
  brand300: string;
  brand400: string;
  brand700: string;
  /** Secondary accent pill (e.g. Top Sales active pill: #155D2D Baseline | #0F3655 Proposal) */
  accentBlue: string;
  /** Brand Blue scale 50–700 (MP Proposal blue scale; falls back to brand scale on WE / MP Baseline) */
  blue50: string;
  blue100: string;
  blue200: string;
  blue300: string;
  blue400: string;
  blue500: string;
  blue700: string;
  /** Gold accent (#FFCF00 WE | #E5C89C Baseline | #DDB97D Proposal) */
  gold: string;
  /** Sage accent for Fresh pre-order tag (#2C8232 WE | #155D2D Baseline | #9CAF88 Proposal) */
  sage: string;
  /** Page canvas background (#F7F7F7 WE | #F7F5F0 MP) */
  canvasBg: string;
  /** Section / floor heading color (#1A1A1A WE & Baseline | #28443C Proposal) */
  headingColor: string;
  /** Section / floor heading font family */
  headingFont: string;
  /** Editorial hero / price display font family */
  heroFont: string;
  /** Ad banner overlay headline font family (stays Lora on MP Proposal even in TC) */
  adHeroFont: string;
  /** Feed active tab color (#E40032 WE | #155D2D MP Baseline | #28443C MP Proposal) */
  feedTabActive: string;
  /** Threshold bar bg (#FFF2EB WE | #FFFFFF MP) */
  thresholdBg: string;
  /** Threshold bar accent (#FF5800 WE | #155D2D MP Baseline | #28443C MP Proposal) */
  thresholdAccent: string;
  /** TabBar background (#FFFFFF WE | #000000 MP Baseline | #28443C MP Proposal) */
  tabBarBg: string;
  /** TabBar active color (#E40032 WE | #FFFFFF MP Baseline | #DDB97D MP Proposal) */
  tabBarActive: string;
  /** TabBar inactive color (#858585 across WE & MP) */
  tabBarInactive: string;
  /** Shape & Spacing Tokens */
  ctaRadius: string;
  cardRadius: string;
  sheetRadius: string;
  pageInset: string;
  sectionGap: string;
  modulePad: string;
  /** Theme-specific SVG icon set (WE vs MP Baseline vs MP Proposal) */
  icons: {
    tabHome: string;
    tabCategories: string;
    tabYuuId: string;
    tabAi: string;
    tabCart: string;
    tabMe: string;
    addmoreCart: string;
    bellNotice: string;
    store: string;
    truck: string;
    qrScan: string;
    search: string;
    edit: string;
  };
}

function resolveTriplet(
  themeOrBrand: AppTheme | BrandId,
  variant?: DesignVariant,
  lang?: AppLang
): { brand: BrandId; variant: DesignVariant; lang: AppLang; theme: AppTheme } {
  if (themeOrBrand === 'mp') {
    const v: DesignVariant = variant ?? 'proposal';
    const l: AppLang = lang ?? 'en';
    const theme: AppTheme =
      v === 'baseline'
        ? l === 'tc'
          ? 'mp-before-tc'
          : 'mp-before'
        : l === 'tc'
          ? 'mp-opt1-tc'
          : 'mp-opt1';
    return { brand: 'mp', variant: v, lang: l, theme };
  }

  if (themeOrBrand === 'we') {
    return {
      brand: 'we',
      variant: variant ?? 'proposal',
      lang: lang ?? 'en',
      theme: 'we',
    };
  }

  switch (themeOrBrand) {
    case 'mp-before':
      return { brand: 'mp', variant: 'baseline', lang: 'en', theme: 'mp-before' };
    case 'mp-before-tc':
      return { brand: 'mp', variant: 'baseline', lang: 'tc', theme: 'mp-before-tc' };
    case 'mp-opt1-tc':
      return { brand: 'mp', variant: 'proposal', lang: 'tc', theme: 'mp-opt1-tc' };
    case 'mp-opt1':
    default:
      return { brand: 'mp', variant: 'proposal', lang: 'en', theme: 'mp-opt1' };
  }
}

export function getThemeTokens(theme: AppTheme): BrandThemeTokens;
export function getThemeTokens(
  brand: BrandId,
  variant?: DesignVariant,
  lang?: AppLang
): BrandThemeTokens;
export function getThemeTokens(
  themeOrBrand: AppTheme | BrandId,
  variantArg?: DesignVariant,
  langArg?: AppLang
): BrandThemeTokens {
  const { brand, variant, lang, theme } = resolveTriplet(
    themeOrBrand,
    variantArg,
    langArg
  );
  const isTc = lang === 'tc';

  if (brand === 'mp' && variant === 'baseline') {
    return {
      theme,
      brand,
      variant,
      lang,
      isMp: true,
      isMpBefore: true,
      isMpOpt1: false,
      isTc,
      brandName: 'Market Place',
      primary: '#155D2D',
      priceColor: '#155D2D',
      primarySoftBg: '#EBF3ED',
      brand50: '#F2F7F4',
      brand100: '#EBF3ED',
      brand200: '#CDE3D4',
      brand300: '#9CC7AA',
      brand400: '#1F7A3E',
      brand700: '#0E401F',
      accentBlue: '#155D2D',
      blue50: '#F2F7F4',
      blue100: '#EBF3ED',
      blue200: '#CDE3D4',
      blue300: '#9CC7AA',
      blue400: '#155D2D',
      blue500: '#155D2D',
      blue700: '#0E401F',
      gold: '#E5C89C',
      sage: '#155D2D',
      canvasBg: '#F7F5F0',
      headingColor: '#1A1A1A',
      headingFont: "'Noto Serif HK', Georgia, serif",
      heroFont: "'Noto Serif HK', Georgia, serif",
      adHeroFont: "'Noto Serif HK', Georgia, serif",
      feedTabActive: '#155D2D',
      thresholdBg: '#FFFFFF',
      thresholdAccent: '#155D2D',
      tabBarBg: '#000000',
      tabBarActive: '#FFFFFF',
      tabBarInactive: '#858585',
      ctaRadius: '0px',
      cardRadius: '0px',
      sheetRadius: '0px',
      pageInset: '0px',
      sectionGap: '12px',
      modulePad: '16px',
      icons: {
        tabHome: '/assets/figma/icons-mp-before/tab-home.svg',
        tabCategories: '/assets/figma/icons-mp-before/tab-categories.svg',
        tabYuuId: '/assets/figma/icons-mp-before/tab-yuuid.svg',
        tabAi: '/assets/figma/icons-mp-before/tab-ai.svg',
        tabCart: '/assets/figma/icons-mp-before/tab-cart.svg',
        tabMe: '/assets/figma/icons-mp-before/tab-me.svg',
        addmoreCart: '/assets/figma/icons-mp-before/addmore-cart.svg',
        bellNotice: '/assets/figma/icons-mp-before/bell-notice.svg',
        store: '/assets/figma/icons-mp-before/store.svg',
        truck: '/assets/figma/icons-mp-before/truck.svg',
        qrScan: '/assets/figma/icons-mp-before/qr-scan.svg',
        search: '/assets/figma/icons-mp-before/search.svg',
        edit: '/assets/figma/icons-mp-before/edit.svg',
      },
    };
  }

  if (brand === 'mp') {
    return {
      theme,
      brand,
      variant,
      lang,
      isMp: true,
      isMpBefore: false,
      isMpOpt1: true,
      isTc,
      brandName: 'Market Place',
      primary: '#28443C',
      priceColor: '#426D5E',
      primarySoftBg: '#E3EFE8',
      brand50: '#F3F8F5',
      brand100: '#E3EFE8',
      brand200: '#C5DCD0',
      brand300: '#A0C4B3',
      brand400: '#426D5E',
      brand700: '#192D26',
      accentBlue: '#0F3655',
      blue50: '#F3F8FC',
      blue100: '#E4EFF7',
      blue200: '#C5DCEB',
      blue300: '#97BFD8',
      blue400: '#2B5979',
      blue500: '#0F3655',
      blue700: '#08263D',
      gold: '#DDB97D',
      sage: '#9CAF88',
      canvasBg: '#F7F5F0',
      headingColor: '#1A1A1A',
      headingFont: isTc ? "'Noto Sans TC', 'Noto Sans', sans-serif" : "'Lora', Georgia, serif",
      heroFont: "'Lora', Georgia, serif",
      adHeroFont: "'Lora', Georgia, serif",
      feedTabActive: '#28443C',
      thresholdBg: '#FFFFFF',
      thresholdAccent: '#28443C',
      tabBarBg: '#28443C',
      tabBarActive: '#DDB97D',
      tabBarInactive: '#858585',
      ctaRadius: '0px',
      cardRadius: '0px',
      sheetRadius: '0px',
      pageInset: '0px',
      sectionGap: '12px',
      modulePad: '16px',
      icons: {
        tabHome: '/assets/figma/icons-mp-opt1/tab-home.svg',
        tabCategories: '/assets/figma/icons-mp-opt1/tab-categories.svg',
        tabYuuId: '/assets/figma/icons-mp-opt1/tab-yuuid.svg',
        tabAi: '/assets/figma/icons-mp-opt1/tab-ai.svg',
        tabCart: '/assets/figma/icons-mp-opt1/tab-cart.svg',
        tabMe: '/assets/figma/icons-mp-opt1/tab-me.svg',
        addmoreCart: '/assets/figma/icons-mp-opt1/addmore-cart.svg',
        bellNotice: '/assets/figma/icons-mp-opt1/bell-notice.svg',
        store: '/assets/figma/icons-mp-opt1/store.svg',
        truck: '/assets/figma/icons-mp-opt1/truck.svg',
        qrScan: '/assets/figma/icons-mp-opt1/qr-scan.svg',
        search: '/assets/figma/icons-mp-opt1/search.svg',
        edit: '/assets/figma/icons-mp-opt1/edit.svg',
      },
    };
  }

  return {
    theme: 'we',
    brand: 'we',
    variant,
    lang,
    isMp: false,
    isMpBefore: false,
    isMpOpt1: false,
    isTc,
    brandName: 'Wellcome',
    primary: '#E40032',
    priceColor: '#E40032',
    primarySoftBg: '#FFF0F2',
    brand50: '#FFF6F5',
    brand100: '#FFF0F2',
    brand200: '#FFD6DC',
    brand300: '#FFA8B5',
    brand400: '#E40032',
    brand700: '#A80024',
    accentBlue: '#E40032',
    blue50: '#FFF6F5',
    blue100: '#FFF0F2',
    blue200: '#FFD6DC',
    blue300: '#FFA8B5',
    blue400: '#E40032',
    blue500: '#E40032',
    blue700: '#A80024',
    gold: '#FFCF00',
    sage: '#2C8232',
    canvasBg: '#F7F7F7',
    headingColor: '#1A1A1A',
    headingFont: isTc ? "'Noto Sans TC', 'Noto Sans', sans-serif" : "'Noto Sans', sans-serif",
    heroFont: "'Noto Sans', sans-serif",
    adHeroFont: "'Noto Sans', sans-serif",
    feedTabActive: '#E40032',
    thresholdBg: '#FFF2EB',
    thresholdAccent: '#FF5800',
    tabBarBg: '#FFFFFF',
    tabBarActive: '#E40032',
    tabBarInactive: '#858585',
    ctaRadius: '8px',
    cardRadius: '8px',
    sheetRadius: '16px',
    pageInset: '8px',
    sectionGap: '8px',
    modulePad: '12px',
    icons: {
      tabHome: '/assets/figma/icons/tab-home.svg',
      tabCategories: '/assets/figma/icons/tab-categories.svg',
      tabYuuId: '/assets/figma/icons/tab-yuuid.svg',
      tabAi: '/assets/figma/icons/tab-ai.svg',
      tabCart: '/assets/figma/icons/tab-cart.svg',
      tabMe: '/assets/figma/icons/tab-me.svg',
      addmoreCart: '/assets/figma/icons/addmore-cart.svg',
      bellNotice: '/assets/figma/icons/bell-notice.svg',
      store: '/assets/figma/icons/store.svg',
      truck: '/assets/figma/icons/truck.svg',
      qrScan: '/assets/figma/icons/qr-scan.svg',
      search: '/assets/figma/icons/search.svg',
      edit: '/assets/figma/icons/edit.svg',
    },
  };
}

/**
 * React hook returning `BrandThemeTokens` scoped to the nearest `ViewportContext`
 * (e.g. SplitCompareStage left/right phone), falling back to global `useAppStore`.
 */
export function useEffectiveTheme(): BrandThemeTokens {
  const { brand, variant, lang } = useEffectiveViewport();
  return useMemo(
    () => getThemeTokens(brand, variant, lang),
    [brand, variant, lang]
  );
}
