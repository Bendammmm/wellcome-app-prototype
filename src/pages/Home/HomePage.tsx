import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ASSETS,
  BANNERS,
  DELIVERY_ADDRESSES,
  HOME_COUPONS,
  ICONS,
  PICKUP_STORES,
  PRODUCTS,
  getProductById,
} from '../../data/catalog';
import { useAppStore } from '../../store/useAppStore';
import { AppTabBar } from '../../components/shared/AppTabBar';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { CountdownTimer } from '../../components/shared/CountdownTimer';
import { DeliveryTickerButton } from '../../components/shared/DeliveryTickerButton';
import { FilterPill } from '../../components/shared/FilterPill';
import { FlashDealsMarquee } from '../../components/shared/FlashDealsMarquee';
import { Module, ModuleShelf, ModuleTitle } from '../../components/shared/Module';
import { PickupProductsDrawer } from '../../components/shared/PickupProductsDrawer';
import { ProductAddControl } from '../../components/shared/ProductAddControl';
import { ProductCard } from '../../components/shared/ProductCard';
import { ThresholdProgressBar } from '../../components/shared/ThresholdProgressBar';
import type { PromoGroupId } from '../../types';
import { useI18n } from '../../i18n/mpTc';

const HOME_CATEGORIES = [
  { id: 'rice', en: 'Rice', tc: '米油雜貨', img: '/assets/figma/home-v2/cat-rice.png' },
  {
    id: 'still-drinks',
    en: 'Still Drinks',
    tc: '飲品茶水',
    img: '/assets/figma/home-v2/cat-still-drinks.png',
  },
  {
    id: 'frozen-food',
    en: 'Frozen Food',
    tc: '急凍食品',
    img: '/assets/figma/home-v2/cat-frozen-food.png',
  },
  { id: 'noodles', en: 'Noodles', tc: '粉麵快食', img: '/assets/figma/home-v2/cat-noodles.png' },
  { id: 'snacks', en: 'Snacks', tc: '零食餅乾', img: '/assets/figma/home-v2/cat-snacks.png' },
] as const;

const RECOMMENDED_IDS = [
  'ferrarini-ham',
  'emina-cheese',
  'atlantic-salmon',
  'amaou-strawberries',
  'shine-muscat-grapes',
  'jumbo-blueberry',
  'wagyu-ribeye-200g',
  'meadows-full-cream-milk',
  'golden-elephant-rice-8kg',
  'taoti-soya-milk-6pk',
] as const;

const FLASH_DEAL_IDS = [
  'pakfook-soya-milk',
  'wanchai-ferry-dumplings',
  'snyders-pretzel',
  'fuji-apple',
  'zespri-kiwi',
  'nissin-bowl',
  'us-beef-blade',
  'meiji-premium-milk',
  'hokkaido-36-milk',
  'aus-hass-avocado',
] as const;

const TOP_SALES_CATS = [
  'All',
  'Fruit & Vegetable',
  'Meat & Seafood',
  'Beer',
  'Champagne',
] as const;

type TopSalesCat = (typeof TOP_SALES_CATS)[number];

const FEED_TABS = [
  { id: 'seasonal', en: 'Seasonal picks', tc: '時令精選' },
  { id: 'deals', en: 'Deals for you', tc: '專享優惠' },
  { id: 'essentials', en: 'Home Essentials', tc: '家居必備' },
  { id: 'fresh', en: 'Fresh Picks', tc: '新鮮精選' },
] as const;

type FeedTabId = (typeof FEED_TABS)[number]['id'];

interface WaterfallPosterItem {
  id: string;
  eyebrowEn: string;
  eyebrowTc: string;
  titleEn: string;
  titleTc: string;
  badgeEn: string;
  badgeTc: string;
  ctaEn: string;
  ctaTc: string;
  bgStyle: string;
  titleColor: string;
  badgeBg: string;
  badgeColor: string;
  img: string;
  secondaryImg?: string;
  promoGroupId?: PromoGroupId;
  pdpId?: string;
}

const WATERFALL_POSTERS: WaterfallPosterItem[] = [
  {
    id: 'poster-winter-feast',
    eyebrowEn: 'WINTER SOLSTICE',
    eyebrowTc: '冬至團圓精選',
    titleEn: 'Festive\nGifting',
    titleTc: '冬至禮遇\n節慶精選',
    badgeEn: 'Up to 24% Off',
    badgeTc: '低至 76 折',
    ctaEn: 'Explore',
    ctaTc: '立即探索',
    bgStyle: 'linear-gradient(165deg, #F6E4CE 0%, #EBD0B3 52%, #DFBC99 100%)',
    titleColor: '#4A2511',
    badgeBg: '#9B1C24',
    badgeColor: '#FFFFFF',
    img: '/assets/figma/home-v2/prod-amaou-strawberries.png',
    secondaryImg: '/assets/figma/home-v2/prod-shine-muscat.png',
  },
  {
    id: 'poster-fruit',
    eyebrowEn: 'SEASONAL HARVEST',
    eyebrowTc: '時令鮮果節',
    titleEn: 'Fresh\nFruitFest',
    titleTc: '鮮果巡禮\n時令直送',
    badgeEn: '2 For 20% Off',
    badgeTc: '任選 2 件 8 折',
    ctaEn: 'Shop Now',
    ctaTc: '立即選購',
    bgStyle: 'linear-gradient(165deg, #F7F5EA 0%, #E7F2E6 55%, #D5E8D5 100%)',
    titleColor: '#1E4620',
    badgeBg: '#E40032',
    badgeColor: '#FFFFFF',
    img: ASSETS.fujiApple,
    secondaryImg: ASSETS.kiwi,
    promoGroupId: '2-for-20-off',
  },
  {
    id: 'poster-wine',
    eyebrowEn: 'SOMMELIER PICKS',
    eyebrowTc: '醇酒佳釀精選',
    titleEn: 'Cellar\nSpecials',
    titleTc: '酒窖精選\n紅白佳釀',
    badgeEn: 'Top Wine Picks',
    badgeTc: '精選美酒優惠',
    ctaEn: 'Discover',
    ctaTc: '探索佳釀',
    bgStyle: 'linear-gradient(165deg, #F8F3EE 0%, #EDE2DC 55%, #E2D1C9 100%)',
    titleColor: '#4A1822',
    badgeBg: '#5C1A29',
    badgeColor: '#F6E6D4',
    img: ASSETS.wineBottleClean,
    secondaryImg: ASSETS.eminaCheese,
    pdpId: 'belena-shiraz',
  },
  {
    id: 'poster-member',
    eyebrowEn: 'YUU EXCLUSIVE',
    eyebrowTc: 'yuu 會員專享',
    titleEn: 'Member\nSpecials',
    titleTc: '會員狂賞\n限時立減',
    badgeEn: 'Save Up to 30%',
    badgeTc: '高達 7 折優惠',
    ctaEn: 'View Deals',
    ctaTc: '查看優惠',
    bgStyle: 'linear-gradient(165deg, #FFF5F6 0%, #FFE4E8 55%, #FAD0D7 100%)',
    titleColor: '#8A0F24',
    badgeBg: '#E40032',
    badgeColor: '#FFFFFF',
    img: ASSETS.wagyuRibeye,
    secondaryImg: ASSETS.atlanticSalmon,
  },
];

