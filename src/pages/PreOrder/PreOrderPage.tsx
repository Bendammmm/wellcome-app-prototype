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

type ImmersionCatId = 'all' | 'cheese' | 'fruit' | 'meat' | 'cheers' | 'veg';

const PREORDER_CATEGORIES: {
  id: Exclude<ImmersionCatId, 'all'>;
  label: string;
  image: string;
  bg: string;
}[] = [
  { id: 'cheese', label: 'Cheese', image: ASSETS.eminaCheese, bg: '#FFF3E6' },
  { id: 'fruit', label: 'Fruit Picks', image: ASSETS.fujiApple, bg: '#FFEFE8' },
  { id: 'meat', label: 'Meat Lover', image: ASSETS.wagyuRibeye, bg: '#FDECE8' },
  { id: 'cheers', label: 'Cheers', image: ASSETS.wineBottleClean, bg: '#FAF0EC' },
  { id: 'veg', label: 'Vegetables', image: '/assets/figma/mp/cat-vegetable.jpg', bg: '#EEF6EC' },
];

const HERO_SLIDES = [
  {
    id: 'flatlay-gourmet',
    image: '/assets/figma/mp/brand-360-bg.png',
    alt: '3hreesixty Natural & Organic Gourmet Picks',
  },
  {
    id: 'flatlay-salad',
    image: '/assets/figma/mp/recipe-salad.png',
    alt: '3hreesixty Fresh Organic Salad Selection',
  },
  {
    id: 'flatlay-fruit',
    image: '/assets/figma/mp/featured-zespri-bg.png',
    alt: '3hreesixty Seasonal Orchard Fruit Picks',
  },
];

/**
 * Exact Figma `96:32537` 3hreesixty red-brown brand wordmark SVG
 * (`3` + `sixty` in #E40032 crimson, `hree` in #512615 warm espresso brown).
 */
