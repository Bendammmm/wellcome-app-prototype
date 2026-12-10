import React, { useMemo, useState } from 'react';
import { PRODUCTS, DELIVERY_ADDRESSES, PICKUP_STORES } from '../../data/catalog';
import { useAppStore } from '../../store/useAppStore';
import { useEffectiveViewport } from '../../components/director/ViewportContext';
import { useI18n } from '../../i18n/mpTc';
import type { FulfillmentMode, Product, ProductBadgeType } from '../../types';
import { BrandIcon, type BrandIconName } from '../../components/shared/BrandIcon';
import { Module } from '../../components/shared/Module';
import { SearchBar } from '../../components/shared/SearchBar';
import { FilterPill } from '../../components/shared/FilterPill';
import { UnderlineTabs } from '../../components/shared/UnderlineTabs';
import { CurvedFolderTabs } from '../../components/shared/CurvedFolderTabs';
import { ProductAddControl } from '../../components/shared/ProductAddControl';
import { CartCountBadge } from '../../components/shared/CartCountBadge';
import { ProductBadge } from '../../components/shared/ProductBadge';
import { PromoTag } from '../../components/shared/PromoTag';
import { ThresholdProgressBar } from '../../components/shared/ThresholdProgressBar';
import { ProductCard } from '../../components/shared/ProductCard';
import { BrandStatement } from '../../components/shared/BrandStatement';
import { QuantityStepper } from '../../components/shared/QuantityStepper';

const SECTION_ANCHORS = [
  { id: 'tokens', en: 'Tokens', tc: '色彩字體' },
  { id: 'search', en: 'SearchBar', tc: '搜尋欄' },
  { id: 'nav-tabs', en: 'Pills & Tabs', tc: '標籤頁籤' },
  { id: 'buttons', en: 'Buttons & Badges', tc: '按鈕角標' },
  { id: 'toast', en: 'Toast', tc: '輕提示' },
  { id: 'threshold', en: 'Threshold', tc: '湊單進度' },
  { id: 'cards', en: 'Cards & Seal', tc: '商品卡' },
  { id: 'drawers', en: 'Drawers', tc: '全高抽屜' },
  { id: 'icons', en: 'Icons (62)', tc: '圖標矩陣' },
] as const;

const ALL_BRAND_ICONS: readonly { groupEn: string; groupTc: string; icons: readonly BrandIconName[] }[] = [
  {
    groupEn: 'Bottom Navigation (6)',
    groupTc: '底部導航欄 (6)',
    icons: ['tab-home', 'tab-categories', 'tab-yuuid', 'tab-ai', 'tab-cart', 'tab-me'],
  },
  {
    groupEn: 'Header & General Navigation (15)',
    groupTc: '頂欄與通用導航 (15)',
    icons: [
      'chevron-left',
      'chevron-right',
      'chevron-down',
      'chevron-up',
      'arrow-right',
      'close',
      'search',
      'qr-scan',
      'qr-code',
      'share',
      'more',
      'settings',
      'edit',
      'trash',
      'copy',
    ],
  },
  {
    groupEn: 'Commerce & Fulfillment (16)',
    groupTc: '交易與履約 (16)',
    icons: [
      'store',
      'truck',
      'cnc-bag',
      'time-outline',
      'plus',
      'minus',
      'addmore-cart',
      'promo-outline',
      'ticket',
      'gift',
      'filter',
      'sort-price',
      'crosshair',
      'map-pin',
      'navigation',
      'clipboard-list',
    ],
  },
  {
    groupEn: 'Form & Status (13)',
    groupTc: '表單與狀態 (13)',
    icons: [
      'radio-checked',
      'radio-blank',
      'checkbox-checked',
      'checkbox-blank',
      'heart-outline',
      'heart-solid',
      'star-solid',
      'alert-circle',
      'alert-triangle',
      'info',
      'eye',
      'shield-check',
      'check',
    ],
  },
  {
    groupEn: 'Me & After-Sales (11)',
    groupTc: '個人中心與售後 (11)',
    icons: [
      'wallet',
      'package',
      'to-review',
      'refund',
      'credit-card',
      'help-agent',
      'survey',
      'user-circle',
      'award',
      'history',
      'bell-notice',
    ],
  },
];

const ALL_PRODUCT_BADGES: readonly ProductBadgeType[] = [
  'New',
  'Quality Pick',
  'Best Seller',
  'Only Here',
  'Limited Edition',
  'Our Own Brand',
  'Everyday Value',
  'Try it!',
];

const ORDER_TABS = [
  { id: 'All', label: 'All' },
  { id: 'To Pay', label: 'To Pay' },
  { id: 'To Ship', label: 'To Ship' },
  { id: 'To Receive', label: 'To Receive' },
  { id: 'To Review', label: 'To Review' },
] as const;

const EQUAL_TABS = [
  { id: 'All', label: 'All' },
  { id: 'Fruit', label: 'Fruit' },
  { id: 'Wine', label: 'Wine' },
] as const;