function toHomeSlot(id: string, badge?: string) {
  const product = getProductById(id);
  const [priceInt, priceDec] = product.price.toFixed(2).split('.');
  return {
    id: product.id,
    img: product.image,
    price: product.price,
    priceInt,
    priceDec: `.${priceDec}`,
    badge,
  };
}

const PREORDER_SLOT_1 = [
  toHomeSlot('hairy-crab-pack'),
  toHomeSlot('zespri-kiwi', '20% Off'),
  toHomeSlot('fuji-apple', '10% Off'),
];

const PREORDER_SLOT_2 = [
  toHomeSlot('tasmania-cherry-2kg'),
  toHomeSlot('us-beef-blade'),
  toHomeSlot('emina-cheese'),
];

const NEW_SLOT = [
  toHomeSlot('ferrarini-ham'),
  toHomeSlot('flash-tea'),
  toHomeSlot('bin-180-wine'),
];

const SIGNATURE_SLOT = [
  toHomeSlot('pakfook-soya-milk'),
  toHomeSlot('flash-orange'),
  toHomeSlot('jumbo-blueberry'),
];

function toOfferItems(ids: string[]) {
  return ids.map((id) => ({ id, img: getProductById(id).image }));
}

interface OfferDeckConfig {
  id: string;
  bgColor: string;
  badgeSrc: string;
  badgeAlt: string;
  delayMs: number;
  promoGroupId?: PromoGroupId;
  items: { id: string; img: string }[];
}

const OFFER_DECKS: OfferDeckConfig[] = [
  {
    id: 'bogo',
    bgColor: '#A0A7F3',
    badgeSrc: ASSETS.bogoBadge,
    badgeAlt: 'Buy 1 Get 1 Free',
    delayMs: 0,
    items: [
      { id: 'zespri-kiwi', img: ASSETS.kiwi },
      { id: 'jumbo-blueberry', img: ASSETS.blueberry },
      { id: 'fuji-apple', img: ASSETS.fujiApple },
      { id: 'us-beef-blade', img: ASSETS.beef },
    ],
  },
  {
    id: 'free-gift',
    bgColor: '#F4E777',
    badgeSrc: ASSETS.freeGiftBadge,
    badgeAlt: 'Free Gift',
    delayMs: 140,
    items: [
      { id: 'nissin-bowl', img: ASSETS.nissinBowl },
      { id: 'flash-orange', img: ASSETS.orange },
      { id: 'flash-tea', img: ASSETS.greenPouch },
      { id: 'bin-180-wine', img: ASSETS.wineBin180 },
    ],
  },
  {
    id: '2nd-half',
    bgColor: '#F9C0CE',
    badgeSrc: '/assets/figma/banners/promo_2nd_half.svg',
    badgeAlt: '2nd Half Price',
    delayMs: 280,
    promoGroupId: '2-for-20-off',
    items: toOfferItems([
      'us-beef-blade',
      'ferrarini-ham',
      'emina-cheese',
      'atlantic-salmon',
    ]),
  },
  {
    id: '2-for-20',
    bgColor: '#9EE0C2',
    badgeSrc: '/assets/figma/banners/promo_2_for_20.svg',
    badgeAlt: '2 For 20% Off',
    delayMs: 420,
    promoGroupId: '2-for-20-off',
    items: toOfferItems([
      'bin-180-wine',
      'emina-cheese',
      'meadows-full-cream-milk',
      'meiji-premium-milk',
    ]),
  },
  {
    id: 'buy-2-30',
    bgColor: '#FAD29E',
    badgeSrc: '/assets/figma/banners/promo_buy2_30.svg',
    badgeAlt: 'Buy 2 For $30',
    delayMs: 560,
    promoGroupId: 'buy2-30',
    items: toOfferItems([
      'zespri-kiwi',
      'jumbo-blueberry',
      'hokkaido-36-milk',
      'meadows-skimmed-milk',
    ]),
  },
];

const WE_HERO_SLIDES = [
  {
    id: 'winter-solstice-1',
    src: ASSETS.winterSolsticeHeader,
    alt: 'Winter Solstice Sweet moments. Closer hearts.',
  },
  {
    id: 'winter-solstice-2',
    src: '/assets/figma/home-v2/winter-solstice-slide-2.png',
    alt: 'Winter Solstice Festive Feast & Tangyuan Specials',
  },
] as const;

