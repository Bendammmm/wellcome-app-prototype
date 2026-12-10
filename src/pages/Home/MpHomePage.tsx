import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ASSETS,
  BANNERS,
  DELIVERY_ADDRESSES,
  PICKUP_STORES,
  PRODUCTS,
  getProductById,
} from '../../data/catalog';
import { useAppStore } from '../../store/useAppStore';
import { useEffectiveTheme } from '../../theme/themeConfig';
import { AppTabBar } from '../../components/shared/AppTabBar';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { FilterPill } from '../../components/shared/FilterPill';
import { HeroSnowfall } from '../../components/shared/HeroSnowfall';
import { ModuleShelf, ModuleTitle } from '../../components/shared/Module';
import { PriceBlock } from '../../components/shared/PriceBlock';
import { ProductAddControl } from '../../components/shared/ProductAddControl';
import { ProductBadge } from '../../components/shared/ProductBadge';
import { ProductCard } from '../../components/shared/ProductCard';
import { PromoTag } from '../../components/shared/PromoTag';
import { ThresholdProgressBar } from '../../components/shared/ThresholdProgressBar';
import { tc, useI18n } from '../../i18n/mpTc';

const MP_ASSETS = {
  heroSeasonToSavour: '/assets/figma/mp-v2/hero-season-to-savour.png',
  heroSteak: '/assets/figma/mp/hero-steak.png',
  catWine: '/assets/figma/mp/cat-wine.png',
  catMeat: '/assets/figma/mp/cat-meat.png',
  catFruit: '/assets/figma/mp/cat-fruit.png',
  catSeafood: '/assets/figma/mp/cat-seafood.png',
  catDairy: '/assets/figma/mp/cat-dairy.jpg',
  catVegetable: '/assets/figma/mp/cat-vegetable.jpg',
  catBakery: '/assets/figma/mp/cat-bakery.jpg',
  catSnacks: '/assets/figma/mp/cat-snacks.jpg',
  qualityBg: '/assets/figma/mp/quality-bg.png',
  qualityTitle: '/assets/figma/mp/quality-title.svg',
  qualitySalmon: '/assets/figma/mp/quality-salmon.png',
  qualityRose: '/assets/figma/mp/quality-rose.png',
  qualityOrange: '/assets/figma/mp/quality-orange.png',
  rank1: '/assets/figma/mp/rank-1.svg',
  rank2: '/assets/figma/mp/rank-2.svg',
  rank3: '/assets/figma/mp/rank-3.svg',
  preorderWagyuBg: '/assets/figma/mp/preorder-wagyu-bg.png',
  preorderWagyu1: '/assets/figma/mp/preorder-wagyu-1.png',
  preorderWagyu2: '/assets/figma/mp/preorder-wagyu-2.png',
  preorderChampagneBg: '/assets/figma/mp/preorder-champagne-bg.png',
  preorderChampagne1: '/assets/figma/mp/preorder-champagne-1.png',
  preorderChampagne2: '/assets/figma/mp/preorder-champagne-2.png',
  brand360Bg: '/assets/figma/mp/brand-360-bg.png',
  brand360Logo: '/assets/figma/mp/brand-360-logo.svg',
  brand360Prod: '/assets/figma/mp/brand-360-prod.png',
  brandOliversBg: '/assets/figma/mp/brand-olivers-bg.png',
  brandOliversLogo: '/assets/figma/mp/brand-olivers-logo.svg',
  brandOliversProd: '/assets/figma/mp/brand-olivers-prod.png',
  featuredZespriBg: '/assets/figma/mp/featured-zespri-bg.png',
  featuredZespriLogo: '/assets/figma/mp/featured-zespri-logo.png',
  brandTab2: '/assets/figma/mp/brand-tab-2.png',
  brandTab3: '/assets/figma/mp/brand-tab-3.png',
  brandTab4: '/assets/figma/mp/brand-tab-4.png',
  zespri5pc: '/assets/figma/mp/zespri-5pc.png',
  waterfallCellarBanner: '/assets/figma/mp/waterfall-cellar-banner.png',
};

const WATERFALL_POSTERS = [
  {
    id: 'cellar-moments',
    img: MP_ASSETS.waterfallCellarBanner,
    alt: 'Good Company Great Moments',
    pdpId: 'ruinart-blanc-de-blancs',
  },
  {
    id: 'wine-deals',
    img: '/assets/figma/banners/waterfall_wine_deals.png',
    alt: 'Cellar Specials Top Wine Picks',
    pdpId: 'ardbeg-anthology-15yo',
  },
  {
    id: 'fruit-deals',
    img: '/assets/figma/banners/waterfall_fruit_deals.png',
    alt: 'Fresh FruitFest',
    pdpId: 'nagano-shine-muscat-600g',
  },
  {
    id: 'preorder-shelf',
    img: BANNERS.preorderShelf,
    alt: 'Fresh Pre-order Selection',
    route: 'pre-order' as const,
  },
];

const QUALITY_CATS = ['All', 'Seasonal Pick', 'Healthy Choice', 'Winter Warmers'] as const;

const QUICK_CATEGORIES = [
  { label: 'Wine', img: MP_ASSETS.catWine, productId: 'belena-shiraz' },
  { label: 'Meat', img: MP_ASSETS.catMeat, productId: 'us-beef-blade' },
  { label: 'Fruit', img: MP_ASSETS.catFruit, productId: 'fuji-apple' },
  { label: 'Seafood', img: MP_ASSETS.catSeafood, productId: 'atlantic-salmon' },
  { label: 'Dairy, Chilled & Eggs', img: MP_ASSETS.catDairy, productId: 'emina-cheese' },
  { label: 'Vegetable', img: MP_ASSETS.catVegetable, productId: 'organic-vine-tomatoes' },
  { label: 'Bakery', img: MP_ASSETS.catBakery, productId: 'artisan-sourdough-pizza-base' },
  { label: 'Snacks', img: MP_ASSETS.catSnacks, productId: 'nissin-bowl' },
];