const ThreeSixtyWordmark: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    width="97"
    height="20"
    viewBox="0 0 93.3993 19.2693"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="3hreesixty"
    role="img"
    className={`block shrink-0 ${className}`}
  >
    {/* '3' */}
    <path
      d="M3.91706 6.23219H4.14181L4.36656 6.20008C5.84348 5.91112 6.61405 4.30576 5.9398 2.98938L5.84348 2.79673L5.71505 2.6362C4.71973 1.38402 2.82542 1.51245 2.02274 2.86095L1.92642 3.05359L1.8301 3.24623H0L0.0642141 2.95727L0.160535 2.66831C0.995318 0.324493 3.6602 -0.702932 5.84348 0.517135L6.10033 0.67767L6.35719 0.838205C8.2194 2.28302 8.44415 4.98001 6.8709 6.71379L6.64615 6.93854L6.4214 7.13118L6.64615 7.32382L6.8709 7.54857C8.54047 9.37867 8.18729 12.2362 6.13244 13.5847L5.87559 13.7452L5.61873 13.8737C3.46756 14.8369 0.995318 13.7773 0.192642 11.562L0.0963211 11.273L0.032107 10.984H1.8301L1.92642 11.1767L2.02274 11.3693C2.79331 12.6536 4.52709 12.8462 5.58662 11.7867L5.71505 11.6262L5.84348 11.4335C6.67826 10.1171 5.9398 8.35125 4.39866 8.03018H4.17391C4.17391 7.99807 3.94916 7.99807 3.94916 7.99807H1.70167V6.26429H3.94916L3.91706 6.23219Z"
      fill="#E40032"
    />
    {/* 'h' */}
    <path
      d="M17.1452 14.2268V8.96128L17.113 8.70443C16.8883 7.2275 15.6682 6.13587 14.1913 6.00744H13.9344H13.6776C12.2007 6.13587 10.9806 7.25961 10.7559 8.70443V8.96128C10.7237 8.96128 10.7237 9.21814 10.7237 9.21814V14.1947H8.98997V1.7372H10.7237V5.42951L10.9806 5.23687C14.1913 2.89305 18.6542 4.94791 18.9431 8.89707V9.21814V14.1947H17.2094L17.1452 14.2268Z"
      fill="#512615"
    />
    {/* 'r' */}
    <path
      d="M19.8743 14.2268V4.24155H21.608V5.42951L21.8649 5.23687C22.6676 4.62683 23.5345 4.33787 24.5298 4.24155H24.8508V5.97533H24.594C23.0207 6.10376 21.7686 7.35593 21.6401 8.96128V9.21814V14.1947H19.9064L19.8743 14.2268Z"
      fill="#512615"
    />
    {/* 'e' */}
    <path
      d="M33.4234 11.2088C31.5933 13.5526 27.901 12.4931 27.612 9.5071V9.25025H35.8314V8.92918L35.7993 8.60811L35.7351 8.28704C35.3177 6.20008 33.6482 4.59473 31.5291 4.30576H31.208C31.208 4.27366 30.887 4.24155 30.887 4.24155C28.7679 4.24155 26.8736 5.55794 26.1351 7.54857L26.0388 7.86964L25.9746 8.19071L25.9104 8.51179V8.83286C25.6856 10.9519 26.9057 12.9747 28.8321 13.8094L29.1211 13.9379L29.4421 14.0342C31.6254 14.6442 33.905 13.7773 35.093 11.8509L35.2535 11.562L35.3819 11.273L35.5104 10.984H33.584L33.4234 11.2088ZM28.2542 7.25961C29.5385 5.55794 32.107 5.55794 33.4234 7.25961L33.584 7.48436H28.1258L28.2863 7.25961H28.2542Z"
      fill="#512615"
    />
    {/* 'e' */}
    <path
      d="M44.404 11.2088C42.5739 13.5526 38.8816 12.4931 38.5926 9.5071V9.25025H46.812V8.92918L46.7799 8.60811L46.7157 8.28704C46.2983 6.20008 44.5967 4.59473 42.5097 4.30576H42.1886C42.1886 4.27366 41.8676 4.24155 41.8676 4.24155C39.7485 4.24155 37.8542 5.55794 37.1157 7.54857L37.0194 7.86964L36.9552 8.19071L36.891 8.51179V8.83286C36.6983 10.9519 37.8542 12.9426 39.8127 13.8094L40.1017 13.9379L40.4227 14.0342C42.5739 14.6442 44.8856 13.7773 46.0736 11.8509L46.2341 11.562L46.3625 11.273L46.491 10.984H44.5646L44.404 11.2088ZM39.2348 7.25961C40.5191 5.55794 43.0876 5.55794 44.404 7.25961L44.5646 7.48436H39.1064L39.2669 7.25961H39.2348Z"
      fill="#512615"
    />
    {/* 's' */}
    <path
      d="M54.8709 8.35124H50.6007C49.2201 8.09439 49.2522 6.23218 50.6007 6.00743H50.7612H57.7926V4.27365H50.5044C46.9405 4.75526 46.9405 9.66763 50.5044 10.1171H50.7612H54.8709H55.0314C56.412 10.3419 56.412 12.2362 55.0314 12.4931H54.8709H47.8395V14.2268H55.1278C58.6916 13.7773 58.6916 8.83285 55.1278 8.38335H54.8709V8.35124Z"
      fill="#E40032"
    />
    {/* 'i' stem */}
    <path d="M60.5217 4.24155H58.788V14.2268H60.5217V4.24155Z" fill="#E40032" />
    {/* 'i' dot */}
    <path
      d="M60.5539 2.6362V2.50777L60.5217 2.37934C60.2328 1.51245 58.9806 1.60877 58.8201 2.50777V2.6362V2.76463C58.9806 3.66362 60.2007 3.75994 60.5217 2.89305V2.76463C60.5539 2.76463 60.5539 2.6362 60.5539 2.6362Z"
      fill="#E40032"
    />
    {/* 'x' */}
    <path
      d="M69.3191 4.24155H71.5345L67.6495 9.21814L71.5345 14.2268H69.3191L66.5258 10.663L63.7646 14.2268H61.5492L65.4341 9.21814L61.5492 4.24155H63.7646L66.5258 7.80543L69.3191 4.24155Z"
      fill="#E40032"
    />
    {/* 't' */}
    <path
      d="M80.7492 5.97533V4.24155H74.2636V1.7372H72.5298V9.53921L72.5619 9.86028C72.8187 11.8509 74.2315 13.4563 76.1579 14.0021L76.4789 14.0663L76.8 14.1305C78.887 14.4516 80.9739 13.3921 81.9371 11.5298L82.0656 11.2409L82.194 10.9519H80.2676L80.107 11.1767C78.2448 13.5205 74.5846 12.4609 74.2957 9.475V9.21814V5.97533H80.7813H80.7492Z"
      fill="#E40032"
    />
    {/* 'y' */}
    <path
      d="M91.7298 14.2268V13.0389L91.4729 13.2315C88.2622 15.5753 83.7993 13.5205 83.5104 9.57131V9.25024V4.27365H85.2441V9.53921L85.2763 9.79606C85.501 11.2409 86.7532 12.3967 88.198 12.4931H88.4548H88.7117C90.1886 12.3967 91.4087 11.2409 91.6334 9.79606V9.53921L91.6656 9.28235V4.30576H93.3993V14.6121C92.9498 19.8135 86.111 21.0335 83.8635 16.3459L83.7351 16.0569H85.6615L85.8221 16.2817C87.6522 18.6255 91.3445 17.5339 91.6334 14.58V14.3232L91.7298 14.2268Z"
      fill="#E40032"
    />
  </svg>
);

