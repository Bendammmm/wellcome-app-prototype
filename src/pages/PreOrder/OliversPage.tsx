import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ASSETS,
  DELIVERY_ADDRESSES,
  PICKUP_STORES,
  PRODUCTS,
  getProductById,
  getRealisticSoldText,
} from '../../data/catalog';
import { useAppStore } from '../../store/useAppStore';
import { useI18n } from '../../i18n/mpTc';
import { AppTabBar } from '../../components/shared/AppTabBar';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { FilterPill } from '../../components/shared/FilterPill';
import { PriceBlock } from '../../components/shared/PriceBlock';
import { ProductAddControl } from '../../components/shared/ProductAddControl';
import { ProductBadge } from '../../components/shared/ProductBadge';
import { ProductCard } from '../../components/shared/ProductCard';
import { ThresholdProgressBar } from '../../components/shared/ThresholdProgressBar';

type OliversCatId = 'all' | 'cellar' | 'cheese' | 'meat' | 'fruit' | 'pantry';

const OLIVERS_CATEGORIES: {
  id: Exclude<OliversCatId, 'all'>;
  label: string;
  image: string;
  bg: string;
}[] = [
  { id: 'cellar', label: 'Fine Wine', image: '/assets/figma/mp/preorder-champagne-1.png', bg: '#FCEBF0' },
  { id: 'cheese', label: 'Cheese & Deli', image: ASSETS.eminaCheese, bg: '#FDF1F4' },
  { id: 'meat', label: 'Prime Cuts', image: ASSETS.wagyuRibeye, bg: '#FCEAEF' },
  { id: 'fruit', label: 'Orchard Fruit', image: ASSETS.shineMuscat, bg: '#FBEFF2' },
  { id: 'pantry', label: 'Gourmet Pantry', image: '/assets/figma/recipes-hd/ing-olive-oil.png', bg: '#FAF0F3' },
];

const HERO_SLIDES = [
  {
    id: 'olivers-hero-1',
    image: '/assets/figma/mp/brand-olivers-bg.png',
    alt: "Oliver's The Delicatessen Gourmet Selection",
  },
  {
    id: 'olivers-hero-2',
    image: '/assets/figma/mp/preorder-champagne-bg.png',
    alt: "Oliver's Fine Wine & Champagne Cellar",
  },
  {
    id: 'olivers-hero-3',
    image: '/assets/figma/mp/preorder-wagyu-bg.png',
    alt: "Oliver's Artisanal Butcher & Deli Picks",
  },
];

function matchesOliversCategory(productId: string, cat: OliversCatId): boolean {
  if (cat === 'all') return true;
  const p = getProductById(productId);
  const hay = `${p.name} ${p.category} ${(p.searchTags ?? []).join(' ')}`.toLowerCase();
  switch (cat) {
    case 'cellar':
      return (
        hay.includes('wine') ||
        hay.includes('champagne') ||
        hay.includes('whisky') ||
        hay.includes('sake') ||
        hay.includes('shiraz')
      );
    case 'cheese':
      return hay.includes('cheese') || hay.includes('ham') || hay.includes('dairy') || hay.includes('yogurt');
    case 'meat':
      return hay.includes('wagyu') || hay.includes('beef') || hay.includes('salmon') || hay.includes('steak');
    case 'fruit':
      return (
        hay.includes('fruit') ||
        hay.includes('grape') ||
        hay.includes('berry') ||
        hay.includes('cherry') ||
        hay.includes('kiwi') ||
        hay.includes('strawberr')
      );
    case 'pantry':
      return hay.includes('olive') || hay.includes('honey') || hay.includes('vinegar') || hay.includes('salt');
    default:
      return true;
  }
}