export const MpHomePage: React.FC = () => {
  const navigate = useAppStore((s) => s.navigate);
  const fulfillmentMode = useAppStore((s) => s.fulfillmentMode);
  const selectedAddressId = useAppStore((s) => s.selectedAddressId);
  const selectedStoreId = useAppStore((s) => s.selectedStoreId);
  const openFulfillmentSheet = useAppStore((s) => s.openFulfillmentSheet);
  const showToast = useAppStore((s) => s.showToast);
  const userProfile = useAppStore((s) => s.userProfile);
  const t = useEffectiveTheme();
  const { isTc, t: i18n } = useI18n();

  const [scrolled, setScrolled] = useState(false);
  const [heroSlide, setHeroSlide] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [catScrollRatio, setCatScrollRatio] = useState(0);
  const [qualityCat, setQualityCat] = useState<(typeof QUALITY_CATS)[number]>('All');
  const [preorderSlide, setPreorderSlide] = useState(0);
  const [activeBrandIdx, setActiveBrandIdx] = useState(0);
  const [brandDeckTick, setBrandDeckTick] = useState(0);
  const [feedTab, setFeedTab] = useState<'seasonal' | 'dinner' | 'healthy'>('seasonal');
  const [posterSlide, setPosterSlide] = useState(0);
  const [posterPaused, setPosterPaused] = useState(false);
  const [feedPages, setFeedPages] = useState(2);

  const rootRef = useRef<HTMLDivElement>(null);
  const heroTrackRef = useRef<HTMLDivElement>(null);
  const catTrackRef = useRef<HTMLDivElement>(null);
  const preorderTrackRef = useRef<HTMLDivElement>(null);
  const posterTrackRef = useRef<HTMLDivElement>(null);
  const feedSentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setFeedPages(2);
  }, [feedTab]);

  useEffect(() => {
    const sentinel = feedSentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setFeedPages((prev) => Math.min(prev + 1, 20));
        }
      },
      { rootMargin: '320px 0px' }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setBrandDeckTick((prev) => prev + 1);
    }, 3200);
    return () => window.clearInterval(timer);
  }, []);

  // Hero 2-slide auto-carousel (4s)
  useEffect(() => {
    if (heroPaused) return;
    const timer = window.setInterval(() => {
      const next = (heroSlide + 1) % 2;
      setHeroSlide(next);
      const el = heroTrackRef.current;
      if (el && el.clientWidth > 0) {
        el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' });
      }
    }, 4000);
    return () => window.clearInterval(timer);
  }, [heroSlide, heroPaused]);

  // Waterfall 4-poster auto-carousel (3.5s)
  useEffect(() => {
    if (posterPaused) return;
    const timer = window.setInterval(() => {
      const next = (posterSlide + 1) % WATERFALL_POSTERS.length;
      setPosterSlide(next);
      const el = posterTrackRef.current;
      if (el && el.clientWidth > 0) {
        el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' });
      }
    }, 3500);
    return () => window.clearInterval(timer);
  }, [posterSlide, posterPaused]);

  useEffect(() => {
    const scrollParent = rootRef.current?.closest('.overflow-y-auto') as HTMLElement | null;
    const readY = () => (scrollParent ? scrollParent.scrollTop : window.scrollY);
    const onScroll = () => setScrolled(readY() > 160);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    scrollParent?.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      scrollParent?.removeEventListener('scroll', onScroll);
    };
  }, []);

  const handleHeroScroll = () => {
    const el = heroTrackRef.current;
    if (!el || el.clientWidth === 0) return;
    setHeroSlide(Math.round(el.scrollLeft / el.clientWidth));
  };

  const handlePosterScroll = () => {
    const el = posterTrackRef.current;
    if (!el || el.clientWidth === 0) return;
    setPosterSlide(Math.round(el.scrollLeft / el.clientWidth));
  };

  const handleCatScroll = () => {
    const el = catTrackRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) {
      setCatScrollRatio(0);
      return;
    }
    setCatScrollRatio(Math.min(1, Math.max(0, el.scrollLeft / maxScroll)));
  };

  const handlePreorderScroll = () => {
    const el = preorderTrackRef.current;
    if (!el || el.clientWidth === 0) return;
    setPreorderSlide(Math.round(el.scrollLeft / el.clientWidth));
  };

  const currentAddr =
    DELIVERY_ADDRESSES.find((a) => a.id === selectedAddressId) ?? DELIVERY_ADDRESSES[0];
  const currentStore =
    PICKUP_STORES.find((s) => s.id === selectedStoreId) ?? PICKUP_STORES[0];

  const isDelivery = fulfillmentMode === 'delivery';
  const navLocation = isDelivery
    ? `to ${currentAddr.shortNavLabel}`
    : `· ${currentStore.shortNavLabel}`;

  const qualityGroups = useMemo(() => {
    const baseItems = [
      {
        id: 'atlantic-salmon',
        name: 'Kirkland Signature Fresh Farmed Atlantic Salmon Portions',
        img: MP_ASSETS.qualitySalmon,
        price: 168.0,
        originalPrice: 198.0,
        promo: '20% off',
        saved: 'Saved $20.00',
        badge: 'New' as const,
        tag: 'Healthy Choice',
      },
      {
        id: 'whispering-angel-rose',
        name: "CH D'ESCLANS Whispering Angel 24/25 (750mL)",
        img: MP_ASSETS.qualityRose,
        price: 178.0,
        originalPrice: 200.0,
        tag: 'Seasonal Pick',
      },
      {
        id: 'flash-orange',
        name: 'Australian Navel Orange High Brix 1kg',
        img: MP_ASSETS.qualityOrange,
        price: 78.0,
        originalPrice: 98.0,
        tag: 'Seasonal Pick',
      },
      {
        id: 'zespri-kiwi',
        name: 'ZESPRI JUMBLE GOLD KIWIFRUIT 1PC',
        img: ASSETS.kiwi,
        price: 35.0,
        originalPrice: 45.0,
        tag: 'Healthy Choice',
      },
      {
        id: 'wagyu-ribeye-200g',
        name: 'YAMAGATA GYU Japan Yamagata Chilled A5 Grade Wagyu Ribeye',
        img: MP_ASSETS.preorderWagyu2,
        price: 456.0,
        originalPrice: 520.0,
        tag: 'Winter Warmers',
      },
      {
        id: 'jumbo-blueberry',
        name: 'Australian Super Jumbo Blueberry (200g)',
        img: ASSETS.blueberry,
        price: 28.9,
        originalPrice: 35.0,
        tag: 'Healthy Choice',
      },
      {
        id: 'ruinart-rose-champagne',
        name: 'RUINART Rose NV 750mL (750mL)',
        img: MP_ASSETS.preorderChampagne1,
        price: 730.0,
        originalPrice: 800.0,
        tag: 'Winter Warmers',
      },
      {
        id: 'fuji-apple',
        name: 'China Fuji Apple 1EA High Sweetness',
        img: ASSETS.fujiApple,
        price: 15.0,
        originalPrice: 18.0,
        tag: 'Seasonal Pick',
      },
      {
        id: 'emina-cheese',
        name: 'Emina Vanilla Dessert Cheese 6PC',
        img: MP_ASSETS.brandOliversProd,
        price: 67.0,
        originalPrice: 75.0,
        tag: 'Winter Warmers',
      },
    ];

    const ordered =
      qualityCat === 'All'
        ? baseItems
        : [
            ...baseItems.filter((item) => item.tag === qualityCat),
            ...baseItems.filter((item) => item.tag !== qualityCat),
          ];

    const rankIcons: Record<number, string> = {
      1: MP_ASSETS.rank1,
      2: MP_ASSETS.rank1,
      3: MP_ASSETS.rank1,
    };

    const ranked = ordered.map((item, idx) => ({
      ...item,
      rank: idx + 1,
      rankImg: rankIcons[idx + 1],
    }));

    return [ranked.slice(0, 3), ranked.slice(3, 6), ranked.slice(6, 9)];
  }, [qualityCat]);

  const preorderWagyuPicks = [
    {
      id: 'us-beef-blade',
      name: 'YAMAGATA GYU Japan Yamagata Chilled A5 Grade Wagyu Beef Sukiyaki',
      img: MP_ASSETS.preorderWagyu1,
      price: 218.0,
      originalPrice: 388.0,
    },
    {
      id: 'wagyu-ribeye-200g',
      name: 'YAMAGATA GYU Japan Yamagata Chilled A5 Grade Wagyu Beef Ribeye',
      img: MP_ASSETS.preorderWagyu2,
      price: 456.0,
      originalPrice: 546.0,
      signature: true,
    },
  ];

  const preorderChampagnePicks = [
    {
      id: 'ruinart-rose-champagne',
      name: 'RUINART Rose NV 750mL (750mL)',
      img: MP_ASSETS.preorderChampagne1,
      price: 730.0,
      originalPrice: 800.0,
      promo: '20% off',
    },
    {
      id: 'bin-180-wine',
      name: "CHAMPAGNE JEAN VESSELLE Brut Nature L'Expression Nature NV (750mL)",
      img: MP_ASSETS.preorderChampagne2,
      price: 450.0,
      originalPrice: 546.0,
    },
  ];

  const featuredBrands = [
    {
      id: 'zespri',
      name: 'Zespri',
      logo: MP_ASSETS.featuredZespriLogo,
      bg: '#BAD6EB',
      heroImg: MP_ASSETS.featuredZespriBg,
      products: [
        {
          ...getProductById('zespri-kiwi'),
          price: 40.0,
          originalPrice: 45.0,
          promoTags: [],
        },
        {
          ...getProductById('zespri-kiwi'),
          id: 'fuji-apple',
          name: 'Zespri Gold Kiwifruit 5PC',
          image: MP_ASSETS.zespri5pc,
          price: 120.0,
          originalPrice: undefined,
          promoTags: [],
        },
      ],
    },
    {
      id: 'brand2',
      name: 'Bibigo',
      logo: MP_ASSETS.brandTab2,
      bg: '#583721',
      heroImg: MP_ASSETS.preorderChampagneBg,
      products: [
        { ...PRODUCTS.find((p) => p.id === 'belena-shiraz')!, promoTags: [] },
        { ...PRODUCTS.find((p) => p.id === 'bin-180-wine')!, promoTags: [] },
      ],
    },
    {
      id: 'brand3',
      name: 'Woolworths',
      logo: MP_ASSETS.brandTab3,
      bg: '#633223',
      heroImg: MP_ASSETS.preorderWagyuBg,
      products: [
        { ...PRODUCTS.find((p) => p.id === 'us-beef-blade')!, promoTags: [] },
        { ...PRODUCTS.find((p) => p.id === 'ferrarini-ham')!, promoTags: [] },
      ],
    },
    {
      id: 'benecol',
      name: 'Benecol',
      logo: MP_ASSETS.brandTab4,
      bg: '#E97B20',
      heroImg: MP_ASSETS.brand360Bg,
      products: [
        { ...PRODUCTS.find((p) => p.id === 'fuji-apple')!, promoTags: [] },
        { ...PRODUCTS.find((p) => p.id === 'jumbo-blueberry')!, promoTags: [] },
      ],
    },
  ];

  const activeBrand = featuredBrands[activeBrandIdx] ?? featuredBrands[0];

  const recommendedForYou = [
    { ...getProductById('ryusei-junmai-sake'), promoTags: [] },
    {
      ...getProductById('atlantic-salmon'),
      name: 'Kirkland Signature Fresh Farmed Atlantic Salmon Portions',
      originalPrice: 120.0,
      promoTags: [],
    },
    { ...getProductById('mizkan-yuzu-vinegar'), promoTags: [] },
    { ...getProductById('arataki-manuka-honey'), promoTags: [] },
    { ...getProductById('shine-muscat-grapes'), promoTags: [] },
    { ...getProductById('wagyu-ribeye-200g'), promoTags: [] },
    { ...getProductById('jumbo-blueberry'), promoTags: [] },
    { ...getProductById('emina-cheese'), promoTags: [] },
    { ...getProductById('aus-hass-avocado'), promoTags: [] },
    { ...getProductById('ruinart-rose-champagne'), promoTags: [] },
  ];

  const todaysDeals = [
    { ...getProductById('ryusei-junmai-sake'), promoTags: [] },
    {
      ...getProductById('atlantic-salmon'),
      name: 'Kirkland Signature Fresh Farmed Atlantic Salmon Portions',
      originalPrice: 120.0,
      promoTags: [],
    },
    { ...getProductById('mizkan-yuzu-vinegar'), promoTags: [] },
    { ...getProductById('ruinart-blanc-de-blancs'), promoTags: [] },
    { ...getProductById('aultmore-12yo-whisky'), promoTags: [] },
    { ...getProductById('whispering-angel-rose'), promoTags: [] },
    { ...getProductById('ferrarini-ham'), promoTags: [] },
    { ...getProductById('amaou-strawberries'), promoTags: [] },
    { ...getProductById('nagano-shine-muscat-600g'), promoTags: [] },
    { ...getProductById('tasmania-cherry-2kg'), promoTags: [] },
  ];

  const { leftBaseFeed, rightBaseFeed } = (() => {
    const leftPool = [
      { ...getProductById('nagano-shine-muscat-600g'), badge: 'New' as const, promoTags: [] },
      {
        ...getProductById('jumbo-blueberry'),
        name: 'Australian Super Jumbo Blueberry (200g)',
        price: 88.0,
        originalPrice: 120.0,
        promoTags: [],
      },
      {
        ...getProductById('atlantic-salmon'),
        name: 'Kirkland Signature Fresh Farmed Atlantic Salmon Portions',
        originalPrice: 120.0,
        promoTags: [],
      },
      { ...getProductById('aultmore-12yo-whisky'), promoTags: [] },
    ];
    const rightPool = [
      { ...getProductById('ardbeg-anthology-15yo'), promoTags: [] },
      { ...getProductById('silk-blueberry-yogurt'), promoTags: [] },
      { ...getProductById('peppercorn-beef-burgers'), promoTags: [] },
      { ...getProductById('ruinart-blanc-de-blancs'), promoTags: [] },
    ];
    if (feedTab === 'dinner') {
      return {
        leftBaseFeed: [...rightPool].reverse(),
        rightBaseFeed: [...leftPool].reverse(),
      };
    }
    if (feedTab === 'healthy') {
      const all = [...leftPool, ...rightPool].sort((a, b) => a.price - b.price);
      return {
        leftBaseFeed: all.filter((_, idx) => idx % 2 === 0),
        rightBaseFeed: all.filter((_, idx) => idx % 2 === 1),
      };
    }
    return { leftBaseFeed: leftPool, rightBaseFeed: rightPool };
  })();

  const topFruits = [
    { rank: 1, product: PRODUCTS.find((p) => p.id === 'fuji-apple')!, displayPrice: 18 },
    { rank: 2, product: PRODUCTS.find((p) => p.id === 'jumbo-blueberry')!, displayPrice: 35 },
    { rank: 3, product: PRODUCTS.find((p) => p.id === 'zespri-kiwi')!, displayPrice: 60 },
  ];

  const heroTopGradient = t.isMpOpt1
    ? 'linear-gradient(180deg, #28443C 0%, rgba(40,68,60,0.88) 42%, rgba(40,68,60,0) 78%)'
    : 'linear-gradient(180deg, #000000 0%, rgba(0,0,0,0.88) 42%, rgba(0,0,0,0) 78%)';

  const stickyHeaderBg = t.isMpOpt1 ? '#28443C' : '#000000';

  const headingStyle: React.CSSProperties = {
    fontFamily: t.headingFont,
    color: t.headingColor,
  };

  const subTitleStyle: React.CSSProperties = {
    fontFamily: t.isMpOpt1 ? t.headingFont : "'Noto Sans', sans-serif",
    color: t.isMpOpt1 ? 'var(--color-blue-500)' : t.headingColor,
  };

  return (
    <div
      ref={rootRef}
      className="min-h-dvh pb-[148px] transition-colors duration-200"
      style={{ backgroundColor: t.canvasBg }}
    >
      {/* Scrolled Sticky Dark Header (Black in Baseline -> MP Green #28443C in New) */}
      {scrolled && (
        <header
          className="app-fixed-bar top-0 z-40 px-3 pt-[max(10px,env(safe-area-inset-top))] pb-2.5 flex items-center gap-2 shadow-md transition-colors duration-200"
          style={{ backgroundColor: stickyHeaderBg }}
        >
          <button
            type="button"
            onClick={openFulfillmentSheet}
            aria-label="Switch delivery or pick-up"
            className="w-[28px] h-[28px] flex items-center justify-center shrink-0 active:opacity-75"
          >
            <BrandIcon
              name={isDelivery ? 'truck' : 'cnc-bag'}
              size={24}
              color="#FFFFFF"
            />
          </button>

          <button
            type="button"
            onClick={() => navigate('search')}
            className="flex-1 h-[36px] bg-white pl-3 pr-1 flex items-center gap-1.5 text-left"
          >
            <BrandIcon name="search" size={16} color="#858585" />
            <span className="text-[13px] leading-[18px] text-[#858585] truncate">
              {tc('Coca-Cola', isTc)}
            </span>
            <PromoTag label="20% Off" />
            <div className="flex-1" />
            <BrandIcon name="qr-scan" size={20} color="#1A1A1A" className="mr-1" />
            <span className="h-[28px] px-3 bg-[#F3F8F5] text-[#28443C] text-[12px] leading-[16px] font-medium inline-flex items-center">
              {tc('Search', isTc)}
            </span>
          </button>

          <div className="flex items-center gap-2.5 shrink-0 text-white">
            <button
              type="button"
              onClick={() => showToast(i18n('No new notifications'))}
              className="flex flex-col items-center shrink-0"
            >
              <BrandIcon name="bell-notice" size={24} color="#FFFFFF" label={i18n('Notice')} />
              <span className="text-[10px] leading-[12px] font-medium">{tc('Notice', isTc)}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('in-store')}
              className="flex flex-col items-center shrink-0"
            >
              <BrandIcon name="store" size={24} color="#FFFFFF" label={i18n('Store')} />
              <span className="text-[10px] leading-[12px] font-medium">{tc('Store', isTc)}</span>
            </button>
          </div>
        </header>
      )}

      {/* 1. Editorial Hero Banner Carousel (Figma 11309:218510 / I11309:218510;11366:129787) */}
      <section
        className="relative w-full h-[291px] overflow-hidden bg-[#28443C]"
        onTouchStart={() => setHeroPaused(true)}
        onTouchEnd={() => setHeroPaused(false)}
        onMouseEnter={() => setHeroPaused(true)}
        onMouseLeave={() => setHeroPaused(false)}
      >
        {/* 2-Slide Swipeable Background Track */}
        <div
          ref={heroTrackRef}
          onScroll={handleHeroScroll}
          className="absolute inset-0 flex overflow-x-auto snap-x snap-mandatory no-scrollbar"
        >
          {/* Slide 1: A SEASON TO SAVOUR (full-bleed artwork, no overlaid headline) */}
          <div
            onClick={() => navigate('pre-order')}
            className="relative w-full h-full shrink-0 snap-center cursor-pointer"
          >
            <img
              src={MP_ASSETS.heroSeasonToSavour}
              alt="A Season to Savour — Little moments. Lasting memories."
              className="w-full h-full object-cover object-center"
            />
          </div>

          {/* Slide 2: Premium Selection Steak */}
          <div className="relative w-full h-full shrink-0 snap-center bg-[#0E0E0E]">
            <img
              src={MP_ASSETS.heroSteak}
              alt="Market Place Premium Selection"
              className="absolute inset-x-0 top-[44px] w-full h-[254px] object-cover object-center"
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(90deg, rgba(0,0,0,0.68) 0%, rgba(0,0,0,0.22) 55%, rgba(0,0,0,0.05) 100%)',
              }}
            />
            <div
              className="absolute inset-0 pointer-events-none transition-all duration-300"
              style={{ backgroundImage: heroTopGradient }}
            />
            <div className="relative z-10 h-full flex flex-col justify-end px-4 pb-4 space-y-1.5">
              <p
                className="text-[10px] tracking-[0.14em] uppercase font-normal transition-colors"
                style={{ color: t.gold }}
              >
                PREMIUM SELECTION
              </p>
              <div className="w-[18px] h-[1px] bg-white/55" />
              <h1
                className="text-[20px] leading-[26px] font-normal text-white"
                style={{ fontFamily: t.adHeroFont }}
              >
                A great evening,
                <br />
                beautifully simple.
              </h1>
            </div>
          </div>
        </div>

        {/* Festive Christmas Snowfall Easter Egg (auto-disabled in QA freeze & reduced motion) */}
        <HeroSnowfall />

        {/* Fixed Top Bar & Sharp Search Bar Overlaid on Hero */}
        <div className="relative z-20 px-4 pt-[max(14px,env(safe-area-inset-top))] space-y-2.5 pointer-events-none">
          <div className="flex items-start justify-between pointer-events-auto">
            <div className="space-y-0.5 min-w-0 flex-1 pr-2">
              <button
                type="button"
                onClick={() => navigate('yuu-id')}
                className="inline-flex items-center gap-1 text-[12px] leading-[16px] font-medium text-white active:opacity-80"
              >
                <span className="font-semibold tabular-nums">
                  {userProfile.yuuPoints.toLocaleString()}
                </span>
                <img src={ASSETS.yuuCoin} alt="yuu" className="w-[14px] h-[14px] object-contain" />
                <span className="tabular-nums">
                  = &#36;{(userProfile.yuuPoints / 200).toFixed(2)}
                </span>
              </button>

              <button
                type="button"
                onClick={openFulfillmentSheet}
                className="flex items-center gap-1 text-[14px] leading-[20px] text-white max-w-full"
              >
                <BrandIcon
                  name={isDelivery ? 'truck' : 'cnc-bag'}
                  size={18}
                  color="#FFFFFF"
                />
                <span className="font-bold shrink-0">
                  {isDelivery ? tc('Delivery', isTc) : tc('Click & Collect', isTc)}
                </span>
                <span className="truncate font-normal text-white/90">
                  {tc(navLocation, isTc)}
                </span>
                <BrandIcon name="chevron-down" size={16} color="#FFFFFF" />
              </button>
            </div>

            <div className="flex items-center gap-3.5 shrink-0 pt-0.5 text-white">
              <button
                type="button"
                onClick={() => showToast(i18n('No new notifications'))}
                className="flex flex-col items-center"
              >
                <BrandIcon name="bell-notice" size={24} color="#FFFFFF" label={i18n('Notice')} />
                <span className="text-[10px] leading-[13px] text-white/90">{tc('Notice', isTc)}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('in-store')}
                className="flex flex-col items-center"
              >
                <BrandIcon name="store" size={24} color="#FFFFFF" label={i18n('Store')} />
                <span className="text-[10px] leading-[13px] text-white/90">{tc('Store', isTc)}</span>
              </button>
            </div>
          </div>

          {/* Sharp Editorial Search Bar (0px sharp, 20% Off tag, #F3F8F5 Search button) */}
          <button
            type="button"
            onClick={() => navigate('search')}
            className="w-full h-[38px] bg-white pl-3 pr-1 flex items-center gap-2 shadow-sm pointer-events-auto"
          >
            <BrandIcon name="search" size={16} color="#858585" />
            <span className="text-[14px] leading-[20px] text-[#858585]">{tc('Coca-Cola', isTc)}</span>
            <PromoTag label="20% Off" />
            <div className="flex-1" />
            <BrandIcon name="qr-scan" size={20} color="#1A1A1A" className="mr-1" />
            <span className="h-[30px] px-3.5 bg-[#F3F8F5] text-[#28443C] text-[13px] leading-[18px] font-medium inline-flex items-center justify-center">
              {tc('Search', isTc)}
            </span>
          </button>
        </div>

        {/* Bottom-right 1/2 Capsule Indicator */}
        <span className="pointer-events-none absolute bottom-[10px] right-[12px] z-20 h-[20px] px-[8px] rounded-full bg-black/45 text-white text-[10px] leading-[14px] font-medium inline-flex items-center justify-center tabular-nums">
          {heroSlide + 1}/2
        </span>
      </section>

      {/* 2. 8 Circular Editorial Category Strip ("Dairy, Chilled & Eggs", "Vegetable") */}
      <section className="pt-4 pb-2 flex flex-col items-center gap-3">
        <div
          ref={catTrackRef}
          onScroll={handleCatScroll}
          className="w-full flex items-start gap-1.5 overflow-x-auto no-scrollbar px-3"
        >
          {QUICK_CATEGORIES.map((cat) => (
            <button
              key={cat.label}
              type="button"
              onClick={() => navigate('categories')}
              className="w-[74px] shrink-0 flex flex-col items-center gap-1.5 active:opacity-80"
            >
              <div className="w-[56px] h-[56px] rounded-full overflow-hidden bg-[#1A1A1A] shrink-0">
                <img src={cat.img} alt={cat.label} className="w-full h-full object-cover" />
              </div>
              <span className="text-[12px] leading-[15px] text-[#3D3D3D] font-normal text-center line-clamp-2 min-h-[30px]">
                {tc(cat.label, t.isTc)}
              </span>
            </button>
          ))}
        </div>
        <div className="w-[48px] h-[4px] rounded-full bg-[#E5E5E5] overflow-hidden relative">
          <div
            className="w-[20px] h-full rounded-full transition-colors"
            style={{
              backgroundColor: t.primary,
              transform: `translateX(${catScrollRatio * 28}px)`,
            }}
          />
        </div>
      </section>

      {/* Main Content Floors */}
      <div className="pt-4 space-y-5">
        {/* 3. Pick up where you left off (<BrandIcon name="arrow-right" />) */}
        <section className="space-y-2.5">
          <div className="px-4">
            <ModuleTitle title="Pick up where you left off" />
          </div>

          <div className="flex gap-[8px] overflow-x-auto no-scrollbar px-4">
            {[
              {
                title: 'Recently Viewed',
                items: [
                  { id: 'us-beef-blade', img: MP_ASSETS.brand360Prod },
                  { id: 'wagyu-ribeye-200g', img: MP_ASSETS.preorderWagyu2 },
                  { id: 'zespri-kiwi', img: ASSETS.kiwi },
                ],
              },
              {
                title: 'Buy it again',
                items: [
                  { id: 'whispering-angel-rose', img: MP_ASSETS.qualityRose },
                  { id: 'jumbo-blueberry', img: ASSETS.blueberry },
                  { id: 'fuji-apple', img: ASSETS.fujiApple },
                ],
              },
              {
                title: 'My lists',
                items: [
                  { id: 'atlantic-salmon', img: MP_ASSETS.qualitySalmon },
                  { id: 'flash-orange', img: MP_ASSETS.qualityOrange },
                  { id: 'ruinart-rose-champagne', img: MP_ASSETS.preorderChampagne1 },
                ],
              },
              {
                title: 'Not yet rated',
                items: [
                  { id: 'bin-180-wine', img: MP_ASSETS.preorderChampagne2 },
                  { id: 'emina-cheese', img: MP_ASSETS.brandOliversProd },
                  { id: 'us-beef-blade', img: MP_ASSETS.preorderWagyu1 },
                ],
              },
            ].map((group) => (
              <div
                key={group.title}
                className="w-[276px] shrink-0 bg-white p-2.5 shadow-[0_1px_4px_rgba(0,0,0,0.04)]"
              >
                <div className="flex items-center justify-between mb-2">
                  <span
                    className="text-[14px] leading-[20px] font-medium transition-colors"
                    style={subTitleStyle}
                  >
                    {tc(group.title, t.isTc)}
                  </span>
                  <BrandIcon name="arrow-right" size={14} color="#666666" />
                </div>
                <div className="grid grid-cols-3 gap-[4px]">
                  {group.items.map((item, idx) => (
                    <button
                      key={`${group.title}-${idx}`}
                      type="button"
                      onClick={() => navigate('pdp', item.id)}
                      className="aspect-square bg-white overflow-hidden"
                    >
                      <img src={item.img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Recommended for you — Horizontal Curated Shelf (Figma I11309:218510;11366:172414) */}
        <section className="space-y-2.5">
          <div className="px-4">
            <ModuleTitle
              title="Recommended for you"
              onSeeAll={() => navigate('categories')}
            />
          </div>

          <ModuleShelf className="px-4 pb-0.5">
            {recommendedForYou.map((p) => (
              <ProductCard
                key={`rec-${p.id}`}
                product={p}
                variant="compact"
                className="w-[144px] shrink-0"
              />
            ))}
          </ModuleShelf>
        </section>

        {/* 4. Quality Picks — <FilterPill /> capsules + <ProductBadge /> */}
        <section className="relative w-full h-[550px] overflow-hidden">
          <img
            src={MP_ASSETS.qualityBg}
            alt=""
            className="pointer-events-none absolute left-[-35px] top-[-81px] w-[428px] h-[580px] max-w-none object-cover"
          />
          <div
            className="pointer-events-none absolute inset-x-0 top-[356px] h-[198px]"
            style={{
              background:
                'linear-gradient(180deg, rgba(251, 224, 198, 0) 0%, #F7F5F0 63.56%, #F7F5F0 100%)',
            }}
          />

          <div className="relative z-10 h-[120px] px-4 pt-[26px] flex flex-col justify-start">
            <div>
              <p className="text-[10px] tracking-[0.06em] uppercase text-[#724300] font-normal mb-0.5">
                {isTc ? '為你嚴選' : 'CURATED FOR YOU'}
              </p>
              <h2
                className="text-[22px] leading-[23px] font-bold font-heading tracking-[-0.01em]"
                style={{
                  background: 'linear-gradient(180deg, #BA761A 0%, #372507 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                {isTc ? (
                  <>
                    嚴選
                    <br />
                    好物
                  </>
                ) : (
                  <>
                    Quality
                    <br />
                    Picks
                  </>
                )}
              </h2>
            </div>
          </div>

          {/* Wave 8 <FilterPill /> Capsules */}
          <div className="relative z-10 h-[48px] flex items-center gap-[8px] overflow-x-auto no-scrollbar px-4">
            {QUALITY_CATS.map((cat) => {
              const active = qualityCat === cat;
              return (
                <FilterPill
                  key={cat}
                  size="sm"
                  label={cat}
                  selected={active}
                  onClick={() => setQualityCat(cat)}
                  style={!active ? { backgroundColor: '#FFFFFF' } : undefined}
                />
              );
            })}
          </div>

          {/* Horizontal Swipeable Ranked Groups: 1-3, 4-6, 7-9 */}
          <div className="relative z-10 flex gap-[8px] overflow-x-auto snap-x snap-mandatory scroll-px-4 no-scrollbar px-4">
            {qualityGroups.map((group, groupIdx) => (
              <div
                key={`qgroup-${groupIdx}`}
                className="w-[334px] shrink-0 snap-start bg-white divide-y divide-[#F2F0EB] shadow-[0_1px_4px_rgba(0,0,0,0.04)]"
              >
                {group.map((p) => (
                  <div
                    key={`${groupIdx}-${p.rank}-${p.id}`}
                    onClick={() => navigate('pdp', p.id)}
                    className="h-[124px] flex items-center gap-2.5 px-3 py-2.5 cursor-pointer active:bg-[#FAF9F6]"
                  >
                    <div className="relative w-[24px] h-[24px] shrink-0 flex items-center justify-center">
                      {p.rankImg ? (
                        <>
                          <img src={p.rankImg} alt="" className="absolute inset-0 w-full h-full" />
                          <span className="relative z-10 text-[12px] font-bold text-white leading-none">
                            {p.rank}
                          </span>
                        </>
                      ) : (
                        <span className="w-[22px] h-[22px] rounded-full bg-[#EFECE6] text-[#555555] text-[11px] font-bold inline-flex items-center justify-center">
                          {p.rank}
                        </span>
                      )}
                    </div>

                    <div className="relative w-[82px] h-[82px] bg-white overflow-hidden shrink-0">
                      <img src={p.img} alt={p.name} className="w-full h-full object-cover" />
                      {'badge' in p && p.badge && (
                        <div className="absolute top-0 right-0 z-10">
                          <ProductBadge type={p.badge} />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0 h-full flex flex-col justify-between py-0.5">
                      <div>
                        <p className="text-[13px] leading-[18px] font-product-name text-[#1A1A1A] line-clamp-2">
                          {tc(p.name, t.isTc)}
                        </p>
                        <div className="h-[20px] flex items-center mt-0.5">
                          {'promo' in p && p.promo && <PromoTag label={p.promo} />}
                        </div>
                      </div>
                      <div className="flex items-end justify-between gap-2">
                        <div className="min-w-0 flex flex-col items-start">
                          {'saved' in p && Boolean(p.saved) ? (
                            <>
                              <PriceBlock price={p.price} size="sm" />
                              <p className="text-[11px] leading-[13px] text-[#3D3D3D] font-normal mt-[2px]">
                                {tc(p.saved!, t.isTc)}
                              </p>
                            </>
                          ) : (
                            <>
                              {p.originalPrice && p.originalPrice > p.price && (
                                <span className="text-[11px] leading-[13px] text-[#858585] line-through tabular-nums mb-[1px]">
                                  &#36;{p.originalPrice.toFixed(2)}
                                </span>
                              )}
                              <PriceBlock price={p.price} size="sm" className="leading-none" />
                            </>
                          )}
                        </div>

                        <div className="relative w-[32px] h-[32px] shrink-0">
                          <ProductAddControl
                            productId={p.id}
                            className="absolute right-0 bottom-0 z-20"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </section>

        {/* 5. Horizontal Swipeable Fresh pre-order Carousel (Slide 1: Wagyu | Slide 2: Champagne) */}
        <section className="space-y-2">
          <div
            ref={preorderTrackRef}
            onScroll={handlePreorderScroll}
            className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar"
          >
            {/* Slide 1: Fresh pre-order A5 Wagyu */}
            <div className="w-full shrink-0 snap-center relative overflow-hidden bg-[#1D1815]">
              <img
                src={MP_ASSETS.preorderWagyuBg}
                alt="Fresh pre-order Wagyu"
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(0,0,0,0.52) 0%, rgba(0,0,0,0.16) 40%, rgba(0,0,0,0.68) 72%, rgba(0,0,0,0.88) 100%)',
                }}
              />

              <div className="relative z-10 p-4 flex flex-col gap-4">
                <div
                  onClick={() => navigate('pre-order')}
                  className="h-[168px] flex flex-col justify-between cursor-pointer"
                >
                  <div>
                    <span
                      className="inline-block px-2.5 py-1 text-[14px] leading-[18px] font-semibold text-white transition-colors"
                      style={{ backgroundColor: t.sage, fontFamily: t.adHeroFont }}
                    >
                      Fresh pre-order
                    </span>
                  </div>
                  <div>
                    <h2
                      className="text-[24px] leading-[28px] font-normal text-white"
                      style={{ fontFamily: t.adHeroFont, color: '#FFFFFF' }}
                    >
                      Bring Home,
                      <br />
                      <span style={{ color: t.gold }}>Something Special.</span>
                    </h2>
                    <p className="text-[12px] text-white/85 mt-1.5">
                      {tc('Premium Wagyu for Everyday Moments.', t.isTc)}
                    </p>
                    <span className="inline-flex items-center justify-center w-8 h-6 mt-2 bg-white text-[#1A1A1A]">
                      <BrandIcon name="arrow-right" size={14} color="#1A1A1A" />
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  {preorderWagyuPicks.map((p) => (
                    <div
                      key={p.name}
                      onClick={() => navigate('pdp', p.id)}
                      className="bg-white h-[112px] p-2.5 flex items-center gap-2.5 text-[#1A1A1A] cursor-pointer"
                    >
                      <div className="relative w-[92px] h-[92px] bg-white overflow-hidden shrink-0">
                        <img src={p.img} alt={p.name} className="w-full h-full object-cover" />
                        {p.signature && (
                          <div className="absolute top-0 right-0 z-10">
                            <ProductBadge type="Signature" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0 h-full flex flex-col justify-between py-0.5">
                        <div>
                          <p className="text-[12px] leading-[16px] font-product-name text-[#1A1A1A] line-clamp-2">
                            {tc(p.name, t.isTc)}
                          </p>
                          <div className="h-[20px] flex items-center mt-0.5" />
                        </div>
                        <div className="flex items-end justify-between gap-2">
                          <PriceBlock price={p.price} originalPrice={p.originalPrice} size="sm" />
                          <div className="w-[84px] shrink-0">
                            <ProductAddControl productId={p.id} fullWidth />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Slide 2: Good Company Great Moments — Champagne */}
            <div className="w-full shrink-0 snap-center relative overflow-hidden bg-[#1A1512]">
              <img
                src={MP_ASSETS.preorderChampagneBg}
                alt="Good Company Great Moments"
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(0,0,0,0.48) 0%, rgba(0,0,0,0.22) 45%, rgba(0,0,0,0.75) 75%, rgba(0,0,0,0.9) 100%)',
                }}
              />

              <div className="relative z-10 p-4 flex flex-col gap-4">
                <div
                  onClick={() => navigate('pre-order')}
                  className="h-[168px] flex flex-col justify-end space-y-2.5 cursor-pointer"
                >
                  <h2
                    className="text-[22px] leading-[24px] font-normal text-[#DED6C9]"
                    style={{ fontFamily: t.adHeroFont, color: '#DED6C9' }}
                  >
                    Good Company
                    <br />
                    Great Moments
                  </h2>
                  <div className="w-[30px] h-[1px] bg-[#DED6C9]" />
                  <p className="text-[11px] leading-[14px] tracking-[0.08em] text-[#DED6C9] uppercase">
                    RAISE A BRIGHTER TOMORROW
                  </p>
                  <div>
                    <span className="inline-flex items-center justify-center px-3 py-1.5 bg-[#DED6C9] text-black text-[12px] font-medium">
                      {tc('VIEW ALL', isTc)}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  {preorderChampagnePicks.map((p) => (
                    <div
                      key={p.name}
                      onClick={() => navigate('pdp', p.id)}
                      className="bg-white h-[112px] p-2.5 flex items-center gap-2.5 text-[#1A1A1A] cursor-pointer"
                    >
                      <div className="w-[92px] h-[92px] bg-white overflow-hidden shrink-0">
                        <img src={p.img} alt={p.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0 h-full flex flex-col justify-between py-0.5">
                        <div>
                          <p className="text-[12px] leading-[16px] font-product-name text-[#1A1A1A] line-clamp-2">
                            {tc(p.name, t.isTc)}
                          </p>
                          <div className="h-[20px] flex items-center mt-0.5">
                            {p.promo && <PromoTag label={p.promo} />}
                          </div>
                        </div>
                        <div className="flex items-end justify-between gap-2">
                          <PriceBlock price={p.price} originalPrice={p.originalPrice} size="sm" />
                          <div className="w-[84px] shrink-0">
                            <ProductAddControl productId={p.id} fullWidth />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-center gap-1.5">
            {[0, 1].map((idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Pre-order slide ${idx + 1}`}
                onClick={() => {
                  const el = preorderTrackRef.current;
                  if (el) el.scrollTo({ left: idx * el.clientWidth, behavior: 'smooth' });
                }}
                className="h-[4px] rounded-full transition-all"
                style={{
                  width: preorderSlide === idx ? '20px' : '12px',
                  backgroundColor: preorderSlide === idx ? t.primary : '#D4D0C8',
                }}
              />
            ))}
          </div>
        </section>

        {/* 6. Our Brands — "See all >" & 3hreesixty navigates directly to 3hreesixty Immersion (`pre-order`) */}
        <section className="px-4 space-y-3">
          <ModuleTitle
            title="Our Brands"
            onSeeAll={() => navigate('pre-order')}
          />

          <div className="space-y-2.5">
            {[
              {
                id: '3hreesixty',
                name: '3hreesixty',
                tagline: tc('Healthy Food & Lifestyle', isTc),
                bgImg: MP_ASSETS.brand360Bg,
                logoSvg: MP_ASSETS.brand360Logo,
                deck: [
                  { img: MP_ASSETS.brand360Prod, price: 688.0, productId: 'us-beef-blade' },
                  { img: MP_ASSETS.qualitySalmon, price: 168.0, productId: 'atlantic-salmon' },
                  { img: MP_ASSETS.qualityOrange, price: 78.0, productId: 'flash-orange' },
                ],
              },
              {
                id: 'olivers',
                name: "OLIVER'S",
                tagline: tc("This week's new arrivals", isTc),
                bgImg: MP_ASSETS.brandOliversBg,
                logoSvg: MP_ASSETS.brandOliversLogo,
                deck: [
                  { img: MP_ASSETS.brandOliversProd, price: 1288.0, productId: 'belena-shiraz' },
                  { img: MP_ASSETS.preorderChampagne1, price: 730.0, productId: 'ruinart-rose-champagne' },
                  { img: MP_ASSETS.qualityRose, price: 178.0, productId: 'whispering-angel-rose' },
                ],
              },
            ].map((b, bIdx) => {
              const activeIdx = (brandDeckTick + bIdx) % b.deck.length;
              const frontCard = b.deck[activeIdx];
              const midCard = b.deck[(activeIdx + 1) % b.deck.length];
              const backCard = b.deck[(activeIdx + 2) % b.deck.length];
              const is360 = b.id === '3hreesixty';

              return (
                <div
                  key={b.name}
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    is360 ? navigate('pre-order') : navigate('pdp', frontCard.productId)
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      if (is360) navigate('pre-order');
                      else navigate('pdp', frontCard.productId);
                    }
                  }}
                  className="relative h-[152px] overflow-hidden p-3.5 flex items-center justify-between gap-3 text-white cursor-pointer active:opacity-95"
                >
                  <img
                    src={b.bgImg}
                    alt={b.name}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/45" />

                  <div className="relative z-10 flex-1 min-w-0">
                    <img
                      src={b.logoSvg}
                      alt={b.name}
                      className="h-[22px] w-auto object-contain brightness-0 invert"
                    />
                    <p className="text-[12px] text-white/90 mt-1.5">{b.tagline}</p>
                    <span className="inline-flex items-center justify-center w-7 h-5 mt-3 border border-white/70">
                      <BrandIcon name="arrow-right" size={12} color="#FFFFFF" />
                    </span>
                  </div>

                  {/* 3-card stacked product carousel deck */}
                  <div
                    className="relative z-10 w-[124px] h-[132px] shrink-0"
                    onClick={(e) => {
                      if (!is360) {
                        e.stopPropagation();
                        setBrandDeckTick((prev) => prev + 1);
                      }
                    }}
                  >
                    <div className="absolute right-0 top-2 bottom-2 w-[108px] bg-white/80 shadow-xs overflow-hidden transition-all duration-700 ease-out">
                      <img
                        src={backCard.img}
                        alt=""
                        className="w-full h-[88px] object-cover opacity-55 transition-opacity duration-700"
                      />
                    </div>
                    <div className="absolute right-[7px] top-1 bottom-1 w-[108px] bg-white/95 shadow-sm overflow-hidden transition-all duration-700 ease-out">
                      <img
                        src={midCard.img}
                        alt=""
                        className="w-full h-[94px] object-cover opacity-80 transition-opacity duration-700"
                      />
                    </div>
                    <div
                      key={`${b.name}-${activeIdx}`}
                      className="mp-deck-enter relative w-[110px] h-full bg-white flex flex-col items-center justify-between shadow-md overflow-hidden pb-1.5"
                    >
                      <img
                        src={frontCard.img}
                        alt={b.name}
                        className="w-full h-[102px] object-cover"
                      />
                      <PriceBlock price={frontCard.price} size="sm" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 7. Today's deal — "See all >" & gap-[4px] <ModuleShelf /> */}
        <section className="space-y-3">
          <div className="px-4">
            <ModuleTitle
              title="Today's deal"
              onSeeAll={() => navigate('smart-tips')}
            />
          </div>

          <ModuleShelf className="px-4 pb-0.5">
            {todaysDeals.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                variant="compact"
                className="w-[144px] shrink-0"
              />
            ))}
          </ModuleShelf>
        </section>

        {/* 8. Featured Brands — "See all >" & gap-[4px] 2-product shelf */}
        <section className="space-y-2.5">
          <div className="px-4">
            <ModuleTitle
              title="Featured Brands"
              onSeeAll={() => navigate('categories')}
            />
          </div>

          <div className="flex gap-[8px] overflow-x-auto no-scrollbar px-4 pb-[5px]">
            {featuredBrands.map((brand, idx) => {
              const active = idx === activeBrandIdx;
              return (
                <button
                  key={brand.id}
                  type="button"
                  onClick={() => setActiveBrandIdx(idx)}
                  className="relative w-[88px] h-[40px] shrink-0 bg-white flex items-center justify-center px-2 transition-colors"
                  style={{
                    border: active ? `1.5px solid ${t.primary}` : '1px solid #E0E0E0',
                  }}
                >
                  {brand.id === 'benecol' ? (
                    <svg viewBox="0 0 84 22" className="h-[18px] w-auto" aria-label="Benecol">
                      <text
                        x="2"
                        y="17"
                        fill="#007C7B"
                        fontFamily="Noto Sans, sans-serif"
                        fontWeight="800"
                        fontSize="16"
                        letterSpacing="-0.4"
                      >
                        Benec
                      </text>
                      <circle cx="62" cy="12" r="4.5" fill="#D91E48" />
                      <text
                        x="69"
                        y="17"
                        fill="#007C7B"
                        fontFamily="Noto Sans, sans-serif"
                        fontWeight="800"
                        fontSize="16"
                      >
                        l
                      </text>
                    </svg>
                  ) : (
                    <img
                      src={brand.logo}
                      alt={brand.name}
                      className="max-h-[26px] max-w-[68px] object-contain"
                    />
                  )}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-[4px] left-1/2 -translate-x-1/2 w-[7px] h-[7px] rotate-45 border-r-[1.5px] border-b-[1.5px] bg-white z-10"
                      style={{ borderColor: t.primary }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div
            className="relative overflow-hidden py-[10px] pr-[10px] pl-[114px] transition-colors"
            style={{ backgroundColor: activeBrand.bg }}
          >
            <div className="absolute left-0 top-0 bottom-0 w-[160px] pointer-events-none overflow-hidden">
              <img
                src={activeBrand.heroImg}
                alt={activeBrand.name}
                className="w-full h-full object-cover object-center"
              />
              <div
                className="absolute inset-y-0 right-0 w-[56px]"
                style={{
                  background: `linear-gradient(90deg, transparent 0%, ${activeBrand.bg} 100%)`,
                }}
              />
              <div className="absolute top-0 left-0 rounded-br-[16px] bg-white px-2.5 py-1.5 shadow-xs">
                {activeBrand.id === 'benecol' ? (
                  <span className="text-[12px] font-extrabold text-[#007C7B]">Benecol</span>
                ) : (
                  <img
                    src={activeBrand.logo}
                    alt={activeBrand.name}
                    className="h-[20px] w-auto object-contain"
                  />
                )}
              </div>
            </div>

            <div className="relative z-10 grid grid-cols-2 gap-[4px] bg-white p-[6px]">
              {activeBrand.products.slice(0, 2).map((p, idx) => (
                <ProductCard
                  key={`${activeBrand.id}-${idx}`}
                  product={p}
                  variant="compact"
                  className="w-full min-w-0"
                />
              ))}
            </div>
          </div>
        </section>

        {/* 9. Feed Tabs ("Seasonal picks", "Dinner Specials", "Healthy Choices") & Waterfall */}
        <section className="pt-1">
          <div className="flex items-center gap-5 overflow-x-auto no-scrollbar px-[16px] pb-2.5 border-b border-black/5 mb-2.5">
            {(
              [
                { id: 'seasonal', label: 'Seasonal picks', tcLabel: '時令精選' },
                { id: 'dinner', label: 'Dinner Specials', tcLabel: '晚餐推介' },
                { id: 'healthy', label: 'Healthy Choices', tcLabel: '健康之選' },
              ] as const
            ).map((tab) => {
              const active = feedTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFeedTab(tab.id)}
                  className="text-[14px] leading-[20px] pb-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0"
                  style={
                    active
                      ? {
                          fontFamily: subTitleStyle.fontFamily,
                          borderColor: t.feedTabActive,
                          color: t.feedTabActive,
                          fontWeight: 700,
                        }
                      : {
                          fontFamily: subTitleStyle.fontFamily,
                          borderColor: 'transparent',
                          color: '#555555',
                          fontWeight: 500,
                        }
                  }
                >
                  {t.isTc ? tab.tcLabel : tab.label}
                </button>
              );
            })}
          </div>

          {(() => {
            const leftItems = Array.from({ length: feedPages }, (_, pageIdx) =>
              leftBaseFeed.map((p, itemIdx) => ({
                product: p,
                renderKey: `${feedTab}-l-p${pageIdx}-i${itemIdx}-${p.id}`,
              }))
            ).flat();
            const rightItems = Array.from({ length: feedPages }, (_, pageIdx) =>
              rightBaseFeed.map((p, itemIdx) => ({
                product: p,
                renderKey: `${feedTab}-r-p${pageIdx}-i${itemIdx}-${p.id}`,
              }))
            ).flat();

            return (
              <>
                <div className="flex gap-[8px] items-start px-[8px]">
                  <div className="flex-1 min-w-0 flex flex-col gap-[8px]">
                    {/* 4-Slide Auto-Carousel Vertical Poster (0px sharp, 1/4 ~ 4/4 pill) */}
                    <div
                      onTouchStart={() => setPosterPaused(true)}
                      onTouchEnd={() => setPosterPaused(false)}
                      onMouseEnter={() => setPosterPaused(true)}
                      onMouseLeave={() => setPosterPaused(false)}
                      className="relative w-full overflow-hidden bg-[#1D2421]"
                    >
                      <div
                        ref={posterTrackRef}
                        onScroll={handlePosterScroll}
                        className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar"
                      >
                        {WATERFALL_POSTERS.map((poster) => (
                          <button
                            key={poster.id}
                            type="button"
                            onClick={() => {
                              if ('route' in poster && poster.route) {
                                navigate(poster.route);
                              } else if ('pdpId' in poster && poster.pdpId) {
                                navigate('pdp', poster.pdpId);
                              } else {
                                navigate('smart-tips');
                              }
                            }}
                            className="w-full shrink-0 snap-center block active:opacity-95"
                          >
                            <img
                              src={poster.img}
                              alt={poster.alt}
                              className="w-full aspect-[184/256] object-cover block"
                            />
                          </button>
                        ))}
                      </div>
                      <span className="pointer-events-none absolute bottom-[8px] right-[8px] h-[22px] min-w-[38px] px-[8px] rounded-full bg-[#241B14]/85 text-white text-[11px] leading-[14px] font-medium inline-flex items-center justify-center tabular-nums">
                        {posterSlide + 1}/{WATERFALL_POSTERS.length}
                      </span>
                    </div>

                    {leftItems.map(({ product, renderKey }) => (
                      <ProductCard
                        key={renderKey}
                        product={product}
                        variant="waterfall"
                      />
                    ))}
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col gap-[8px]">
                    {rightItems.slice(0, 3).map(({ product, renderKey }) => (
                      <ProductCard
                        key={renderKey}
                        product={product}
                        variant="waterfall"
                      />
                    ))}

                    <div
                      className="p-[10px] shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-col gap-[10px] bg-white"
                      style={{ borderTop: `2px solid ${t.gold}` }}
                    >
                      <div className="text-[15px] leading-[20px] font-semibold" style={headingStyle}>
                        {tc('Top Fruits', isTc)}
                      </div>
                      <div className="space-y-[10px]">
                        {topFruits.map(({ rank, product, displayPrice }) => (
                          <div
                            key={product.id}
                            onClick={() => navigate('pdp', product.id)}
                            className="flex items-center gap-[8px] cursor-pointer"
                          >
                            <div className="relative w-[44px] h-[44px] shrink-0 overflow-hidden bg-white">
                              <img
                                src={product.image}
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                              <span
                                className="absolute top-0 left-0 w-[15px] h-[15px] text-white text-[10px] font-bold flex items-center justify-center"
                                style={{ backgroundColor: '#D4A853' }}
                              >
                                {rank}
                              </span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-[12px] leading-[16px] font-product-name text-[#1A1A1A] line-clamp-2">
                                {tc(product.name, isTc)}
                              </p>
                              <div className="flex items-end justify-between mt-[4px]">
                                <PriceBlock price={displayPrice} size="xs" />
                                <div className="relative w-[32px] h-[32px] shrink-0">
                                  <ProductAddControl
                                    productId={product.id}
                                    size="sm"
                                    className="absolute right-0 top-1/2 -translate-y-1/2 z-20"
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {rightItems.slice(3).map(({ product, renderKey }) => (
                      <ProductCard key={renderKey} product={product} variant="waterfall" />
                    ))}
                  </div>
                </div>

                <div
                  ref={feedSentinelRef}
                  className="py-5 text-center text-[11px] text-[#858585]"
                >
                  {feedPages < 20
                    ? tc('Loading more curated picks…', t.isTc)
                    : tc('You have reached the end', t.isTc)}
                </div>
              </>
            );
          })()}
        </section>
      </div>

      {/* Fixed Bottom Shell */}
      <div className="app-fixed-bar bottom-0 z-30 shadow-[0_-2px_8px_rgba(0,0,0,0.08)]">
        <ThresholdProgressBar variant="compact" onClick={() => navigate('smart-tips')} />
        <AppTabBar />
      </div>
    </div>
  );
};
