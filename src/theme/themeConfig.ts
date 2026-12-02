import type { AppTheme } from '../types';

export interface BrandThemeTokens {
  theme: AppTheme;
  isMp: boolean;
  isMpBefore: boolean;
  isMpOpt1: boolean;
  isTc: boolean;
  brandName: string;
  /** Primary brand accent (#E40032 WE | #155D2D MP Before | #28443C MP Opt1 Brand 500) */
  primary: string;
  /** Price text color (#E40032 WE | #155D2D MP Before | #426D5E MP Opt1 Brand 400) */
  priceColor: string;
  /** Soft tint background for pills/badges/chips (#FFF0F2 WE | #EBF3ED Before | #E3EFE8 Opt1 Brand 100) */
  primarySoftBg: string;
  /** Softest brand tint (#FFF6F5 WE | #F2F7F4 Before | #F3F8F5 Opt1 Brand 50) */
  brand50: string;
  /** Brand scale 100–700 */
  brand100: string;
  brand200: string;
  brand300: string;
  brand400: string;
  brand700: string;
  /** Secondary accent pill (e.g. Top Sales active pill: #155D2D Before | #0F3655 Opt1) */
  accentBlue: string;
  /** Gold accent (#E5C89C Before | #DDB97D Opt1) */
  gold: string;
  /** Sage accent for Fresh pre-order tag (#155D2D Before | #9CAF88 Opt1) */
  sage: string;
  /** Page canvas background (#F7F7F7 WE & Before | #F7F5F0 Opt1) */
  canvasBg: string;
  /** Section / floor heading color (#1A1A1A WE & Before | #28443C Opt1) */
  headingColor: string;
  /** Section / floor heading font family */
  headingFont: string;
  /** Editorial hero / price display font family */
  heroFont: string;
  /** Ad banner overlay headline font family (stays Lora on New even in TC) */
  adHeroFont: string;
  /** Feed active tab color (#E40032 WE & MP Before | #28443C MP Opt1) */
  feedTabActive: string;
  /** Threshold bar bg (#FFF2EB WE & MP Before | #F7F5F0 MP Opt1) */
  thresholdBg: string;
  /** Threshold bar accent (#FF5800/#E40032 WE & MP Before | #28443C MP Opt1) */
  thresholdAccent: string;
  /** TabBar background (#FFFFFF WE | #000000 MP Before | #28443C MP Opt1) */
  tabBarBg: string;
  /** TabBar active color (#E40032 WE | #FFFFFF MP Before | #DDB97D MP Opt1) */
  tabBarActive: string;
  /** TabBar inactive color (#858585 WE | rgba(255,255,255,0.6) MP Before | rgba(255,255,255,0.68) MP Opt1) */
  tabBarInactive: string;
  /** CTA button border radius */
  ctaRadius: string;
  /** Theme-specific SVG icon set (WE vs MP Before vs MP Option 1) */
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

export function getThemeTokens(theme: AppTheme): BrandThemeTokens {
  if (theme === 'mp-before' || theme === 'mp-before-tc') {
    const isTc = theme === 'mp-before-tc';
    return {
      theme,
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
      gold: '#E5C89C',
      sage: '#155D2D',
      canvasBg: '#F7F5F0',
      headingColor: '#1A1A1A',
      headingFont: "'Noto Serif HK', Georgia, serif",
      heroFont: "'Noto Serif HK', Georgia, serif",
      adHeroFont: "'Noto Serif HK', Georgia, serif",
      feedTabActive: '#155D2D',
      thresholdBg: '#FFF2EB',
      thresholdAccent: '#FF5800',
      tabBarBg: '#000000',
      tabBarActive: '#FFFFFF',
      tabBarInactive: 'rgba(255, 255, 255, 0.6)',
      ctaRadius: '0px',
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

  if (theme === 'mp-opt1' || theme === 'mp-opt1-tc') {
    const isTc = theme === 'mp-opt1-tc';
    return {
      theme,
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
      gold: '#DDB97D',
      sage: '#9CAF88',
      canvasBg: '#F7F5F0',
      headingColor: '#28443C',
      headingFont: isTc ? "'Noto Sans TC', 'Noto Sans', sans-serif" : "'Lora', Georgia, serif",
      heroFont: "'Lora', Georgia, serif",
      adHeroFont: "'Lora', Georgia, serif",
      feedTabActive: '#28443C',
      thresholdBg: '#FFFFFF',
      thresholdAccent: '#28443C',
      tabBarBg: '#28443C',
      tabBarActive: '#DDB97D',
      tabBarInactive: 'rgba(255, 255, 255, 0.6)',
      ctaRadius: '0px',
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
    isMp: false,
    isMpBefore: false,
    isMpOpt1: false,
    isTc: false,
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
    gold: '#FFCF00',
    sage: '#2C8232',
    canvasBg: '#F7F7F7',
    headingColor: '#1A1A1A',
    headingFont: "'Noto Sans', sans-serif",
    heroFont: "'Noto Sans', sans-serif",
    adHeroFont: "'Noto Sans', sans-serif",
    feedTabActive: '#E40032',
    thresholdBg: '#FFF2EB',
    thresholdAccent: '#FF5800',
    tabBarBg: '#FFFFFF',
    tabBarActive: '#E40032',
    tabBarInactive: '#858585',
    ctaRadius: '8px',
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