export const UIKitPage: React.FC = () => {
  const goBack = useAppStore((s) => s.goBack);
  const showToast = useAppStore((s) => s.showToast);
  const openFulfillmentSheet = useAppStore((s) => s.openFulfillmentSheet);
  const fulfillmentMode = useAppStore((s) => s.fulfillmentMode);
  const selectedAddressId = useAppStore((s) => s.selectedAddressId);
  const selectedStoreId = useAppStore((s) => s.selectedStoreId);

  const { brand, variant, lang } = useEffectiveViewport();
  const { isMp, isTc, t } = useI18n();

  const [activeAnchor, setActiveAnchor] = useState<string>('tokens');
  const [liveSearchState, setLiveSearchState] = useState<'filled' | 'activate'>('filled');
  const [liveSearchText, setLiveSearchText] = useState<string>(isTc ? '鮮奶' : 'Milk');
  const [activateDemoText, setActivateDemoText] = useState<string>(isTc ? '鮮奶' : 'Milk');
  const [selectedPill, setSelectedPill] = useState<string>('all');
  const [orderTab, setOrderTab] = useState<string>('All');
  const [equalTab, setEqualTab] = useState<string>('All');
  const [folderTab, setFolderTab] = useState<FulfillmentMode>('delivery');
  const [stepperQty, setStepperQty] = useState<number>(2);

  const specimenProducts = useMemo(() => {
    const baseA = PRODUCTS.find((p) => p.id === 'bin-180-wine') ?? PRODUCTS[0];
    const baseB = PRODUCTS.find((p) => p.id === 'zespri-kiwi') ?? PRODUCTS[1];
    const baseC = PRODUCTS.find((p) => p.id === 'fuji-apple') ?? PRODUCTS[2];
    const baseD = PRODUCTS.find((p) => p.id === 'nissin-bowl') ?? PRODUCTS[3];

    const comingSoonProduct: Product = {
      ...baseC,
      id: `${baseC.id}-uikit-soon`,
      badge: 'Coming soon',
      promoTags: undefined,
    };

    const oosProduct: Product = {
      ...baseD,
      id: `${baseD.id}-uikit-oos`,
      badge: undefined,
      isOutOfStock: true,
      promoTags: ['20% Off'],
    };

    return { baseA, baseB, comingSoonProduct, oosProduct };
  }, []);

  const activeDestinationLabel = useMemo(() => {
    if (fulfillmentMode === 'delivery') {
      const addr =
        DELIVERY_ADDRESSES.find((a) => a.id === selectedAddressId) ??
        DELIVERY_ADDRESSES[0];
      return `${t('Home Delivery')} · ${t(addr.title)}`;
    }
    const store =
      PICKUP_STORES.find((s) => s.id === selectedStoreId) ?? PICKUP_STORES[0];
    return `${t('Click & Collect')} · ${t(store.name)}`;
  }, [fulfillmentMode, selectedAddressId, selectedStoreId, t]);

  const scrollToSection = (id: string) => {
    setActiveAnchor(id);
    const el = document.getElementById(`uikit-sec-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const colorTokens = [
    {
      name: 'Brand Primary',
      varName: '--color-brand-primary',
      hex: isMp ? '#28443C' : '#E40032',
    },
    {
      name: 'Price Current',
      varName: '--color-price-current',
      hex: isMp ? '#426D5E' : '#E40032',
    },
    {
      name: 'Brand Tint',
      varName: '--color-brand-tint',
      hex: isMp ? '#E3EFE8' : '#FFF0F2',
    },
    {
      name: 'Accent Gold',
      varName: '--color-accent-gold',
      hex: isMp ? '#DDB97D' : '#FFCF00',
    },
    {
      name: 'Canvas',
      varName: '--color-surface-canvas',
      hex: isMp ? '#F7F5F0' : '#F7F7F7',
    },
    {
      name: 'Card',
      varName: '--color-surface-card',
      hex: '#FFFFFF',
    },
  ];

  const smallBtnStyle = isMp
    ? { borderRadius: '0px' }
    : { borderRadius: '4px' };

  return (
    <div className="min-h-dvh bg-canvas pb-[40px]">
      {/* Sticky Header + Section Jump Pills */}
      <header className="sticky top-0 z-30 bg-card border-b border-[var(--color-border-subtle)] pt-[env(safe-area-inset-top)]">
        <div className="h-[48px] px-[12px] flex items-center justify-between gap-[8px]">
          <button
            type="button"
            onClick={goBack}
            aria-label={t('Back')}
            className="w-[32px] h-[32px] flex items-center justify-center shrink-0"
          >
            <BrandIcon name="chevron-left" size={22} color="#1A1A1A" />
          </button>

          <div className="flex-1 min-w-0">
            <h1 className="text-[15px] leading-[20px] font-bold font-heading text-heading truncate">
              {isTc ? 'UI Kit · 組件庫總覽' : 'UI Kit · Component Library'}
            </h1>
            <p className="text-[10px] leading-[13px] text-[var(--color-text-muted)] truncate">
              {isMp ? 'Market Place (0px)' : 'Wellcome (8px)'} · {variant} ·{' '}
              {lang.toUpperCase()}
            </p>
          </div>

          <span
            className="px-[8px] py-[2px] rounded-full text-[10px] font-bold shrink-0"
            style={{
              backgroundColor: 'var(--color-brand-tint)',
              color: 'var(--color-brand-primary)',
            }}
          >
            {brand.toUpperCase()} · {isMp ? 'R0' : 'R8'}
          </span>
        </div>

        <div className="px-[12px] pb-[8px] flex items-center gap-[6px] overflow-x-auto no-scrollbar">
          {SECTION_ANCHORS.map((sec) => (
            <FilterPill
              key={sec.id}
              size="sm"
              selected={activeAnchor === sec.id}
              onClick={() => scrollToSection(sec.id)}
            >
              {isTc ? sec.tc : sec.en}
            </FilterPill>
          ))}
        </div>
      </header>

      <div className="mp-edge-stack pt-[8px] flex flex-col gap-[8px]">
        {/* 1. Colors, Radius & Typography */}
        <div id="uikit-sec-tokens" className="scroll-mt-[96px]">
          <Module
            title={isTc ? '1. 色彩、圓角與排印規範' : '1. Colors, Radius & Typography'}
            subtitle={
              isTc
                ? '正交語義 Design Tokens · WE 8px 圓角 vs MP 0px 建築銳角'
                : 'Semantic Design Tokens · WE 8px vs MP 0px architectural corners'
            }
          >
            <div className="grid grid-cols-3 gap-[8px]">
              {colorTokens.map((tok) => (
                <div
                  key={tok.varName}
                  className="rounded-card border border-[var(--color-border-subtle)] p-[8px] bg-card space-y-[6px]"
                >
                  <div
                    className="w-full h-[28px] rounded-sm-token border border-black/10"
                    style={{ backgroundColor: `var(${tok.varName})` }}
                  />
                  <div>
                    <p className="text-[11px] leading-[14px] font-semibold text-[#1A1A1A] truncate">
                      {tok.name}
                    </p>
                    <p className="text-[10px] leading-[13px] font-mono text-[#666666]">
                      {tok.hex}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Radius & Typography Matrix */}
            <div className="grid grid-cols-2 gap-[8px]">
              <div className="rounded-card border border-[var(--color-border-subtle)] p-[10px] bg-subtle space-y-[6px]">
                <p className="text-[11px] font-bold text-[#1A1A1A]">
                  {isTc ? '圓角 Token 實例' : 'Radius Tokens'}
                </p>
                <div className="flex flex-wrap items-center gap-[6px]">
                  <span className="px-[8px] py-[4px] bg-card border border-[var(--color-border-default)] rounded-card text-[10px] text-[#3D3D3D]">
                    card {isMp ? '0px' : '8px'}
                  </span>
                  <span className="px-[8px] py-[4px] bg-card border border-[var(--color-border-default)] rounded-sm-token text-[10px] text-[#3D3D3D]">
                    sm {isMp ? '0px' : '4px'}
                  </span>
                  <span className="px-[8px] py-[4px] bg-card border border-[var(--color-border-default)] rounded-full text-[10px] text-[#3D3D3D]">
                    pill 9999px
                  </span>
                </div>
              </div>

              <div className="rounded-card border border-[var(--color-border-subtle)] p-[10px] bg-subtle space-y-[4px]">
                <p className="text-[11px] font-bold text-[#1A1A1A]">
                  {isTc ? '排印字族' : 'Typography'}
                </p>
                <p className="text-[14px] leading-[18px] font-bold font-heading text-heading truncate">
                  {isMp ? 'Lora / Noto Serif' : 'Noto Sans Heading'}
                </p>
                <p className="text-[13px] leading-[16px] font-bold font-price text-price tabular-nums">
                  $128.00 <span className="text-[10px] font-normal text-[#858585]">price</span>
                </p>
                <p className="text-[11px] leading-[14px] font-product-name text-[#1A1A1A] truncate">
                  {isTc
                    ? `商品字重 ${isMp ? '400 Regular' : '600 SemiBold'}`
                    : `Product weight: ${isMp ? '400 Regular' : '600 SemiBold'}`}
                </p>
              </div>
            </div>
          </Module>
        </div>

        {/* 2. SearchBar (3 States — Figma 257:14808) */}
        <div id="uikit-sec-search" className="scroll-mt-[96px]">
          <Module
            title={isTc ? '2. SearchBar 三態標準組件' : '2. SearchBar (3 States)'}
            subtitle={
              isTc
                ? '對齊 Figma 257:14808：Default / Filled (克制完成態) / Activate'
                : 'Figma 257:14808: Default / Filled (no clear/scan/Search) / Activate'
            }
          >
            <div className="space-y-[10px]">
              <div className="space-y-[4px]">
                <span className="text-[11px] font-semibold text-[#666666]">
                  State = Default (36px · {isMp ? 'MP 隱藏掃碼' : 'WE 含掃碼'} · PromoTag)
                </span>
                <SearchBar
                  state="default"
                  promoTag="20% Off"
                  onScanClick={() =>
                    showToast(isTc ? '條碼掃描已準備就緒' : 'Barcode scanner ready')
                  }
                  onSubmit={() =>
                    showToast(isTc ? '點擊搜尋欄進入搜尋頁' : 'SearchBar Default clicked')
                  }
                />
              </div>

              <div className="space-y-[4px]">
                <span className="text-[11px] font-semibold text-[#666666]">
                  State = Default (40px lg · Borderless on gray)
                </span>
                <div className="p-[8px] rounded-card bg-subtle">
                  <SearchBar
                    state="default"
                    size="lg"
                    borderless
                    onScanClick={() =>
                      showToast(isTc ? '條碼掃描已準備就緒' : 'Barcode scanner ready')
                    }
                    onSubmit={() =>
                      showToast(isTc ? '觸發大尺寸搜尋欄' : 'Large SearchBar submitted')
                    }
                  />
                </div>
              </div>

              <div className="space-y-[4px]">
                <span className="text-[11px] font-semibold text-[#666666]">
                  State = Filled (257:14790 — 僅圖標 + 關鍵詞，無 × / 掃碼 / Search)
                </span>
                <SearchBar
                  state="filled"
                  value={isTc ? '鮮奶' : 'Milk'}
                  onClick={() => {
                    setLiveSearchState('activate');
                    showToast(
                      isTc
                        ? '已切換下方互動搜尋欄至 Activate 編輯態'
                        : 'Switched interactive demo below to Activate'
                    );
                  }}
                />
              </div>

              <div className="space-y-[4px]">
                <span className="text-[11px] font-semibold text-[#666666]">
                  State = Activate (546:75845 — 輸入框 + 16px 灰圓 × + Search)
                </span>
                <SearchBar
                  state="activate"
                  value={activateDemoText}
                  onChange={setActivateDemoText}
                  onSubmit={(val) =>
                    showToast(
                      isTc ? `搜尋關鍵詞：${val || '全部'}` : `Searching: ${val || 'All'}`
                    )
                  }
                />
              </div>

              {/* Interactive Filled <-> Activate Toggle Demo */}
              <div className="p-[10px] rounded-card bg-subtle border border-[var(--color-border-subtle)] space-y-[6px]">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-[#1A1A1A]">
                    {isTc
                      ? '互動驗收：點擊 Filled 切入 Activate，提交返回 Filled'
                      : 'Interactive: Tap Filled -> Activate, Submit -> Filled'}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setLiveSearchState((s) => (s === 'filled' ? 'activate' : 'filled'))
                    }
                    className="text-[11px] font-semibold text-brand underline"
                  >
                    {liveSearchState === 'filled' ? 'Activate' : 'Filled'}
                  </button>
                </div>
                <SearchBar
                  state={liveSearchState}
                  value={liveSearchText}
                  onChange={setLiveSearchText}
                  onClick={() => setLiveSearchState('activate')}
                  onSubmit={(val) => {
                    if (!val.trim()) setLiveSearchText(isTc ? '鮮奶' : 'Milk');
                    setLiveSearchState('filled');
                    showToast(
                      isTc ? `已鎖定搜尋結果：${val || '鮮奶'}` : `Locked search: ${val || 'Milk'}`
                    );
                  }}
                />
              </div>
            </div>
          </Module>
        </div>

        {/* 3. FilterPill & UnderlineTabs & CurvedFolderTabs */}
        <div id="uikit-sec-nav-tabs" className="scroll-mt-[96px]">
          <Module
            title={
              isTc
                ? '3. FilterPill、UnderlineTabs 與 FolderTabs'
                : '3. FilterPill, UnderlineTabs & CurvedFolderTabs'
            }
            subtitle={
              isTc
                ? 'FilterPill 全圓角 · UnderlineTabs 48px 高 + min-w-[52px] 解決 All 過窄'
                : 'FilterPill rounded-full · UnderlineTabs 48px + min-w-[52px] for "All"'
            }
          >
            {/* FilterPill Showcase */}
            <div className="space-y-[6px]">
              <p className="text-[11px] font-semibold text-[#666666]">
                FilterPill (md 32px & sm 28px · rounded-full)
              </p>
              <div className="flex flex-wrap items-center gap-[8px]">
                <FilterPill
                  size="md"
                  selected={selectedPill === 'all'}
                  onClick={() => setSelectedPill('all')}
                >
                  All
                </FilterPill>
                <FilterPill
                  size="md"
                  selected={selectedPill === 'organic'}
                  showDropdownChevron
                  onClick={() => setSelectedPill('organic')}
                >
                  {isTc ? '有機精選' : 'Organic'}
                </FilterPill>
                <FilterPill
                  size="md"
                  leadingIcon="filter"
                  selected={selectedPill === 'filter'}
                  onClick={() => setSelectedPill('filter')}
                >
                  {isTc ? '篩選' : 'Filter'}
                </FilterPill>
                <FilterPill
                  size="sm"
                  trailingIcon="sort-price"
                  selected={selectedPill === 'price'}
                  onClick={() => setSelectedPill('price')}
                >
                  {isTc ? '價格' : 'Price'}
                </FilterPill>
              </div>
            </div>

            {/* UnderlineTabs Showcase */}
            <div className="space-y-[8px]">
              <p className="text-[11px] font-semibold text-[#666666]">
                UnderlineTabs (1532:11896 · scrollable · All min-w-[52px])
              </p>
              <div className="border border-[var(--color-border-subtle)] rounded-card overflow-hidden">
                <UnderlineTabs
                  tabs={ORDER_TABS}
                  activeId={orderTab}
                  onChange={setOrderTab}
                  layout="scrollable"
                />
              </div>

              <p className="text-[11px] font-semibold text-[#666666]">
                UnderlineTabs (layout="equal")
              </p>
              <div className="border border-[var(--color-border-subtle)] rounded-card overflow-hidden">
                <UnderlineTabs
                  tabs={EQUAL_TABS}
                  activeId={equalTab}
                  onChange={setEqualTab}
                  layout="equal"
                />
              </div>
            </div>

            {/* CurvedFolderTabs Showcase */}
            <div className="space-y-[6px]">
              <p className="text-[11px] font-semibold text-[#666666]">
                CurvedFolderTabs (424:17266)
              </p>
              <div className="border border-[var(--color-border-subtle)] rounded-card overflow-hidden">
                <CurvedFolderTabs
                  tabs={[
                    { id: 'delivery', label: 'Home Delivery', iconName: 'truck' },
                    {
                      id: 'click_and_collect',
                      label: 'Click & Collect',
                      iconName: 'cnc-bag',
                    },
                  ]}
                  activeId={folderTab}
                  onChange={(id) => setFolderTab(id as FulfillmentMode)}
                />
              </div>
            </div>
          </Module>
        </div>

        {/* 4. Buttons, Steppers & Badges */}
        <div id="uikit-sec-buttons" className="scroll-mt-[96px]">
          <Module
            title={
              isTc
                ? '4. 按鈕、加購器與角標規範'
                : '4. Buttons, Steppers, CartBadge & Tags'
            }
            subtitle={
              isTc
                ? '主按鈕 · 訂單 32px 小按鈕 (4px/0px) · AddControl 四態 · 8+2 標籤'
                : 'CTAs · 32px small buttons (4px/0px) · AddControl · Badges & Promos'
            }
          >
            {/* Primary & Secondary Buttons */}
            <div className="space-y-[8px]">
              <p className="text-[11px] font-semibold text-[#666666]">
                Primary & Secondary Buttons (var(--radius-button): {isMp ? '0px' : '8px'})
              </p>
              <div className="grid grid-cols-2 gap-[8px]">
                <button
                  type="button"
                  onClick={() => showToast(isTc ? '已點擊主按鈕' : 'Primary CTA tapped')}
                  className="h-[42px] rounded-btn bg-brand text-on-brand text-[14px] font-bold active:opacity-90"
                >
                  {t('Continue')}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    showToast(isTc ? '已點擊次級描邊按鈕' : 'Secondary CTA tapped')
                  }
                  className="h-[42px] rounded-btn border border-[var(--color-border-default)] bg-card text-[14px] font-semibold text-[#1A1A1A] active:bg-subtle"
                >
                  {t('Add to Cart')}
                </button>
              </div>
            </div>

            {/* 32px Order Small Action Buttons (WE 4px / MP 0px) */}
            <div className="space-y-[6px]">
              <p className="text-[11px] font-semibold text-[#666666]">
                {isTc
                  ? `32px 訂單小按鈕 (WE 4px / MP 0px 圓角)`
                  : `32px Order Small Buttons (WE 4px / MP 0px)`}
              </p>
              <div className="flex flex-wrap items-center gap-[8px]">
                <button
                  type="button"
                  onClick={() => showToast(isTc ? '再次購買' : 'Buy Again tapped')}
                  style={smallBtnStyle}
                  className="h-[32px] px-[12px] bg-brand text-on-brand text-[12px] font-semibold active:opacity-90"
                >
                  {t('Buy Again')}
                </button>
                <button
                  type="button"
                  onClick={() => showToast(isTc ? '退款詳情' : 'Refund Details tapped')}
                  style={smallBtnStyle}
                  className="h-[32px] px-[10px] border border-[#E0E0E0] bg-card text-[12px] font-medium text-[#1A1A1A] active:bg-subtle"
                >
                  {t('Refund Details')}
                </button>
                <button
                  type="button"
                  onClick={() => showToast(isTc ? '訂單評價' : 'Review tapped')}
                  style={smallBtnStyle}
                  className="h-[32px] px-[10px] border border-[#E0E0E0] bg-card text-[12px] font-medium text-[#1A1A1A] active:bg-subtle"
                >
                  {t('Review')}
                </button>
              </div>
            </div>

            {/* ProductAddControl (4 States) + QuantityStepper */}
            <div className="space-y-[8px]">
              <p className="text-[11px] font-semibold text-[#666666]">
                ProductAddControl (4 States) & QuantityStepper
              </p>

              {/* Live Interactive Controls bound to store */}
              <div className="p-[10px] rounded-card bg-subtle border border-[var(--color-border-subtle)] space-y-[8px]">
                <div className="flex items-center justify-between gap-[8px]">
                  <span className="text-[11px] text-[#3D3D3D]">
                    {isTc ? '即時互動（點擊 + 同步購物車）' : 'Live Store Interactive'}
                  </span>
                  <div className="flex items-center gap-[8px]">
                    <ProductAddControl productId="fuji-apple" />
                    <ProductAddControl productId="fuji-apple" disabled />
                  </div>
                </div>
                {isMp && (
                  <div className="grid grid-cols-2 gap-[8px]">
                    <ProductAddControl productId="zespri-kiwi" fullWidth />
                    <ProductAddControl productId="zespri-kiwi" fullWidth disabled />
                  </div>
                )}
              </div>

              {/* 4-State Static Reference Strip (Zero / Qty Badge / Expanded Stepper / Disabled) */}
              <div className="flex flex-wrap items-center justify-between gap-[8px] p-[10px] rounded-card border border-[var(--color-border-subtle)] bg-card">
                {/* 1. Zero */}
                <div className="flex flex-col items-center gap-[4px]">
                  <span
                    className="w-[24px] h-[24px] rounded-sm-token inline-flex items-center justify-center"
                    style={{
                      backgroundColor: isMp ? 'var(--color-blue-400)' : 'var(--color-brand-primary)',
                      color: isMp ? 'var(--color-accent-gold)' : '#FFFFFF',
                    }}
                  >
                    <BrandIcon
                      name="plus"
                      size={14}
                      color={isMp ? 'var(--color-accent-gold)' : '#FFFFFF'}
                    />
                  </span>
                  <span className="text-[9px] text-[#858585]">Zero</span>
                </div>

                {/* 2. Qty Badge */}
                <div className="flex flex-col items-center gap-[4px]">
                  <span
                    className="min-w-[24px] h-[24px] px-1 rounded-sm-token inline-flex items-center justify-center text-[13px] font-bold tabular-nums"
                    style={{
                      backgroundColor: isMp ? 'var(--color-blue-400)' : 'var(--color-brand-primary)',
                      color: isMp ? 'var(--color-accent-gold)' : '#FFFFFF',
                    }}
                  >
                    2
                  </span>
                  <span className="text-[9px] text-[#858585]">Badge</span>
                </div>

                {/* 3. Expanded Stepper */}
                <div className="flex flex-col items-center gap-[4px]">
                  <QuantityStepper value={stepperQty} onChange={setStepperQty} min={1} />
                  <span className="text-[9px] text-[#858585]">Expanded</span>
                </div>

                {/* 4. Disabled */}
                <div className="flex flex-col items-center gap-[4px]">
                  <span className="w-[24px] h-[24px] rounded-sm-token border border-[var(--color-border-disabled)] bg-[var(--color-surface-disabled)] inline-flex items-center justify-center">
                    <BrandIcon name="plus" size={14} color="#B8B8B8" />
                  </span>
                  <span className="text-[9px] text-[#858585]">Disabled</span>
                </div>
              </div>
            </div>

            {/* CartCountBadge (Unified PDP Gold Pill) */}
            <div className="space-y-[6px]">
              <p className="text-[11px] font-semibold text-[#666666]">
                CartCountBadge (PDP Gold Capsule · ring-[1.5px] ring-white)
              </p>
              <div className="flex items-center gap-[16px] p-[10px] rounded-card bg-subtle">
                <div className="relative w-[36px] h-[36px] flex items-center justify-center bg-card rounded-sm-token">
                  <BrandIcon
                    name="tab-cart"
                    size={24}
                    color={isMp ? '#28443C' : '#1A1A1A'}
                  />
                  <CartCountBadge count={3} className="absolute top-[1px] right-[1px]" />
                </div>

                <div className="relative w-[36px] h-[36px] flex items-center justify-center bg-card rounded-sm-token">
                  <BrandIcon name="package" size={22} color="#1A1A1A" />
                  <CartCountBadge count={12} className="absolute top-[1px] right-[1px]" />
                </div>

                <div className="flex items-center gap-[8px]">
                  <CartCountBadge count={1} />
                  <CartCountBadge count={8} />
                  <CartCountBadge count={120} />
                </div>
              </div>
            </div>

            {/* 8 ProductBadge Types */}
            <div className="space-y-[6px]">
              <p className="text-[11px] font-semibold text-[#666666]">
                8 ProductBadge Types (16px · {isMp ? '0px' : '2px'})
              </p>
              <div className="flex flex-wrap gap-[6px]">
                {ALL_PRODUCT_BADGES.map((badgeType) => (
                  <ProductBadge key={badgeType} type={badgeType} />
                ))}
              </div>
            </div>

            {/* 2 PromoTag Types */}
            <div className="space-y-[6px]">
              <p className="text-[11px] font-semibold text-[#666666]">
                2 Simplified PromoTag Types
              </p>
              <div className="flex flex-wrap items-center gap-[8px]">
                <PromoTag label="Buy 2 for $30" />
                <PromoTag label="Buy 2 for $30" applied />
                <PromoTag label="20% Off" />
              </div>
            </div>
          </Module>
        </div>

        {/* 5. Toast (3 Semantic Types — Figma 728:9098) */}
        <div id="uikit-sec-toast" className="scroll-mt-[96px]">
          <Module
            title={isTc ? '5. 淺色 Toast 三態觸發預覽' : '5. Toast (3 Semantic Types)'}
            subtitle={
              isTc
                ? '點擊下方按鈕在頂部觸發真實 ToastBanner（Success / Info / Warning）'
                : 'Tap any specimen below to trigger live light ToastBanner'
            }
          >
            <div className="space-y-[8px]">
              <button
                type="button"
                onClick={() =>
                  showToast(isTc ? '已加入購物車' : 'Added to cart')
                }
                style={{
                  backgroundColor: '#FAFFFA',
                  border: '1px solid #DAECDA',
                  borderRadius: 'var(--radius-card)',
                }}
                className="w-full px-[14px] py-[11px] flex items-center justify-between gap-[8px] text-left active:opacity-80"
              >
                <div className="flex items-center gap-[8px] min-w-0">
                  <span className="w-[18px] h-[18px] rounded-full bg-[#178A4A] text-white inline-flex items-center justify-center shrink-0">
                    <BrandIcon name="check" size={11} color="#FFFFFF" />
                  </span>
                  <span className="text-[13px] font-semibold text-[#1A1A1A] truncate">
                    Success · {isTc ? '已加入購物車' : 'Added to cart'}
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-[#178A4A] shrink-0">
                  {isTc ? '觸發' : 'Trigger'}
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  showToast(
                    isTc ? '正在查看組件庫示範' : 'Viewing component preview'
                  )
                }
                style={{
                  backgroundColor: '#F6FAFF',
                  border: '1px solid #E0E0E0',
                  borderRadius: 'var(--radius-card)',
                }}
                className="w-full px-[14px] py-[11px] flex items-center justify-between gap-[8px] text-left active:opacity-80"
              >
                <div className="flex items-center gap-[8px] min-w-0">
                  <BrandIcon name="info" size={18} color="#1976D2" />
                  <span className="text-[13px] font-semibold text-[#1A1A1A] truncate">
                    Informational ·{' '}
                    {isTc ? '正在查看組件庫示範' : 'Viewing component preview'}
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-[#1976D2] shrink-0">
                  {isTc ? '觸發' : 'Trigger'}
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  showToast(
                    isTc
                      ? '請先選擇送貨時段'
                      : 'Please select a delivery slot'
                  )
                }
                style={{
                  backgroundColor: '#FFFDF5',
                  border: '1px solid #F3E2A9',
                  borderRadius: 'var(--radius-card)',
                }}
                className="w-full px-[14px] py-[11px] flex items-center justify-between gap-[8px] text-left active:opacity-80"
              >
                <div className="flex items-center gap-[8px] min-w-0">
                  <BrandIcon name="alert-triangle" size={18} color="#B7791F" />
                  <span className="text-[13px] font-semibold text-[#1A1A1A] truncate">
                    Warning ·{' '}
                    {isTc
                      ? '請先選擇送貨時段'
                      : 'Please select a delivery slot'}
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-[#B7791F] shrink-0">
                  {isTc ? '觸發' : 'Trigger'}
                </span>
              </button>
            </div>
          </Module>
        </div>

        {/* 6. ThresholdProgressBar (Compact / Get Coupon / Expanded) */}
        <div id="uikit-sec-threshold" className="scroll-mt-[96px]">
          <Module
            title={
              isTc
                ? '6. ThresholdProgressBar 三態'
                : '6. ThresholdProgressBar (3 States)'
            }
            subtitle={
              isTc
                ? 'Compact (去湊單) · Get Coupon (原地領券) · Expanded (展開里程碑)'
                : 'Compact · Get Coupon · Expanded milestone card'
            }
          >
            <div className="space-y-[10px]">
              <div className="space-y-[4px]">
                <span className="text-[11px] font-semibold text-[#666666]">
                  Variant = Compact (Add more)
                </span>
                <div className="rounded-card overflow-hidden border border-[var(--color-border-subtle)]">
                  <ThresholdProgressBar
                    variant="compact"
                    actionMode="add-more"
                    onClick={() =>
                      showToast(isTc ? '點擊前往湊單頁' : 'Navigate to Smart Tips')
                    }
                  />
                </div>
              </div>

              <div className="space-y-[4px]">
                <span className="text-[11px] font-semibold text-[#666666]">
                  Variant = Compact (Get Coupon)
                </span>
                <div className="rounded-card overflow-hidden border border-[var(--color-border-subtle)]">
                  <ThresholdProgressBar
                    variant="compact"
                    actionMode="get-coupon"
                    onGetCoupon={() =>
                      showToast(
                        isTc ? '優惠券已存入你的帳戶' : 'Coupon saved to your wallet'
                      )
                    }
                  />
                </div>
              </div>

              <div className="space-y-[4px]">
                <span className="text-[11px] font-semibold text-[#666666]">
                  Variant = Expanded
                </span>
                <ThresholdProgressBar variant="expanded" />
              </div>
            </div>
          </Module>
        </div>

        {/* 7. ProductCard & BrandStatement */}
        <div id="uikit-sec-cards" className="scroll-mt-[96px]">
          <Module
            title={
              isTc
                ? '7. ProductCard 與 BrandStatement'
                : '7. ProductCard & BrandStatement'
            }
            subtitle={
              isTc
                ? '常規 / 促銷 / Coming soon / Out of stock / 行卡片與品牌背書'
                : 'Standard / Multi-buy / Coming soon / OOS / Row & BrandStatement'
            }
          >
            <div className="grid grid-cols-2 gap-[8px]">
              <ProductCard product={specimenProducts.baseA} variant="grid" />
              <ProductCard product={specimenProducts.baseB} variant="grid" />
              <ProductCard
                product={specimenProducts.comingSoonProduct}
                variant="grid"
              />
              <ProductCard product={specimenProducts.oosProduct} variant="grid" />
            </div>

            <div className="space-y-[4px]">
              <span className="text-[11px] font-semibold text-[#666666]">
                ProductCard (variant="row")
              </span>
              <div className="border border-[var(--color-border-subtle)] rounded-card overflow-hidden">
                <ProductCard product={specimenProducts.baseA} variant="row" />
              </div>
            </div>

            <div className="space-y-[4px]">
              <span className="text-[11px] font-semibold text-[#666666]">
                BrandStatement (WE 80+ Years / MP Wax Seal)
              </span>
              <div className="border border-[var(--color-border-subtle)] rounded-card overflow-hidden">
                <BrandStatement />
              </div>
            </div>
          </Module>
        </div>

        {/* 8. Drawers Interactive Preview Trigger */}
        <div id="uikit-sec-drawers" className="scroll-mt-[96px]">
          <Module
            title={
              isTc
                ? '8. 固定全高履約抽屜預覽'
                : '8. Drawers · Fixed Full-Height FulfillmentSheet'
            }
            subtitle={
              isTc
                ? '高度鎖定 calc(100dvh - 44px)，切換送貨 / 網購店取零跳動'
                : 'Locked at calc(100dvh - 44px) for zero height jump across tabs'
            }
          >
            <div className="p-[12px] rounded-card bg-subtle border border-[var(--color-border-subtle)] space-y-[10px]">
              <div className="flex items-center justify-between gap-[8px]">
                <div className="min-w-0">
                  <p className="text-[11px] text-[#666666]">
                    {isTc ? '目前履約設定' : 'Current Fulfillment'}
                  </p>
                  <p className="text-[13px] font-semibold text-[#1A1A1A] truncate">
                    {activeDestinationLabel}
                  </p>
                </div>
                <BrandIcon
                  name={fulfillmentMode === 'delivery' ? 'truck' : 'cnc-bag'}
                  size={20}
                  color="var(--color-brand-primary)"
                />
              </div>

              <button
                type="button"
                onClick={openFulfillmentSheet}
                className="w-full h-[44px] rounded-btn bg-brand text-on-brand text-[14px] font-bold inline-flex items-center justify-center gap-[8px] active:opacity-90"
              >
                <BrandIcon name="map-pin" size={16} color="#FFFFFF" />
                <span>
                  {isTc
                    ? '開啟「送貨或自取？」全高抽屜'
                    : 'Open "Delivery or pickup?" Drawer'}
                </span>
              </button>
            </div>
          </Module>
        </div>

        {/* 9. BrandIcon · Dual-Brand 24px Icon System Matrix */}
        <div id="uikit-sec-icons" className="scroll-mt-[96px]">
          <Module
            title={
              isTc
                ? '9. BrandIcon · 雙品牌 24px 官方圖標矩陣'
                : '9. BrandIcon · Dual-Brand 24px Official Icon Matrix'
            }
            subtitle={
              isTc
                ? 'WE 2px 圓潤端點 vs MP 1.5px 方正銳角（並排 WE / MP 實時對照）'
                : 'WE 2px round stroke vs MP 1.5px square/miter stroke (side-by-side WE / MP)'
            }
          >
            <div className="space-y-[12px]">
              {ALL_BRAND_ICONS.map((group) => (
                <div key={group.groupEn} className="space-y-[6px]">
                  <p className="text-[11px] font-semibold text-[#666666]">
                    {isTc ? group.groupTc : group.groupEn}
                  </p>
                  <div className="grid grid-cols-3 gap-[6px]">
                    {group.icons.map((iconName) => (
                      <div
                        key={iconName}
                        className="rounded-card border border-[var(--color-border-subtle)] bg-card p-[8px] flex flex-col items-center gap-[6px]"
                      >
                        <div className="flex items-center justify-center gap-[10px]">
                          <span
                            title={`WE · ${iconName}`}
                            className="inline-flex flex-col items-center gap-[2px]"
                          >
                            <BrandIcon
                              name={iconName}
                              brand="we"
                              size={24}
                              color="#1A1A1A"
                            />
                            <span className="text-[9px] leading-[11px] text-[#858585] font-mono">
                              WE
                            </span>
                          </span>
                          <span className="w-[1px] h-[20px] bg-[#EFEFEF]" aria-hidden="true" />
                          <span
                            title={`MP · ${iconName}`}
                            className="inline-flex flex-col items-center gap-[2px]"
                          >
                            <BrandIcon
                              name={iconName}
                              brand="mp"
                              variant="proposal"
                              size={24}
                              color="#1A1A1A"
                            />
                            <span className="text-[9px] leading-[11px] text-[#858585] font-mono">
                              MP
                            </span>
                          </span>
                        </div>
                        <span className="text-[10px] leading-[13px] font-mono text-[#3D3D3D] truncate max-w-full">
                          {iconName}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Module>
        </div>
      </div>
    </div>
  );
};