export const OliversPage: React.FC = () => {
  const goBack = useAppStore((s) => s.goBack);
  const navigate = useAppStore((s) => s.navigate);
  const fulfillmentMode = useAppStore((s) => s.fulfillmentMode);
  const selectedAddressId = useAppStore((s) => s.selectedAddressId);
  const selectedStoreId = useAppStore((s) => s.selectedStoreId);
  const openFulfillmentSheet = useAppStore((s) => s.openFulfillmentSheet);
  const { isMp, isTc, t } = useI18n();

  const [scrolled, setScrolled] = useState(false);
  const [heroIdx, setHeroIdx] = useState(0);
  const [selectedCat, setSelectedCat] = useState<OliversCatId>('all');
  const [feedPages, setFeedPages] = useState(2);

  const rootRef = useRef<HTMLDivElement>(null);
  const heroTrackRef = useRef<HTMLDivElement>(null);
  const feedSectionRef = useRef<HTMLElement>(null);
  const feedSentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scrollParent = rootRef.current?.closest('.overflow-y-auto') as HTMLElement | null;
    const readScrollY = () => (scrollParent ? scrollParent.scrollTop : window.scrollY);
    const onScroll = () => setScrolled(readScrollY() > 120);
    onScroll();

    window.addEventListener('scroll', onScroll, { passive: true });
    scrollParent?.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      scrollParent?.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    const sentinel = feedSentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setFeedPages((prev) => Math.min(prev + 1, 20));
        }
      },
      { rootMargin: '360px 0px' }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  const handleHeroScroll = () => {
    const el = heroTrackRef.current;
    if (!el || el.clientWidth === 0) return;
    const nextIdx = Math.round(el.scrollLeft / el.clientWidth);
    setHeroIdx(Math.min(HERO_SLIDES.length - 1, Math.max(0, nextIdx)));
  };

  const isDelivery = fulfillmentMode === 'delivery';
  const currentAddr =
    DELIVERY_ADDRESSES.find((a) => a.id === selectedAddressId) ?? DELIVERY_ADDRESSES[0];
  const currentStore =
    PICKUP_STORES.find((s) => s.id === selectedStoreId) ?? PICKUP_STORES[0];
  const locationText = isDelivery
    ? `${isTc ? '至' : 'to'} ${t(currentAddr.shortNavLabel)}`
    : `${isTc ? '自取 ·' : '·'} ${t(currentStore.shortNavLabel)}`;

  const cellarShelfProducts = useMemo(
    () =>
      ['ruinart-rose-champagne', 'whispering-angel-rose', 'belena-shiraz']
        .map((id) => PRODUCTS.find((p) => p.id === id))
        .filter((p): p is (typeof PRODUCTS)[number] => Boolean(p)),
    []
  );

  const primeShelfProducts = useMemo(
    () =>
      ['wagyu-ribeye-200g', 'atlantic-salmon', 'aus-ribeye-200g', 'ferrarini-ham']
        .map((id) => PRODUCTS.find((p) => p.id === id))
        .filter((p): p is (typeof PRODUCTS)[number] => Boolean(p)),
    []
  );

  const deliProducts = useMemo(
    () =>
      ['emina-cheese', 'extra-virgin-olive-oil']
        .map((id) => PRODUCTS.find((p) => p.id === id))
        .filter((p): p is (typeof PRODUCTS)[number] => Boolean(p)),
    []
  );

  const youMayLikeBase = useMemo(() => {
    const curatedIds = [
      'ruinart-rose-champagne',
      'whispering-angel-rose',
      'wagyu-ribeye-200g',
      'ferrarini-ham',
      'emina-cheese',
      'extra-virgin-olive-oil',
      'arataki-manuka-honey',
      'aultmore-12yo-whisky',
      'shine-muscat',
      'atlantic-salmon',
      'belena-shiraz',
      'ruinart-blanc-de-blancs',
    ];
    const base = curatedIds
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter((p): p is (typeof PRODUCTS)[number] => Boolean(p));

    const filtered = base.filter((p) => matchesOliversCategory(p.id, selectedCat));
    return filtered.length > 0 ? filtered : base;
  }, [selectedCat]);

  const expandedFeed = useMemo(
    () =>
      Array.from({ length: feedPages }, (_, pageIdx) =>
        youMayLikeBase.map((p, idx) => ({
          product: p,
          renderKey: `olivers-feed-${selectedCat}-p${pageIdx}-i${idx}-${p.id}`,
        }))
      ).flat(),
    [feedPages, selectedCat, youMayLikeBase]
  );

  const handleSelectTopCircle = (catId: Exclude<OliversCatId, 'all'>) => {
    setSelectedCat((prev) => (prev === catId ? 'all' : catId));
    feedSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const renderSearchBar = (compact = false) => (
    <button
      type="button"
      onClick={() => navigate('search')}
      className={`w-full h-[36px] bg-card border border-[#E0E0E0] rounded-input pl-[12px] pr-[4px] flex items-center gap-[8px] text-left ${
        compact ? '' : 'shadow-[0_1px_3px_rgba(0,0,0,0.04)]'
      }`}
    >
      <BrandIcon name="search" size={16} color="#858585" />
      <div className="flex-1 min-w-0 flex items-center gap-[6px] overflow-hidden">
        <span className="text-[14px] leading-[20px] text-[#858585] truncate">
          {t('Champagne')}
        </span>
        <span className="h-[16px] px-[4px] rounded-xs-token bg-[#FFEC99] text-[#1A1A1A] text-[11px] leading-[16px] font-normal inline-flex items-center justify-center shrink-0">
          {t('New')}
        </span>
      </div>
      <BrandIcon name="qr-scan" size={20} color="#1A1A1A" className="shrink-0" />
      <span className="h-[28px] px-[12px] rounded-sm-token bg-brand-50 text-brand text-[12px] leading-[16px] font-semibold inline-flex items-center justify-center shrink-0">
        {t('Search')}
      </span>
    </button>
  );

  const renderNavRow = () => (
    <div className="h-[48px] px-[12px] flex items-center gap-[8px]">
      <button
        type="button"
        onClick={goBack}
        aria-label={t('Back')}
        className="w-[36px] h-[36px] -ml-[4px] flex items-center justify-center shrink-0 active:opacity-70"
      >
        <BrandIcon name="chevron-left" size={24} color="#1A1A1A" />
      </button>

      <div className="flex-1 min-w-0 flex flex-col justify-center">
        <div className="h-[22px] flex items-center">
          <img
            src="/assets/figma/mp/brand-olivers-logo.svg"
            alt="OLIVER'S"
            className="h-[17px] w-auto object-contain"
          />
        </div>
        <button
          type="button"
          onClick={openFulfillmentSheet}
          className="inline-flex items-center gap-[4px] max-w-full text-left active:opacity-75"
        >
          <BrandIcon
            name={isDelivery ? 'cnc-bag' : 'store'}
            size={15}
            color="#1A1A1A"
          />
          <span className="text-[13px] leading-[18px] text-[#1A1A1A] truncate">
            {locationText}
          </span>
          <BrandIcon name="chevron-down" size={14} color="#1A1A1A" />
        </button>
      </div>

      <div className="w-[24px] shrink-0" aria-hidden="true" />
    </div>
  );

  return (
    <div ref={rootRef} className="min-h-dvh bg-canvas pb-[136px]">
      {/* Scrolled White Sticky Navigation Bar */}
      {scrolled && (
        <header className="app-fixed-bar top-0 z-40 bg-white border-b border-[#EFEFEF] pt-[env(safe-area-inset-top)] pb-[6px] shadow-[0_2px_8px_rgba(0,0,0,0.06)] transition-colors duration-200">
          {renderNavRow()}
          <div className="px-[8px] pt-[2px]">{renderSearchBar(true)}</div>
        </header>
      )}

      {/* 1. Oliver's Signature Soft Pink-to-White Gradient Header */}
      <section
        className="w-full pb-[10px] overflow-hidden"
        style={{
          background:
            'linear-gradient(180deg, #F6B8C8 0%, #FAD7E1 48%, #FFF4F7 82%, #FFFFFF 100%)',
        }}
      >
        <div className="pt-[max(6px,env(safe-area-inset-top))]">{renderNavRow()}</div>

        <div className="px-[8px] pt-[4px]">{renderSearchBar(false)}</div>

        <div className="px-[8px] pt-[8px]">
          <div
            className={`relative h-[120px] overflow-hidden bg-[#FCEBF0] ${
              isMp ? 'rounded-none' : 'rounded-[8px]'
            }`}
          >
            <div
              ref={heroTrackRef}
              onScroll={handleHeroScroll}
              className="w-full h-full flex overflow-x-auto snap-x snap-mandatory no-scrollbar"
            >
              {HERO_SLIDES.map((slide) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => navigate('pdp', 'ruinart-rose-champagne')}
                  className="w-full h-full shrink-0 snap-center block overflow-hidden active:opacity-95"
                >
                  <img
                    src={slide.image}
                    alt={slide.alt}
                    className="w-full h-full object-cover object-center"
                  />
                </button>
              ))}
            </div>

            <span className="pointer-events-none absolute bottom-[6px] right-[8px] h-[20px] px-[8px] rounded-full bg-black/40 text-white text-[10px] leading-[14px] font-medium inline-flex items-center justify-center tabular-nums">
              {heroIdx + 1}/{HERO_SLIDES.length}
            </span>
          </div>
        </div>
      </section>

      {/* Content Floors */}
      <div className={`flex flex-col gap-[8px] pt-[4px] ${isMp ? 'px-0' : 'px-[8px]'}`}>
        {/* 2. 5 Circular Category Icons Row */}
        <section
          className={`bg-card px-[4px] py-[12px] grid grid-cols-5 gap-[2px] ${
            isMp ? 'rounded-none' : 'rounded-[12px]'
          }`}
        >
          {OLIVERS_CATEGORIES.map((cat) => {
            const active = selectedCat === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectTopCircle(cat.id)}
                className="flex flex-col items-center gap-[4px]"
              >
                <div
                  className={`w-[56px] h-[56px] rounded-full p-[5px] flex items-center justify-center overflow-hidden transition-all ${
                    active ? 'ring-2 ring-[var(--color-brand-primary)]' : ''
                  }`}
                  style={{ backgroundColor: cat.bg }}
                >
                  <img
                    src={cat.image}
                    alt={cat.label}
                    className="w-full h-full object-cover rounded-full"
                  />
                </div>
                <span
                  className={`text-[12px] leading-[16px] text-center line-clamp-2 min-h-[32px] px-[2px] ${
                    active ? 'font-bold text-brand' : 'font-normal text-[#1A1A1A]'
                  }`}
                >
                  {t(cat.label)}
                </span>
              </button>
            );
          })}
        </section>

        {/* 3. Rose Blush Floor 1: Fine Wine & Cellar */}
        <section
          className={`bg-card overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.04)] ${
            isMp ? 'rounded-none' : 'rounded-[12px]'
          }`}
        >
          <div
            className="h-[64px] px-[16px] flex items-center justify-between relative overflow-hidden"
            style={{
              background:
                'linear-gradient(95deg, #F6C5D3 0%, #FCE6EC 56%, #F2B5C7 100%)',
            }}
          >
            <h2 className="text-[18px] leading-[24px] font-semibold text-[#5C1A33] tracking-[-0.3px] z-10">
              {t('Fine Wine & Cellar')}
            </h2>
            <div className="flex items-center gap-[4px] z-10">
              <img
                src="/assets/figma/mp/preorder-champagne-1.png"
                alt=""
                className="w-[46px] h-[46px] object-contain mix-blend-multiply"
              />
              <img
                src="/assets/figma/mp/quality-rose.png"
                alt=""
                className="w-[46px] h-[46px] object-contain mix-blend-multiply"
              />
            </div>
          </div>

          <div className="px-[12px] py-[8px] flex gap-[4px] overflow-x-auto no-scrollbar">
            {cellarShelfProducts.map((item, idx) => (
              <div
                key={item.id}
                onClick={() => navigate('pdp', item.id)}
                className={`${
                  cellarShelfProducts.length > 1 && idx === 0
                    ? 'w-[318px]'
                    : 'w-[288px]'
                } shrink-0 bg-card rounded-card p-[8px] flex items-start gap-[8px] cursor-pointer border border-[#F2EFEA] active:bg-[#FAFAFA]`}
              >
                <div className="relative w-[104px] h-[104px] rounded-sm-token bg-white flex items-center justify-center shrink-0 overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-contain"
                  />
                  {idx === 0 && item.badge && (
                    <span
                      className={`absolute z-10 ${
                        isMp ? 'top-0 right-0' : 'top-[4px] right-[4px]'
                      }`}
                    >
                      <ProductBadge type={item.badge} />
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0 min-h-[104px] flex flex-col justify-between gap-[6px]">
                  <div className="space-y-[4px]">
                    <p className="text-[14px] leading-[20px] font-product-name text-[#1A1A1A] line-clamp-2">
                      {t(item.name)}
                    </p>
                    <p className="text-[12px] leading-[16px] text-[#666666]">
                      {t(getRealisticSoldText(item.id))}
                    </p>
                  </div>

                  <div className="min-h-[32px] flex items-end justify-between gap-[8px]">
                    <PriceBlock
                      price={item.price}
                      originalPrice={item.originalPrice}
                      size="md"
                    />
                    <ProductAddControl productId={item.id} size="sm" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Soft Petal Floor 2: Butcher & Seafood */}
        <section
          className={`bg-card overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.04)] ${
            isMp ? 'rounded-none' : 'rounded-[12px]'
          }`}
        >
          <div
            className="h-[64px] px-[16px] flex items-center justify-between relative overflow-hidden"
            style={{
              background:
                'linear-gradient(95deg, #F8D1DA 0%, #FDECEF 56%, #F3BCC9 100%)',
            }}
          >
            <h2 className="text-[18px] leading-[24px] font-semibold text-[#6E1F36] tracking-[-0.3px] z-10">
              {t('Prime Cuts & Seafood')}
            </h2>
            <div className="flex items-center gap-[4px] z-10">
              <img
                src={ASSETS.wagyuRibeye}
                alt=""
                className="w-[48px] h-[48px] object-contain mix-blend-multiply"
              />
              <img
                src={ASSETS.atlanticSalmon}
                alt=""
                className="w-[46px] h-[46px] object-contain mix-blend-multiply"
              />
            </div>
          </div>

          <div className="px-[12px] py-[8px] flex gap-[4px] overflow-x-auto no-scrollbar">
            {primeShelfProducts.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                variant="compact"
                className="w-[132px] shrink-0"
              />
            ))}
          </div>
        </section>

        {/* 5. Blush Cream Floor 3: Artisanal Delicatessen */}
        <section
          className={`bg-card overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.04)] ${
            isMp ? 'rounded-none' : 'rounded-[12px]'
          }`}
        >
          <div
            className="h-[64px] px-[16px] flex items-center justify-between relative overflow-hidden"
            style={{
              background:
                'linear-gradient(95deg, #F5D5DE 0%, #FDF0F4 56%, #EEBFCF 100%)',
            }}
          >
            <h2 className="text-[18px] leading-[24px] font-semibold text-[#5C1A33] tracking-[-0.3px] z-10">
              {t('Artisanal Delicatessen')}
            </h2>
            <div className="flex items-center gap-[4px] z-10">
              <img
                src={ASSETS.eminaCheese}
                alt=""
                className="w-[46px] h-[46px] object-contain mix-blend-multiply"
              />
              <img
                src="/assets/figma/recipes-hd/ing-olive-oil.png"
                alt=""
                className="w-[46px] h-[46px] object-contain mix-blend-multiply"
              />
            </div>
          </div>

          <div className="px-[12px] py-[8px] flex flex-col gap-[4px]">
            {deliProducts.map((item, idx) => (
              <div
                key={item.id}
                onClick={() => navigate('pdp', item.id)}
                className="p-[8px] rounded-card bg-card flex items-start gap-[8px] cursor-pointer border border-[#F2EFEA] active:bg-[#FAFAFA]"
              >
                <div className="relative w-[104px] h-[104px] rounded-sm-token bg-white flex items-center justify-center shrink-0 overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-contain"
                  />
                  {idx === 0 && item.badge && (
                    <span
                      className={`absolute z-10 ${
                        isMp ? 'top-0 right-0' : 'top-[4px] right-[4px]'
                      }`}
                    >
                      <ProductBadge type={item.badge} />
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0 min-h-[104px] flex flex-col justify-between gap-[6px]">
                  <div className="space-y-[4px]">
                    <p className="text-[14px] leading-[20px] font-product-name text-[#1A1A1A] line-clamp-2">
                      {t(item.name)}
                    </p>
                    <p className="text-[12px] leading-[16px] text-[#666666]">
                      {t(getRealisticSoldText(item.id))}
                    </p>
                  </div>
                  <div className="min-h-[32px] flex items-end justify-between gap-[8px]">
                    <PriceBlock
                      price={item.price}
                      originalPrice={item.originalPrice}
                      size="md"
                    />
                    <ProductAddControl productId={item.id} size="sm" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 6. "You May Like" — 2-Column Waterfall */}
        <section
          ref={feedSectionRef}
          className={`pt-[4px] ${isMp ? 'px-[8px]' : ''}`}
        >
          <div className="px-[4px] pb-[8px]">
            <h2 className="text-[16px] leading-[24px] font-bold text-heading font-heading">
              {t('You May Like', '猜你喜歡')}
            </h2>
          </div>

          <div className="flex items-center gap-[6px] overflow-x-auto no-scrollbar pb-[10px] px-[2px]">
            <FilterPill
              size="sm"
              label="All"
              selected={selectedCat === 'all'}
              onClick={() => setSelectedCat('all')}
            />
            {OLIVERS_CATEGORIES.map((cat) => (
              <FilterPill
                key={cat.id}
                size="sm"
                label={cat.label}
                selected={selectedCat === cat.id}
                onClick={() => setSelectedCat(cat.id)}
              />
            ))}
          </div>

          <div className="flex gap-[8px] items-start">
            <div className="flex-1 min-w-0 flex flex-col gap-[8px]">
              {expandedFeed
                .filter((_, idx) => idx % 2 === 0)
                .map(({ product, renderKey }) => (
                  <ProductCard
                    key={renderKey}
                    product={product}
                    variant="waterfall"
                  />
                ))}
            </div>
            <div className="flex-1 min-w-0 flex flex-col gap-[8px]">
              {expandedFeed
                .filter((_, idx) => idx % 2 === 1)
                .map(({ product, renderKey }) => (
                  <ProductCard
                    key={renderKey}
                    product={product}
                    variant="waterfall"
                  />
                ))}
            </div>
          </div>

          <div
            ref={feedSentinelRef}
            className="py-4 text-center text-[11px] text-[#858585]"
          >
            {t('Loading more curated picks…')}
          </div>
        </section>
      </div>

      {/* Fixed Bottom Shell */}
      <div className="app-fixed-bar bottom-0 z-30 shadow-[0_-2px_8px_rgba(0,0,0,0.08)]">
        <ThresholdProgressBar
          variant="compact"
          onClick={() => navigate('smart-tips')}
        />
        <AppTabBar />
      </div>
    </div>
  );
};