function matchesImmersionCategory(productId: string, cat: ImmersionCatId): boolean {
  if (cat === 'all') return true;
  const p = getProductById(productId);
  const hay = `${p.name} ${p.category} ${(p.searchTags ?? []).join(' ')}`.toLowerCase();
  switch (cat) {
    case 'cheese':
      return hay.includes('cheese') || hay.includes('dairy') || hay.includes('milk');
    case 'fruit':
      return (
        hay.includes('fruit') ||
        hay.includes('kiwi') ||
        hay.includes('apple') ||
        hay.includes('berry') ||
        hay.includes('grape') ||
        hay.includes('orange')
      );
    case 'meat':
      return (
        hay.includes('meat') ||
        hay.includes('beef') ||
        hay.includes('wagyu') ||
        hay.includes('ham') ||
        hay.includes('steak') ||
        hay.includes('chicken')
      );
    case 'cheers':
      return (
        hay.includes('wine') ||
        hay.includes('shiraz') ||
        hay.includes('champagne') ||
        hay.includes('rosé')
      );
    case 'veg':
      return (
        hay.includes('vegetable') ||
        hay.includes('avocado') ||
        hay.includes('tomato') ||
        hay.includes('salad') ||
        hay.includes('olive')
      );
    default:
      return true;
  }
}