export const HomePage: React.FC = () => {
  const navigate = useAppStore((s) => s.navigate);
  const openSmartTipsForPromo = useAppStore((s) => s.openSmartTipsForPromo);
  const openCollection = useAppStore((s) => s.openCollection);
  const openCouponLanding = useAppStore((s) => s.openCouponLanding);
  const openOrderListTab = useAppStore((s) => s.openOrderListTab);
  const fulfillmentMode = useAppStore((s) => s.fulfillmentMode);
  const selectedAddressId = useAppStore((s) => s.selectedAddressId);
  const selectedStoreId = useAppStore((s) => s.selectedStoreId);
  const openFulfillmentSheet = useAppStore((s) => s.openFulfillmentSheet);
  const coupons = useAppStore((s) => s.coupons);
  const claimCoupon = useAppStore((s) => s.claimCoupon);
  const userProfile = useAppStore((s) => s.userProfile);
  const orders = useAppStore((s) => s.orders);
  const showToast = useAppStore((s) => s.showToast);
  const { isTc, t: i18n } = useI18n();

  const [scrolled, setScrolled] = useState(false);
  const [heroSlide, setHeroSlide] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [pickupDrawerMode, setPickupDrawerMode] = useState<'buy-again' | 'recently-viewed' | null>(null);
  const [topSalesCat, setTopSalesCat] = useState<TopSalesCat>('All');
  const [feedTab, setFeedTab] = useState<FeedTabId>('seasonal');
  const [feedPages, setFeedPages] = useState(2);
  const [posterSlide, setPosterSlide] = useState(0);
  const [posterPaused, setPosterPaused] = useState(false);
  const [tick3s, setTick3s] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const heroTrackRef = useRef<HTMLDivElement>(null);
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
          setFeedPages((prev) => Math.min(prev + 1, 999));
        }
      },
      { rootMargin: '360px 0px' }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const scrollParent = rootRef.current?.closest('.overflow-y-auto') as HTMLElement | null;
    const readY = () => (scrollParent ? scrollParent.scrollTop : window.scrollY);
    const onScroll = () => setScrolled(readY() > 150);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    scrollParent?.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      scrollParent?.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Hero 2-slide auto-carousel (6s, matching MP Home)
  useEffect(() => {
    if (heroPaused) return;
    const timer = window.setInterval(() => {
      const next = (heroSlide + 1) % WE_HERO_SLIDES.length;
      setHeroSlide(next);
      const el = heroTrackRef.current;
      if (el && el.clientWidth > 0) {
        el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' });
      }
    }, 6000);
    return () => window.clearInterval(timer);
  }, [heroSlide, heroPaused]);

  const handleHeroScroll = () => {
    const el = heroTrackRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    setHeroSlide(Math.min(WE_HERO_SLIDES.length - 1, Math.max(0, idx)));
  };

  // 3-second rotation timer for Pre-Order/New/Signature & Offers carousels
  useEffect(() => {
    const id = setInterval(() => {
      setTick3s((t) => t + 1);
    }, 3000);
    return () => clearInterval(id);
  }, []);

  // 3.5-second autoplay for Top-Left Waterfall Campaign Poster (pauses while touching/interacting)
  useEffect(() => {
    if (posterPaused) return;
    const id = setInterval(() => {
      const el = posterTrackRef.current;
      if (!el || el.clientWidth === 0) return;
      const currentIdx = Math.round(el.scrollLeft / el.clientWidth);
      const nextIdx = (currentIdx + 1) % WATERFALL_POSTERS.length;
      el.scrollTo({ left: nextIdx * el.clientWidth, behavior: 'smooth' });
      setPosterSlide(nextIdx);
    }, 3500);
    return () => clearInterval(id);
  }, [posterPaused]);

  const handlePosterScroll = () => {
    const el = posterTrackRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    setPosterSlide(Math.min(WATERFALL_POSTERS.length - 1, Math.max(0, idx)));
  };

  const currentAddr =
    DELIVERY_ADDRESSES.find((a) => a.id === selectedAddressId) ?? DELIVERY_ADDRESSES[0];
  const currentStore =
    PICKUP_STORES.find((s) => s.id === selectedStoreId) ?? PICKUP_STORES[0];

  const isDelivery = fulfillmentMode === 'delivery';
  const navLocation = isDelivery
    ? `to ${currentAddr.shortNavLabel}`
    : `· ${currentStore.shortNavLabel}`;

  const flashProducts = useMemo(
    () =>
      FLASH_DEAL_IDS.map((id) => PRODUCTS.find((p) => p.id === id)).filter(
        (p): p is (typeof PRODUCTS)[number] => Boolean(p)
      ),
    []
  );

  const recommendedProducts = useMemo(
    () =>
      RECOMMENDED_IDS.map((id) => PRODUCTS.find((p) => p.id === id)).filter(
        (p): p is (typeof PRODUCTS)[number] => Boolean(p)
      ),
    []
  );

  // "Buy Again" horizontal 3-card floor (relationally sourced from user's orders + core usuals)
  const buyAgainProducts = useMemo(() => {
    const seen = new Set<string>();
    const list: (typeof PRODUCTS)[number][] = [];
    for (const order of orders) {
      for (const item of order.lineItems) {
        if (!seen.has(item.productId)) {
          const found = PRODUCTS.find((p) => p.id === item.productId);
          if (found) {
            seen.add(found.id);
            list.push(found);
          }
        }
      }
    }
    for (const fallbackId of [
      'zespri-kiwi',
      'meadows-full-cream-milk',
      'us-beef-blade',
      'belena-shiraz',
      'nissin-bowl',
    ]) {
      if (!seen.has(fallbackId)) {
        const found = PRODUCTS.find((p) => p.id === fallbackId);
        if (found) {
          seen.add(found.id);
          list.push(found);
        }
      }
    }
    return list.slice(0, 6);
  }, [orders]);

  // Top Sales filtered across 5 Figma FilterPill categories
  const topSalesProducts = useMemo(() => {
    if (topSalesCat === 'All') {
      return PRODUCTS.filter((p) => !p.isFlashDeal).slice(0, 6);
    }
    if (topSalesCat === 'Beer') {
      const beerIds = ['bin-180-wine', 'belena-shiraz', 'whispering-angel-rose', 'nissin-bowl'];
      return beerIds
        .map((id) => PRODUCTS.find((p) => p.id === id))
        .filter((p): p is (typeof PRODUCTS)[number] => Boolean(p));
    }
    if (topSalesCat === 'Champagne') {
      const champIds = [
        'ruinart-rose-champagne',
        'whispering-angel-rose',
        'bouchard-meursault-white',
        'belena-shiraz',
      ];
      return champIds
        .map((id) => PRODUCTS.find((p) => p.id === id))
        .filter((p): p is (typeof PRODUCTS)[number] => Boolean(p));
    }
    return PRODUCTS.filter((p) => !p.isFlashDeal && p.category === topSalesCat).slice(0, 6);
  }, [topSalesCat]);

  const feedProducts = useMemo(() => {
    const orderedIds = [
      'amaou-strawberries',
      'shine-muscat-grapes',
      'taoti-soya-milk-6pk',
      'golden-elephant-rice-8kg',
      'pakfook-soya-milk',
      'wanchai-ferry-dumplings',
      'snyders-pretzel',
      'hairy-crab-pack',
      'tasmania-cherry-2kg',
      'bin-180-wine',
      'belena-shiraz',
      'jumbo-blueberry',
      'nissin-bowl',
      'us-beef-blade',
      'zespri-kiwi',
      'fuji-apple',
      'meadows-full-cream-milk',
    ];
    const base = orderedIds
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter((p): p is (typeof PRODUCTS)[number] => Boolean(p));
    if (feedTab === 'deals') {
      return [
        ...base.filter((p) => Boolean(p.promoTags?.length || p.originalPrice)),
        ...base.filter((p) => !p.promoTags?.length && !p.originalPrice),
      ];
    }
    if (feedTab === 'essentials') {
      return [
        ...base.filter((p) => p.category === 'Noodles & Pantry' || p.category === 'Snacks & Dairy'),
        ...base.filter((p) => p.category !== 'Noodles & Pantry' && p.category !== 'Snacks & Dairy'),
      ];
    }
    if (feedTab === 'fresh') {
      return [
        ...base.filter((p) => p.category === 'Fruit & Vegetable' || p.category === 'Meat & Seafood'),
        ...base.filter((p) => p.category !== 'Fruit & Vegetable' && p.category !== 'Meat & Seafood'),
      ];
    }
    return base;
  }, [feedTab]);

  const pickupGroups = [
    {
      title: 'Buy it again',
      items: [
        { img: ASSETS.buyAgain1, id: 'belena-shiraz' },
        { img: ASSETS.buyAgain2, id: 'redeem-oil' },
        { img: ASSETS.buyAgain3, id: 'us-beef-blade' },
      ],
    },
    {
      title: 'Recently Viewed',
      items: [
        { img: ASSETS.recentlyViewed1, id: 'ferrarini-ham' },
        { img: ASSETS.wineBelenaAward, id: 'belena-shiraz' },
        { img: ASSETS.kiwi, id: 'zespri-kiwi' },
      ],
    },
    {
      title: 'My lists',
      items: [
        { img: ASSETS.blueberry, id: 'jumbo-blueberry' },
        { img: ASSETS.fujiApple, id: 'fuji-apple' },
        { img: ASSETS.beef, id: 'us-beef-blade' },
      ],
    },
    {
      title: 'Not yet rated',
      items: [
        { img: ASSETS.nissinBowl, id: 'nissin-bowl' },
        { img: ASSETS.eminaCheese, id: 'emina-cheese' },
        { img: ASSETS.ferrariniHam, id: 'ferrarini-ham' },
      ],
    },
  ];

  const topFruits = [
    { rank: 1, product: getProductById('fuji-apple') },
    { rank: 2, product: getProductById('jumbo-blueberry') },
    { rank: 3, product: getProductById('zespri-kiwi') },
  ];

  const prevTick = tick3s > 0 ? tick3s - 1 : 0;
  const pre1 = PREORDER_SLOT_1[tick3s % PREORDER_SLOT_1.length];
  const pre1Prev = PREORDER_SLOT_1[prevTick % PREORDER_SLOT_1.length];
  const pre2 = PREORDER_SLOT_2[tick3s % PREORDER_SLOT_2.length];
  const pre2Prev = PREORDER_SLOT_2[prevTick % PREORDER_SLOT_2.length];
  const newItem = NEW_SLOT[tick3s % NEW_SLOT.length];
  const newItemPrev = NEW_SLOT[prevTick % NEW_SLOT.length];
  const sigItem = SIGNATURE_SLOT[tick3s % SIGNATURE_SLOT.length];
  const sigItemPrev = SIGNATURE_SLOT[prevTick % SIGNATURE_SLOT.length];

  // Merge all default HOME_COUPONS (7 items) with persisted claimed state
  const displayCoupons = HOME_COUPONS.map((def) => {
    const saved = coupons.find((c) => c.id === def.id);
    return saved ? { ...def, claimed: saved.claimed } : def;
  });

  return (
    <div ref={rootRef} className="min-h-dvh bg-canvas pb-[136px]">
      {/* Scrolled Sticky Solid Red Bar */}
      {scrolled && (
        <header className="app-fixed-bar top-0 z-50 bg-[#E40032] px-3 pt-[max(12px,env(safe-area-inset-top))] pb-2.5 flex items-center gap-2 shadow-md">
          <button
            type="button"
            onClick={openFulfillmentSheet}
            aria-label="Switch delivery or pick-up"
            className="w-[28px] h-[28px] flex items-center justify-center shrink-0 active:opacity-80"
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
            className="flex-1 h-[36px] bg-white rounded-[8px] pl-3 pr-1 flex items-center gap-1.5 text-left"
          >
            <BrandIcon name="search" size={16} color="#858585" />
            <span className="text-[14px] leading-[20px] text-[#858585] truncate flex-1">
              {i18n('Coca-Cola')}
            </span>
            <BrandIcon name="qr-scan" size={24} color="#1A1A1A" className="mr-1" />
            <span className="h-[28px] px-3 rounded-[6px] bg-[#FFF0F2] text-[#E40032] text-[12px] leading-[16px] font-semibold inline-flex items-center">
              {i18n('Search')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => showToast(i18n('No new notifications'))}
            className="flex flex-col items-center text-white shrink-0"
          >
            <span className="relative inline-flex">
              <BrandIcon name="bell-notice" size={24} color="#FFFFFF" label={i18n('Notice')} />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-[2.5px] right-[2.5px] w-[7.5px] h-[7.5px] rounded-full bg-[#CC2B1E] ring-[1.5px] ring-white"
              />
            </span>
            <span className="text-[10px] leading-[12px] font-medium">{i18n('Notice')}</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('in-store')}
            className="flex flex-col items-center text-white shrink-0"
          >
            <BrandIcon name="store" size={24} color="#FFFFFF" label={i18n('Store')} />
            <span className="text-[10px] leading-[12px] font-medium">{i18n('Store')}</span>
          </button>
        </header>
      )}

      {/* Immersive Winter Solstice 2-Slide Hero Carousel (291px, Figma 2329:171344 & 11435:103877) */}
      <section
        className="relative w-full h-[291px] overflow-hidden rounded-b-[16px] bg-[#DEC4A7]"
        onTouchStart={() => setHeroPaused(true)}
        onTouchEnd={() => setHeroPaused(false)}
        onMouseEnter={() => setHeroPaused(true)}
        onMouseLeave={() => setHeroPaused(false)}
      >
        <div
          ref={heroTrackRef}
          onScroll={handleHeroScroll}
          className="absolute inset-0 flex overflow-x-auto snap-x snap-mandatory no-scrollbar"
        >
          {WE_HERO_SLIDES.map((slide) => (
            <div
              key={slide.id}
              onClick={() => navigate('smart-tips')}
              className="relative w-full h-full shrink-0 snap-center cursor-pointer"
            >
              <img
                src={slide.src}
                alt={slide.alt}
                className="w-full h-full object-cover object-bottom"
              />
            </div>
          ))}
        </div>

        <div className="relative z-20 px-3 pt-[max(14px,env(safe-area-inset-top))] space-y-2 pointer-events-none">
          <div className="flex items-start justify-between pointer-events-auto">
            <div className="space-y-1 min-w-0 flex-1 pr-2">
              <button
                type="button"
                onClick={() => navigate('yuu-id')}
                className="inline-flex items-center gap-1 text-[12px] leading-[16px] font-medium text-[#1A1A1A] active:opacity-80"
              >
                <span className="font-semibold tabular-nums">{userProfile.yuuPoints.toLocaleString()}</span>
                <img src={ASSETS.yuuCoin} alt="yuu" className="w-[16px] h-[16px] object-contain" />
                <span className="tabular-nums">= &#36;{(userProfile.yuuPoints / 200).toFixed(2)}</span>
              </button>

              <DeliveryTickerButton
                onClick={openFulfillmentSheet}
                isDelivery={isDelivery}
                iconName={isDelivery ? 'truck' : 'cnc-bag'}
                iconColor="#1A1A1A"
                modeLabel={isDelivery ? i18n('Delivery') : i18n('Click & Collect')}
                locationLabel={i18n(navLocation)}
                earliestPrefix={isTc ? '最快' : 'Earliest'}
                earliestVerb={isDelivery ? i18n('delivery time') : i18n('pick-up time')}
                earliestTime={i18n('15 Jun 18:00')}
                className="max-w-full"
              />
            </div>

            <div className="flex items-center gap-3 shrink-0 pt-0.5">
              <button
                type="button"
                onClick={() => showToast(i18n('No new notifications'))}
                className="flex flex-col items-center text-[#1A1A1A]"
              >
                <span className="relative inline-flex">
                  <BrandIcon name="bell-notice" size={24} color="#1A1A1A" label={i18n('Notice')} />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-[2.5px] right-[2.5px] w-[7.5px] h-[7.5px] rounded-full bg-[#FFCF00]"
                  />
                </span>
                <span className="text-[10px] leading-[14px] font-medium">{i18n('Notice')}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('in-store')}
                className="flex flex-col items-center text-[#1A1A1A]"
              >
                <BrandIcon name="store" size={24} color="#1A1A1A" label={i18n('Store')} />
                <span className="text-[10px] leading-[14px] font-medium">{i18n('Store')}</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('search')}
            className="w-full h-[40px] bg-white rounded-[8px] pl-3 pr-1 flex items-center gap-2 shadow-sm pointer-events-auto"
          >
            <BrandIcon name="search" size={16} color="#858585" />
            <span className="text-[14px] leading-[20px] text-[#858585]">{i18n('Coca-Cola')}</span>
            <span className="bg-[#FFEC99] text-[#1A1A1A] text-[12px] leading-[16px] font-normal px-1.5 py-[1px] rounded-[4px]">
              {i18n('20% Off')}
            </span>
            <div className="flex-1" />
            <BrandIcon name="qr-scan" size={24} color="#1A1A1A" className="mr-1" />
            <span className="h-[32px] w-[68px] rounded-[6px] bg-[#FFF0F2] text-[#E40032] text-[12px] leading-[16px] font-semibold inline-flex items-center justify-center">
              {i18n('Search')}
            </span>
          </button>
        </div>

        {/* Bottom-right 1/2 Capsule Indicator (matching MP Hero) */}
        <span className="pointer-events-none absolute bottom-[10px] right-[12px] z-20 h-[20px] px-[8px] rounded-full bg-black/45 text-white text-[10px] leading-[14px] font-medium inline-flex items-center justify-center tabular-nums">
          {heroSlide + 1}/{WE_HERO_SLIDES.length}
        </span>
      </section>

      {/* Main Content Floors — Wave 8 Tokens: 8px inset (377px width) & 8px section gap */}
      <div className="px-page-inset pt-[8px] space-y-[8px]">
        {/* 1. Pick up where you left off — 4 modules (Figma 6634:49944); whole card navigates, thumbnails non-clickable */}
        <Module title="Pick up where you left off" noInset>
          <div className="flex gap-[8px] overflow-x-auto no-scrollbar">
            {pickupGroups.map((group) => {
              const handleGroupClick = () => {
                if (group.title === 'Buy it again') setPickupDrawerMode('buy-again');
                else if (group.title === 'Recently Viewed') setPickupDrawerMode('recently-viewed');
                else if (group.title === 'My lists') navigate('shopping-list');
                else if (group.title === 'Not yet rated') openOrderListTab('To Review');
              };
              return (
                <button
                  key={group.title}
                  type="button"
                  onClick={handleGroupClick}
                  className="w-[268px] shrink-0 bg-[#F7F7F7] rounded-[8px] p-[8px] text-left active:opacity-90"
                >
                  <div className="flex items-center justify-between mb-2 px-0.5">
                    <span className="text-[14px] leading-[20px] font-normal text-[#1A1A1A]">
                      {i18n(group.title)}
                    </span>
                    <BrandIcon name="chevron-right" size={14} color="#666666" />
                  </div>
                  <div className="grid grid-cols-3 gap-[4px] pointer-events-none">
                    {group.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="w-[80px] h-[80px] bg-white rounded-[6px] p-1.5 flex items-center justify-center"
                      >
                        <img src={item.img} alt="" className="w-full h-full object-contain" />
                      </div>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </Module>

        {/* 2. Category — 5-Column Photo Circles (Figma 11366:212250) */}
        <section className="bg-white rounded-[12px] px-[10px] py-[12px]">
          <div className="grid grid-cols-5 gap-[4px]">
            {HOME_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate('categories')}
                className="flex flex-col items-center gap-[6px] min-w-0 active:opacity-80"
              >
                <img
                  src={cat.img}
                  alt={isTc ? cat.tc : cat.en}
                  className="w-[56px] h-[56px] rounded-full object-contain shrink-0"
                />
                <span className="text-[11px] leading-[14px] font-medium text-[#1A1A1A] text-center line-clamp-2">
                  {isTc ? cat.tc : cat.en}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* 3. Recommended for you — Horizontal Product Shelf (Figma 11354:157688) */}
        <Module
          title="Recommended for you"
          onSeeAll={() => openCollection('recommended')}
          shelf
          noInset
        >
          {recommendedProducts.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              variant="compact"
              className="w-[132px] shrink-0"
            />
          ))}
        </Module>

        {/* 3. Flash Deals */}
        <section
          className="rounded-[12px] p-[12px]"
          style={{
            backgroundImage:
              'linear-gradient(73.45deg, #F5DF7E 1.3%, #FFF0AD 70%, #FFB001 107%)',
          }}
        >
          <div className="flex items-center justify-between mb-2 px-0.5">
            <button
              type="button"
              onClick={() => openCollection('flash-deals')}
              className="inline-flex items-center gap-1 text-[16px] leading-[22px] font-bold text-black"
            >
              <span aria-hidden="true">🔥</span>
              <span>{i18n('Flash Deals')}</span>
              <img
                src={ICONS.flashSpark}
                alt=""
                className="w-[14px] h-[14px] object-contain ml-0.5"
              />
            </button>
            <CountdownTimer initialSeconds={29 * 60 + 59} />
          </div>

          <FlashDealsMarquee products={flashProducts} />
        </section>

        {/* 4. Entrance: Pre-Order / New / Signature — Pre-Order enters 3hreesixty Immersion */}
        <section className="flex gap-[4px] items-stretch">
          <div
            role="button"
            tabIndex={0}
            onClick={() => navigate('fresh-preorder')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') navigate('fresh-preorder');
            }}
            className="flex-[2] min-w-0 rounded-[12px] flex flex-col overflow-hidden cursor-pointer active:opacity-95"
            style={{
              background: 'linear-gradient(180deg, #B5C92A 0%, #E7EEB0 55%, #FFFFFF 100%)',
            }}
          >
            <div className="h-[38px] px-[8px] flex items-center">
              <span className="text-[14px] font-bold text-black">{i18n('Pre-Order')}</span>
            </div>
            <div className="grid grid-cols-2 gap-[4px] px-[4px] pb-[4px] flex-1 pointer-events-none">
              <div className="bg-white rounded-[8px] pb-[4px] flex flex-col items-center overflow-hidden">
                <div className="relative w-full aspect-square p-1 overflow-hidden">
                  {tick3s > 0 && (
                    <div
                      key={`pre1-out-${tick3s}`}
                      className="apple-swap-out absolute inset-0 p-1 flex items-center justify-center pointer-events-none"
                    >
                      <img src={pre1Prev.img} alt="" className="w-[86%] h-[86%] object-contain" />
                    </div>
                  )}
                  <div
                    key={`pre1-in-${tick3s}`}
                    className={`${tick3s > 0 ? 'apple-swap-in' : ''} absolute inset-0 p-1 flex items-center justify-center`}
                  >
                    <img src={pre1.img} alt="" className="w-[86%] h-[86%] object-contain" />
                  </div>
                  {pre1.badge && (
                    <span className="absolute bottom-[2px] left-1/2 -translate-x-1/2 z-10 h-[16px] px-[4px] rounded-[2px] bg-[#FFEC99] text-[#444444] text-[11px] leading-[16px] whitespace-nowrap">
                      {i18n(pre1.badge)}
                    </span>
                  )}
                </div>
                <div
                  key={`pre1-p-${tick3s}`}
                  className={`${tick3s > 0 ? 'apple-swap-in' : ''} text-[#E40032] font-bold leading-[20px] flex items-baseline`}
                >
                  <span className="text-[14px]">&#36;{pre1.priceInt}</span>
                  <span className="text-[10px]">{pre1.priceDec}</span>
                </div>
              </div>

              <div className="bg-white rounded-[8px] pb-[4px] flex flex-col items-center overflow-hidden">
                <div className="relative w-full aspect-square p-1 overflow-hidden">
                  {tick3s > 0 && (
                    <div
                      key={`pre2-out-${tick3s}`}
                      style={{ animationDelay: '90ms' }}
                      className="apple-swap-out absolute inset-0 p-1 flex items-center justify-center pointer-events-none"
                    >
                      <img src={pre2Prev.img} alt="" className="w-[86%] h-[86%] object-contain" />
                    </div>
                  )}
                  <div
                    key={`pre2-in-${tick3s}`}
                    style={{ animationDelay: '90ms' }}
                    className={`${tick3s > 0 ? 'apple-swap-in' : ''} absolute inset-0 p-1 flex items-center justify-center`}
                  >
                    <img src={pre2.img} alt="" className="w-[86%] h-[86%] object-contain" />
                  </div>
                </div>
                <div
                  key={`pre2-p-${tick3s}`}
                  style={{ animationDelay: '90ms' }}
                  className={`${tick3s > 0 ? 'apple-swap-in' : ''} text-[#E40032] font-bold leading-[20px] flex items-baseline`}
                >
                  <span className="text-[14px]">&#36;{pre2.priceInt}</span>
                  <span className="text-[10px]">{pre2.priceDec}</span>
                </div>
              </div>
            </div>
          </div>

          {/* New — whole card opens New waterfall landing */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => openCollection('new')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') openCollection('new');
            }}
            className="flex-1 min-w-0 rounded-[12px] flex flex-col overflow-hidden cursor-pointer active:opacity-95"
            style={{
              background: 'linear-gradient(180deg, #FFAE49 0%, #FFE2BD 55%, #FFFFFF 100%)',
            }}
          >
            <div className="h-[38px] px-[8px] flex items-center">
              <span className="text-[14px] font-bold text-black">{i18n('New')}</span>
            </div>
            <div className="px-[4px] pb-[4px] flex-1 flex pointer-events-none">
              <div className="bg-white rounded-[8px] pb-[4px] flex flex-col items-center w-full overflow-hidden">
                <div className="relative w-full aspect-square p-1 overflow-hidden">
                  {tick3s > 0 && (
                    <div
                      key={`new-out-${tick3s}`}
                      style={{ animationDelay: '180ms' }}
                      className="apple-swap-out absolute inset-0 p-1 flex items-center justify-center pointer-events-none"
                    >
                      <img src={newItemPrev.img} alt="" className="w-[84%] h-[84%] object-contain" />
                    </div>
                  )}
                  <div
                    key={`new-in-${tick3s}`}
                    style={{ animationDelay: '180ms' }}
                    className={`${tick3s > 0 ? 'apple-swap-in' : ''} absolute inset-0 p-1 flex items-center justify-center`}
                  >
                    <img src={newItem.img} alt="" className="w-[84%] h-[84%] object-contain" />
                  </div>
                </div>
                <div
                  key={`new-p-${tick3s}`}
                  style={{ animationDelay: '180ms' }}
                  className={`${tick3s > 0 ? 'apple-swap-in' : ''} text-[#E40032] font-bold leading-[20px] flex items-baseline`}
                >
                  <span className="text-[14px]">&#36;{newItem.priceInt}</span>
                  <span className="text-[10px]">{newItem.priceDec}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Signature — whole card opens Signature waterfall landing */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => openCollection('signature')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') openCollection('signature');
            }}
            className="flex-1 min-w-0 rounded-[12px] flex flex-col overflow-hidden cursor-pointer active:opacity-95"
            style={{
              background: 'linear-gradient(180deg, #FF8A71 0%, #FFD5CC 55%, #FFFFFF 100%)',
            }}
          >
            <div className="h-[38px] px-[8px] flex items-center">
              <span className="text-[14px] font-bold text-black">{i18n('Signature')}</span>
            </div>
            <div className="px-[4px] pb-[4px] flex-1 flex pointer-events-none">
              <div className="bg-white rounded-[8px] pb-[4px] flex flex-col items-center w-full overflow-hidden">
                <div className="relative w-full aspect-square p-1 overflow-hidden">
                  {tick3s > 0 && (
                    <div
                      key={`sig-out-${tick3s}`}
                      style={{ animationDelay: '270ms' }}
                      className="apple-swap-out absolute inset-0 p-1 flex items-center justify-center pointer-events-none"
                    >
                      <img src={sigItemPrev.img} alt="" className="w-[84%] h-[84%] object-contain" />
                    </div>
                  )}
                  <div
                    key={`sig-in-${tick3s}`}
                    style={{ animationDelay: '270ms' }}
                    className={`${tick3s > 0 ? 'apple-swap-in' : ''} absolute inset-0 p-1 flex items-center justify-center`}
                  >
                    <img src={sigItem.img} alt="" className="w-[84%] h-[84%] object-contain" />
                  </div>
                </div>
                <div
                  key={`sig-p-${tick3s}`}
                  style={{ animationDelay: '270ms' }}
                  className={`${tick3s > 0 ? 'apple-swap-in' : ''} text-[#E40032] font-bold leading-[20px] flex items-baseline`}
                >
                  <span className="text-[14px]">&#36;{sigItem.priceInt}</span>
                  <span className="text-[10px]">{sigItem.priceDec}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4.5. Buy Again — Horizontal 3-Card Floor between Entrance & Top Sales (Figma 2329:171344) */}
        <Module
          title="Buy Again"
          onSeeAll={() => openCollection('buy-again')}
          shelf
          noInset
        >
          {buyAgainProducts.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              variant="compact"
              className="w-[115px] shrink-0"
            />
          ))}
        </Module>

        {/* 5. Top Sales — 5 <FilterPill /> options & gap-[4px] <ModuleShelf /> */}
        <Module
          title="Top Sales"
          onSeeAll={() => openCollection('top-sales')}
          noInset
        >
          <div className="flex gap-[8px] overflow-x-auto no-scrollbar">
            {TOP_SALES_CATS.map((cat) => (
              <FilterPill
                key={cat}
                label={cat === 'Champagne' && isTc ? '香檳' : cat}
                selected={topSalesCat === cat}
                onClick={() => setTopSalesCat(cat)}
              />
            ))}
          </div>

          <ModuleShelf className="pb-0.5">
            {topSalesProducts.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                variant="compact"
                className="w-[132px] shrink-0"
              />
            ))}
          </ModuleShelf>
        </Module>

        {/* 6. Hang Seng enJoy Card Exclusive Offer — 3x Figma Banner */}
        <section
          onClick={() => showToast(i18n('Hang Seng enJoy Card 8% off on enJoy Day'))}
          className="rounded-[12px] overflow-hidden cursor-pointer active:opacity-95"
        >
          <img
            src={BANNERS.hangSeng}
            alt="Hang Seng enJoy Card Exclusive Offer"
            className="w-full h-auto block"
          />
        </section>

        {/* 7. Savings — 106x182 Ticket Coupon Cards (uses <BrandIcon name="ticket" />) */}
        <section className="bg-card rounded-[12px] p-[12px] overflow-hidden">
          <ModuleTitle
            title="Savings"
            onSeeAll={() => navigate('cart')}
            className="mb-[8px]"
          />

          <div className="-mx-[12px] px-[12px] -my-[8px] py-[12px] flex gap-[10px] overflow-x-auto no-scrollbar">
            {displayCoupons.map((cp) => (
              <div
                key={cp.id}
                className="w-[106px] h-[182px] shrink-0"
                style={{
                  filter:
                    'drop-shadow(0 2px 7px rgba(0, 0, 0, 0.08)) drop-shadow(0 0 0.75px rgba(0, 0, 0, 0.09))',
                }}
              >
                <div
                  className="relative w-full h-full rounded-[12px] bg-white pt-[8px] px-[8px] pb-[10px] flex flex-col items-center text-center"
                  style={{
                    WebkitMaskImage:
                      'radial-gradient(circle 6px at 0px 128px, transparent 5.6px, #000 6px), radial-gradient(circle 6px at 100% 128px, transparent 5.6px, #000 6px)',
                    WebkitMaskComposite: 'source-in',
                    maskImage:
                      'radial-gradient(circle 6px at 0px 128px, transparent 5.6px, #000 6px), radial-gradient(circle 6px at 100% 128px, transparent 5.6px, #000 6px)',
                    maskComposite: 'intersect',
                  }}
                >
                  {(() => {
                    const resolvedIcon =
                      cp.brandIcon ?? HOME_COUPONS.find((h) => h.id === cp.id)?.brandIcon;
                    return (
                      <div className="h-[36px] min-w-[36px] max-w-full rounded-[8px] overflow-hidden flex items-center justify-center shrink-0">
                        {resolvedIcon ? (
                          <img src={resolvedIcon} alt={cp.brandLabel} className="w-[36px] h-[36px] object-contain" />
                        ) : cp.brandLabel === 'Wellcome' ? (
                          <div className="w-[36px] h-[36px] bg-[#FFE2E0] flex items-center justify-center text-[#E40032]">
                            <BrandIcon name="ticket" size={22} color="#E40032" />
                          </div>
                        ) : (
                          <div className="h-[32px] px-2 rounded-[6px] bg-[#F7F7F7] flex items-center justify-center text-[10px] font-extrabold text-[#1A1A1A] tracking-tight whitespace-nowrap">
                            {cp.brandLabel}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  <div className="mt-1 flex-1 flex flex-col items-center">
                    <p className="text-[16px] leading-[24px] font-bold text-[#1A1A1A]">
                      &#36;{cp.amount}
                    </p>
                    <p className="text-[14px] leading-[20px] font-normal text-[#3D3D3D] whitespace-nowrap">
                      {isTc ? `滿 $${cp.minSpend} 適用` : `off on $${cp.minSpend}`}
                    </p>
                    <p className="text-[12px] leading-[16px] font-normal text-[#666666] mt-0.5 line-clamp-2">
                      {i18n(cp.condition)}
                    </p>
                  </div>

                  <div className="w-full border-t border-dashed border-[#E5E5E5] pt-2 mt-1">
                    <button
                      type="button"
                      onClick={() => {
                        if (cp.claimed) openCouponLanding(cp.id);
                        else claimCoupon(cp.id);
                      }}
                      className={`w-full h-[32px] rounded-[4px] text-[12px] leading-[16px] font-semibold transition-colors ${
                        cp.claimed
                          ? 'border border-[#C7C7C7] bg-white text-[#1A1A1A]'
                          : 'border border-[#E40032] bg-[#FFF6F5] text-[#E40032]'
                      }`}
                    >
                      {cp.claimed ? i18n('Use') : i18n('Get')}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 8. Offers — 5 x 206x96 Animated 3-Card Shaded Decks */}
        <Module
          title="Offers"
          onSeeAll={() => navigate('smart-tips')}
          noInset
        >
          <div className="flex gap-[8px] overflow-x-auto no-scrollbar">
            {OFFER_DECKS.map((deck) => {
              const len = deck.items.length;
              const prevItem = deck.items[prevTick % len];
              const frontItem = deck.items[tick3s % len];
              const midItem = deck.items[(tick3s + 1) % len];
              const backItem = deck.items[(tick3s + 2) % len];
              const delayStyle =
                deck.delayMs > 0 ? { animationDelay: `${deck.delayMs}ms` } : undefined;

              return (
                <button
                  key={deck.id}
                  type="button"
                  onClick={() => {
                    if (deck.promoGroupId) {
                      openSmartTipsForPromo(deck.promoGroupId);
                    } else {
                      navigate('pdp', frontItem.id);
                    }
                  }}
                  style={{ backgroundColor: deck.bgColor }}
                  className="w-[206px] h-[96px] shrink-0 rounded-[12px] flex items-center active:opacity-95"
                >
                  <div className="w-[96px] h-full relative shrink-0 flex items-center justify-center">
                    <img
                      src={deck.badgeSrc}
                      alt={deck.badgeAlt}
                      className="w-[80px] h-[80px] object-contain"
                    />
                  </div>
                  <div className="w-[110px] h-[96px] relative shrink-0 overflow-hidden">
                    <div
                      key={`${deck.id}-back-${tick3s}`}
                      style={delayStyle}
                      className={`${tick3s > 0 ? 'apple-deck-enter-back' : ''} absolute left-[38px] top-[16px] w-[64px] h-[64px] rounded-[8px] bg-white overflow-hidden`}
                    >
                      <img src={backItem.img} alt="" className="w-full h-full object-contain p-1" />
                      <div className="absolute inset-0 bg-black/20 rounded-[8px]" />
                    </div>
                    <div
                      key={`${deck.id}-mid-${tick3s}`}
                      style={delayStyle}
                      className={`${tick3s > 0 ? 'apple-deck-to-mid' : ''} absolute left-[24px] top-[12px] w-[72px] h-[72px] rounded-[8px] bg-white overflow-hidden shadow-[0_2px_6px_rgba(0,0,0,0.08)]`}
                    >
                      <img src={midItem.img} alt="" className="w-full h-full object-contain p-1" />
                      <div className="absolute inset-0 bg-black/10 rounded-[8px]" />
                    </div>
                    <div
                      key={`${deck.id}-front-${tick3s}`}
                      style={delayStyle}
                      className={`${tick3s > 0 ? 'apple-deck-to-front' : ''} absolute left-[8px] top-[8px] w-[80px] h-[80px] rounded-[8px] bg-white overflow-hidden p-1 flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.12)]`}
                    >
                      <img src={frontItem.img} alt="" className="w-full h-full object-contain" />
                      {tick3s > 0 && (
                        <div
                          style={delayStyle}
                          className="apple-shade-clear absolute inset-0 bg-black/10 rounded-[8px] pointer-events-none"
                        />
                      )}
                    </div>
                    {tick3s > 0 && (
                      <div
                        key={`${deck.id}-exit-${tick3s}`}
                        style={delayStyle}
                        className="apple-deck-exit absolute left-[8px] top-[8px] w-[80px] h-[80px] rounded-[8px] bg-white overflow-hidden p-1 flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.12)] pointer-events-none"
                      >
                        <img src={prevItem.img} alt="" className="w-full h-full object-contain" />
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </Module>

        {/* 9. Horizontally Scrollable Text-Only Underline Feed Tabs + 2-Column Waterfall */}
        <section className="pt-[4px]">
          <div className="flex items-center gap-[20px] overflow-x-auto no-scrollbar bg-canvas px-[4px] pb-[8px] pt-[2px]">
            {FEED_TABS.map((tab) => {
              const active = feedTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFeedTab(tab.id)}
                  className={`text-[14px] leading-[20px] pb-[6px] border-b-2 whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'border-[#E40032] text-[#E40032] font-bold'
                      : 'border-transparent text-[#3D3D3D] font-medium'
                  }`}
                >
                  {isTc ? tab.tc : tab.en}
                </button>
              );
            })}
          </div>

          {/* 2-Column Infinite Masonry Waterfall with Top-Left 4-Slide Vertical Poster */}
          {(() => {
            const expandedFeed = Array.from({ length: feedPages }, (_, pageIdx) =>
              feedProducts.map((p, idx) => ({
                product: p,
                renderKey: `home-feed-${feedTab}-p${pageIdx}-i${idx}-${p.id}`,
              }))
            ).flat();
            const leftEntries = expandedFeed.filter((_, idx) => idx % 2 === 1);
            const rightEntries = expandedFeed.filter((_, idx) => idx % 2 === 0);

            return (
              <>
                <div className="flex gap-[8px] items-start">
                  {/* Left Column — Top-Left Slot 1 embeds 4-Slide Autoplay Vertical Campaign Poster Card */}
                  <div className="flex-1 min-w-0 flex flex-col gap-[8px]">
                    <div
                      onTouchStart={() => setPosterPaused(true)}
                      onTouchEnd={() => setPosterPaused(false)}
                      onTouchCancel={() => setPosterPaused(false)}
                      onPointerDown={() => setPosterPaused(true)}
                      onPointerUp={() => setPosterPaused(false)}
                      onPointerCancel={() => setPosterPaused(false)}
                      onMouseEnter={() => setPosterPaused(true)}
                      onMouseLeave={() => setPosterPaused(false)}
                      className="w-full rounded-[8px] overflow-hidden bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
                    >
                      <div className="relative w-full">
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
                                if (poster.promoGroupId) {
                                  openSmartTipsForPromo(poster.promoGroupId);
                                } else if (poster.pdpId) {
                                  navigate('pdp', poster.pdpId);
                                } else {
                                  navigate('smart-tips');
                                }
                              }}
                              style={{ background: poster.bgStyle }}
                              className="relative w-full aspect-[184/256] shrink-0 snap-center flex flex-col justify-between p-[14px] text-left overflow-hidden active:opacity-95"
                            >
                              <div className="relative z-10 flex flex-col items-start gap-[5px]">
                                <span
                                  className="text-[9px] leading-[12px] font-bold tracking-[0.12em] uppercase opacity-75"
                                  style={{ color: poster.titleColor }}
                                >
                                  {isTc ? poster.eyebrowTc : poster.eyebrowEn}
                                </span>
                                <h3
                                  className="text-[20px] leading-[23px] font-extrabold tracking-[-0.02em] whitespace-pre-line"
                                  style={{ color: poster.titleColor }}
                                >
                                  {isTc ? poster.titleTc : poster.titleEn}
                                </h3>
                                <span
                                  className="mt-[2px] inline-flex items-center px-[8px] py-[2px] rounded-full text-[10px] leading-[14px] font-bold shadow-xs"
                                  style={{
                                    backgroundColor: poster.badgeBg,
                                    color: poster.badgeColor,
                                  }}
                                >
                                  {isTc ? poster.badgeTc : poster.badgeEn}
                                </span>
                              </div>

                              <div className="relative flex-1 w-full flex items-end justify-center pt-[6px] pb-[18px]">
                                {poster.secondaryImg && (
                                  <img
                                    src={poster.secondaryImg}
                                    alt=""
                                    className="w-[62px] h-[62px] object-contain rounded-[8px] bg-white/85 p-[4px] shadow-[0_6px_14px_rgba(0,0,0,0.10)] -mr-[14px] mb-[2px] -rotate-6"
                                  />
                                )}
                                <img
                                  src={poster.img}
                                  alt={isTc ? poster.titleTc : poster.titleEn}
                                  className="relative z-10 w-[86px] h-[86px] object-contain rounded-[10px] bg-white/95 p-[6px] shadow-[0_8px_18px_rgba(0,0,0,0.14)] rotate-3"
                                />
                              </div>

                              <span
                                className="relative z-10 self-start inline-flex items-center gap-[3px] h-[22px] px-[10px] rounded-full bg-white/90 text-[10px] leading-[14px] font-bold shadow-xs"
                                style={{ color: poster.titleColor }}
                              >
                                <span>{isTc ? poster.ctaTc : poster.ctaEn}</span>
                                <BrandIcon name="chevron-right" size={10} color={poster.titleColor} />
                              </span>
                            </button>
                          ))}
                        </div>
                        <span className="pointer-events-none absolute bottom-[8px] right-[8px] z-20 h-[20px] min-w-[34px] px-[8px] rounded-full bg-black/50 backdrop-blur-[2px] text-white text-[10px] leading-[14px] font-medium inline-flex items-center justify-center tabular-nums">
                          {posterSlide + 1}/{WATERFALL_POSTERS.length}
                        </span>
                      </div>
                    </div>

                    {leftEntries.map(({ product: p, renderKey }) => (
                      <ProductCard
                        key={renderKey}
                        product={p}
                        variant="waterfall"
                      />
                    ))}
                  </div>

                  {/* Right Column */}
                  <div className="flex-1 min-w-0 flex flex-col gap-[8px]">
                    {rightEntries.slice(0, 2).map(({ product: p, renderKey }, idx) => (
                      <ProductCard
                        key={renderKey}
                        product={p}
                        variant="waterfall"
                        showNewBadge={idx === 0}
                      />
                    ))}

                    {/* Top Fruits Ranked Card (Figma 2329:171344) */}
                    <div
                      className="rounded-[8px] p-[10px] shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-col gap-[10px]"
                      style={{
                        background: 'linear-gradient(180deg, #FFFCEB 0%, #FFFFFF 38%)',
                      }}
                    >
                      <div className="text-[14px] leading-[20px] font-bold text-[#1A1A1A]">
                        {i18n('Top Fruits')}
                      </div>
                      <div className="space-y-[12px]">
                        {topFruits.map(({ rank, product }) => {
                          const [pInt, pDec] = product.price.toFixed(2).split('.');
                          return (
                            <div
                              key={product.id}
                              onClick={() => navigate('pdp', product.id)}
                              className="flex items-center gap-[8px] cursor-pointer"
                            >
                              <div className="relative w-[44px] h-[44px] shrink-0 flex items-center justify-center">
                                <img
                                  src={product.image}
                                  alt={product.name}
                                  className="w-full h-full object-contain"
                                />
                                <span className="absolute -top-1 -left-1 w-[16px] h-[16px] rounded-[4px] bg-[#FFCF00] text-[#1A1A1A] text-[10px] font-bold flex items-center justify-center">
                                  {rank}
                                </span>
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-[12px] leading-[16px] font-product-name text-[#1A1A1A] line-clamp-2">
                                  {i18n(product.name)}
                                </p>
                                <div className="flex items-center justify-between mt-[4px]">
                                  <span className="inline-flex items-baseline font-bold text-[#E40032]">
                                    <span className="text-[10px]">&#36;</span>
                                    <span className="text-[14px] leading-[18px]">{pInt}</span>
                                    <span className="text-[10px]">.{pDec}</span>
                                  </span>
                                  <ProductAddControl productId={product.id} size="sm" />
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {rightEntries.slice(2).map(({ product: p, renderKey }) => (
                      <ProductCard
                        key={renderKey}
                        product={p}
                        variant="waterfall"
                      />
                    ))}
                  </div>
                </div>
                <div ref={feedSentinelRef} className="py-4 text-center text-[11px] text-[#858585]">
                  {i18n('Loading more products…')}
                </div>
              </>
            );
          })()}
        </section>
      </div>

      {/* Pick up where you left off Drawer (Buy it again / Recently Viewed) */}
      <PickupProductsDrawer
        open={pickupDrawerMode !== null}
        mode={pickupDrawerMode ?? 'buy-again'}
        onClose={() => setPickupDrawerMode(null)}
      />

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

export const WeHomePage = HomePage;