export const PreOrderPage: React.FC = () => {
  const goBack = useAppStore((s) => s.goBack);
  const navigate = useAppStore((s) => s.navigate);
  const fulfillmentMode = useAppStore((s) => s.fulfillmentMode);
  const selectedAddressId = useAppStore((s) => s.selectedAddressId);
  const selectedStoreId = useAppStore((s) => s.selectedStoreId);
  const openFulfillmentSheet = useAppStore((s) => s.openFulfillmentSheet);
  const { isMp, isTc, t } = useI18n();

  const [scrolled, setScrolled] = useState(false);
  const [heroIdx, setHeroIdx] = useState(0);
  const [selectedCat, setSelectedCat] = useState<ImmersionCatId>('all');
  const [feedPages, setFeedPages] = useState(2);

  const rootRef = useRef<HTMLDivElement>(null);
  const heroTrackRef = useRef<HTMLDivElement>(null);
  const feedSectionRef = useRef<HTMLElement>(null);
  const feedSentinelRef = useRef<HTMLDivElement>(null);

  // Smooth scroll listener (> 120px switches to white sticky `head` bar across normal & SplitCompare viewports)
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
          setFeedPages((prev) => Math.min(prev + 1, 30));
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

  const fruitShelfProducts = useMemo(
    () =>
      ['shine-muscat', 'zespri-kiwi', 'jumbo-blueberry']
        .map((id) => PRODUCTS.find((p) => p.id === id))
        .filter((p): p is (typeof PRODUCTS)[number] => Boolean(p)),
    []
  );

  const meatShelfProducts = useMemo(
    () =>
      ['wagyu-ribeye-200g', 'aus-ribeye-200g', 'imported-ribeye-800g', 'us-beef-blade']
        .map((id) => PRODUCTS.find((p) => p.id === id))
        .filter((p): p is (typeof PRODUCTS)[number] => Boolean(p)),
    []
  );

  const deliProducts = useMemo(
    () =>
      ['ferrarini-ham', 'emina-cheese']
        .map((id) => PRODUCTS.find((p) => p.id === id))
        .filter((p): p is (typeof PRODUCTS)[number] => Boolean(p)),
    []
  );

  const youMayLikeBase = useMemo(() => {
    const curatedIds = [
      'belena-shiraz',
      'bin-180-wine',
      'nissin-bowl',
      'jumbo-blueberry',
      'emina-cheese',
      'nissin-case',
      'wagyu-ribeye-200g',
      'shine-muscat',
      'ferrarini-ham',
      'aus-hass-avocado',
      'organic-vine-tomatoes',
      'whispering-angel-rose',
    ];
    const base = curatedIds
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter((p): p is (typeof PRODUCTS)[number] => Boolean(p));

    const filtered = base.filter((p) => matchesImmersionCategory(p.id, selectedCat));
    return filtered.length > 0 ? filtered : base;
  }, [selectedCat]);

  const expandedFeed = useMemo(
    () =>
      Array.from({ length: feedPages }, (_, pageIdx) =>
        youMayLikeBase.map((p, idx) => ({
          product: p,
          renderKey: `360-feed-${selectedCat}-p${pageIdx}-i${idx}-${p.id}`,
        }))
      ).flat(),
    [feedPages, selectedCat, youMayLikeBase]
  );

  const handleSelectTopCircle = (catId: Exclude<ImmersionCatId, 'all'>) => {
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
          {t('Coca-Cola')}
        </span>
        <span className="h-[16px] px-[4px] rounded-xs-token bg-[#FFEC99] text-[#1A1A1A] text-[11px] leading-[16px] font-normal inline-flex items-center justify-center shrink-0">
          {t('20% Off')}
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
        <BrandIcon name="chevron-left" size={26} color="#1A1A1A" />
      </button>

      <div className="flex-1 min-w-0 flex flex-col justify-center">
        <div className="h-[22px] flex items-center">
          <ThreeSixtyWordmark />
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

      {/* Balance right spacer so centered brand rhythm stays poised */}
      <div className="w-[24px] shrink-0" aria-hidden="true" />
    </div>
  );

  return (
    <div ref={rootRef} className="min-h-dvh bg-canvas pb-[136px]">
      {/* Scrolled White Sticky `head` Navigation Bar (Figma 11216:410411 / 11216:411449) */}
      {scrolled && (
        <header className="app-fixed-bar top-0 z-40 bg-white border-b border-[#EFEFEF] pt-[env(safe-area-inset-top)] pb-[6px] shadow-[0_2px_8px_rgba(0,0,0,0.06)] transition-colors duration-200">
          {renderNavRow()}
          <div className="px-[8px] pt-[2px]">{renderSearchBar(true)}</div>
        </header>
      )}

      {/* 1. Unified Warm Coral-Peach 3hreesixty Immersion Header (#FAD1C1 -> #FFF7F3 across WE & MP) */}
      <section
        className="w-full pb-[10px] overflow-hidden"
        style={{
          background:
            'linear-gradient(180deg, #FAD1C1 0%, #FCE1D5 54%, #FFF7F3 84%, var(--color-surface-canvas) 100%)',
        }}
      >
        <div className="pt-[max(6px,env(safe-area-inset-top))]">{renderNavRow()}</div>

        {/* Search Bar with #858585 icon + "Coca-Cola" + "20% Off" + "Search" */}
        <div className="px-[8px] pt-[4px]">{renderSearchBar(false)}</div>

        {/* Pure Flatlay Gourmet Carousel (1/10) — Zero dark scrim or overlaid text */}
        <div className="px-[8px] pt-[8px]">
          <div
            className={`relative h-[120px] overflow-hidden bg-[#FFF2DF] ${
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
                  onClick={() => navigate('pdp', 'organic-chicken-breast')}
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
              {heroIdx + 1}/10
            </span>
          </div>
        </div>
      </section>

      {/* Content Floors */}
      <div className={`flex flex-col gap-[8px] ${isMp ? 'px-0' : 'px-[8px]'}`}>
        {/* 2. 5 Circular Category Icons Row */}
        <section
          className={`bg-card px-[4px] py-[12px] grid grid-cols-5 gap-[2px] ${
            isMp ? 'rounded-none' : 'rounded-[12px]'
          }`}
        >
          {PREORDER_CATEGORIES.map((cat) => {
            const active = selectedCat === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectTopCircle(cat.id)}
                className="flex flex-col items-center gap-[4px] active:scale-95 transition-transform"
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
                    active
                      ? 'font-bold text-brand'
                      : 'font-normal text-[#1A1A1A]'
                  }`}
                >
                  {t(cat.label)}
                </span>
              </button>
            );
          })}
        </section>

        {/* 3. Warm Apricot Illustrated Floor 1: Top Fruit Picks (gap-[4px] shelf) */}
        <section
          className={`bg-card overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.04)] ${
            isMp ? 'rounded-none' : 'rounded-[12px]'
          }`}
        >
          <div
            className="h-[64px] px-[16px] flex items-center justify-between relative overflow-hidden"
            style={{
              background:
                'linear-gradient(95deg, #FAD6AF 0%, #FDE8CF 55%, #F7C591 100%)',
            }}
          >
            <h2 className="text-[18px] leading-[24px] font-semibold text-[#3E2448] tracking-[-0.3px] z-10">
              {t('Top Fruit Picks')}
            </h2>
            <div className="flex items-center gap-[4px] z-10">
              <img
                src={ASSETS.fujiApple}
                alt=""
                className="w-[46px] h-[46px] object-contain mix-blend-multiply"
              />
              <img
                src={ASSETS.blueberry}
                alt=""
                className="w-[44px] h-[44px] object-contain mix-blend-multiply"
              />
              <img
                src={ASSETS.kiwi}
                alt=""
                className="w-[42px] h-[42px] object-contain mix-blend-multiply"
              />
            </div>
          </div>

          <div className="px-[12px] py-[8px] flex gap-[4px] overflow-x-auto no-scrollbar">
            {fruitShelfProducts.map((item, idx) => (
              <div
                key={item.id}
                onClick={() => navigate('pdp', item.id)}
                className={`${
                  fruitShelfProducts.length > 1 && idx === 0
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
                  {item.badge && (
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

        {/* 4. Warm Coral-Peach Illustrated Floor 2: Meat (gap-[4px] horizontal shelf) */}
        <section
          className={`bg-card overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.04)] ${
            isMp ? 'rounded-none' : 'rounded-[12px]'
          }`}
        >
          <div
            className="h-[64px] px-[16px] flex items-center justify-between relative overflow-hidden"
            style={{
              background:
                'linear-gradient(95deg, #F8CBC1 0%, #FCE2DC 56%, #F1B2A4 100%)',
            }}
          >
            <h2 className="text-[18px] leading-[24px] font-semibold text-[#751A0A] tracking-[-0.3px] z-10">
              {t('Meat')}
            </h2>
            <div className="flex items-center gap-[4px] z-10">
              <img
                src="/assets/figma/categories/prod-ribeye-200g.png"
                alt=""
                className="w-[52px] h-[52px] object-contain mix-blend-multiply"
              />
              <img
                src={ASSETS.beef}
                alt=""
                className="w-[48px] h-[48px] object-contain mix-blend-multiply"
              />
            </div>
          </div>

          <div className="px-[12px] py-[8px] flex gap-[4px] overflow-x-auto no-scrollbar">
            {meatShelfProducts.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                variant="compact"
                badge={p.id === 'imported-ribeye-800g' ? 'New' : p.badge}
                className="w-[132px] shrink-0"
              />
            ))}
          </div>
        </section>

        {/* 5. Warm Peach-Cream Illustrated Floor 3: Delicatessen (gap-[4px] cards) */}
        <section
          className={`bg-card overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.04)] ${
            isMp ? 'rounded-none' : 'rounded-[12px]'
          }`}
        >
          <div
            className="h-[64px] px-[16px] flex items-center justify-between relative overflow-hidden"
            style={{
              background:
                'linear-gradient(95deg, #F7D8C5 0%, #FBECE1 56%, #EFC2A8 100%)',
            }}
          >
            <h2 className="text-[18px] leading-[24px] font-semibold text-[#59210B] tracking-[-0.3px] z-10">
              {t('Delicatessen')}
            </h2>
            <div className="flex items-center gap-[4px] z-10">
              <img
                src={ASSETS.eminaCheese}
                alt=""
                className="w-[48px] h-[48px] object-contain mix-blend-multiply"
              />
              <img
                src={ASSETS.ferrariniHam}
                alt=""
                className="w-[48px] h-[48px] object-contain mix-blend-multiply"
              />
            </div>
          </div>

          <div className="px-[12px] py-[8px] flex flex-col gap-[4px]">
            {deliProducts.map((item) => (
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
                  {item.badge && (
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

        {/* 6. "You May Like" — 2-Column Waterfall (No "See all" link per Figma 11216:409007 / 11216:411463) */}
        <section
          ref={feedSectionRef}
          className={`pt-[4px] ${isMp ? 'px-[8px]' : ''}`}
        >
          <div className="px-[4px] pb-[8px]">
            <h2 className="text-[16px] leading-[24px] font-bold text-heading font-heading">
              {t('You May Like', '猜你喜歡')}
            </h2>
          </div>

          {/* Category FilterPills */}
          <div className="flex items-center gap-[6px] overflow-x-auto no-scrollbar pb-[10px] px-[2px]">
            <FilterPill
              size="sm"
              label="All"
              selected={selectedCat === 'all'}
              onClick={() => setSelectedCat('all')}
            />
            {PREORDER_CATEGORIES.map((cat) => (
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
            {t('Loading more pre-order picks…')}
          </div>
        </section>
      </div>

      {/* Fixed Bottom Shell — follows WE / MP Baseline / MP New (Filled) tokens */}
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
