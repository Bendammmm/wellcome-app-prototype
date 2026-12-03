import React, { useEffect, useRef, useState } from 'react';
import { Ticket } from 'lucide-react';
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
import { FlashDealsMarquee } from '../../components/shared/FlashDealsMarquee';
import { ProductAddControl } from '../../components/shared/ProductAddControl';
import { ProductCard } from '../../components/shared/ProductCard';
import { ThresholdProgressBar } from '../../components/shared/ThresholdProgressBar';
import { useI18n } from '../../i18n/mpTc';

const TOP_SALES_CATS = [
  'All',
  'Fruit & Vegetable',
  'Meat & Seafood',
  'Wine & Spirits',
] as const;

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
  toHomeSlot('zespri-kiwi', '20% Off'),
  toHomeSlot('fuji-apple', '10% Off'),
  toHomeSlot('jumbo-blueberry', 'Special'),
];

const PREORDER_SLOT_2 = [
  toHomeSlot('flash-orange'),
  toHomeSlot('us-beef-blade'),
  toHomeSlot('emina-cheese'),
];

const NEW_SLOT = [
  toHomeSlot('flash-tea'),
  toHomeSlot('ferrarini-ham'),
  toHomeSlot('bin-180-wine'),
];

const SIGNATURE_SLOT = [
  toHomeSlot('jumbo-blueberry'),
  toHomeSlot('flash-apple'),
  toHomeSlot('nissin-bowl'),
];

const BOGO_ROTATION = [
  { id: 'zespri-kiwi', img: ASSETS.kiwi },
  { id: 'jumbo-blueberry', img: ASSETS.blueberry },
  { id: 'fuji-apple', img: ASSETS.fujiApple },
  { id: 'us-beef-blade', img: ASSETS.beef },
];

const FREE_GIFT_ROTATION = [
  { id: 'nissin-bowl', img: ASSETS.nissinBowl },
  { id: 'flash-orange', img: ASSETS.orange },
  { id: 'flash-tea', img: ASSETS.greenPouch },
  { id: 'bin-180-wine', img: ASSETS.wineBin180 },
];

export const HomePage: React.FC = () => {
  const navigate = useAppStore((s) => s.navigate);
  const fulfillmentMode = useAppStore((s) => s.fulfillmentMode);
  const selectedAddressId = useAppStore((s) => s.selectedAddressId);
  const selectedStoreId = useAppStore((s) => s.selectedStoreId);
  const openFulfillmentSheet = useAppStore((s) => s.openFulfillmentSheet);
  const coupons = useAppStore((s) => s.coupons);
  const claimCoupon = useAppStore((s) => s.claimCoupon);
  const userProfile = useAppStore((s) => s.userProfile);
  const showToast = useAppStore((s) => s.showToast);
  const { isTc, t: i18n } = useI18n();

  const [scrolled, setScrolled] = useState(false);
  const [topSalesCat, setTopSalesCat] =
    useState<(typeof TOP_SALES_CATS)[number]>('All');
  const [feedTab, setFeedTab] = useState<'recommend' | 'coke' | 'cny'>('recommend');
  const [feedPages, setFeedPages] = useState(2);
  const [bentoSlide, setBentoSlide] = useState(0);
  const [tick3s, setTick3s] = useState(0);

  const bentoTrackRef = useRef<HTMLDivElement>(null);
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
    const onScroll = () => setScrolled(window.scrollY > 150);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // 3-second rotation timer for Pre-Order/New/Signature & Offers carousels
  useEffect(() => {
    const id = setInterval(() => {
      setTick3s((t) => t + 1);
    }, 3000);
    return () => clearInterval(id);
  }, []);

  const handleBentoScroll = () => {
    const el = bentoTrackRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    setBentoSlide(Math.min(1, Math.max(0, idx)));
  };

  const scrollToBento = (idx: number) => {
    const el = bentoTrackRef.current;
    if (!el) return;
    el.scrollTo({ left: idx * el.clientWidth, behavior: 'smooth' });
    setBentoSlide(idx);
  };

  const currentAddr =
    DELIVERY_ADDRESSES.find((a) => a.id === selectedAddressId) ?? DELIVERY_ADDRESSES[0];
  const currentStore =
    PICKUP_STORES.find((s) => s.id === selectedStoreId) ?? PICKUP_STORES[0];

  const isDelivery = fulfillmentMode === 'delivery';
  const navLocation = isDelivery
    ? `to ${currentAddr.shortNavLabel}`
    : `· ${currentStore.shortNavLabel}`;

  const flashProducts = [
    ...PRODUCTS.filter((p) => p.isFlashDeal),
    ...PRODUCTS.filter((p) => !p.isFlashDeal).slice(0, 5),
  ];
  const topSalesProducts = PRODUCTS.filter(
    (p) => !p.isFlashDeal && (topSalesCat === 'All' || p.category === topSalesCat)
  ).slice(0, 6);

  const feedProducts = (() => {
    // Explicit ordering so adjacent left/right waterfall cards have naturally staggered heights
    const orderedIds = [
      'belena-shiraz',
      'fuji-apple',
      'us-beef-blade',
      'bin-180-wine',
      'zespri-kiwi',
      'jumbo-blueberry',
      'nissin-bowl',
    ];
    const base = orderedIds
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter((p): p is (typeof PRODUCTS)[number] => Boolean(p));
    if (feedTab === 'coke') return [...base].reverse();
    if (feedTab === 'cny') return [...base].sort((a, b) => b.price - a.price);
    return base;
  })();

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

  const bogoPrev = BOGO_ROTATION[prevTick % BOGO_ROTATION.length];
  const bogoItem = BOGO_ROTATION[tick3s % BOGO_ROTATION.length];
  const bogoNext1 = BOGO_ROTATION[(tick3s + 1) % BOGO_ROTATION.length];
  const bogoNext2 = BOGO_ROTATION[(tick3s + 2) % BOGO_ROTATION.length];

  const giftPrev = FREE_GIFT_ROTATION[prevTick % FREE_GIFT_ROTATION.length];
  const giftItem = FREE_GIFT_ROTATION[tick3s % FREE_GIFT_ROTATION.length];
  const giftNext1 = FREE_GIFT_ROTATION[(tick3s + 1) % FREE_GIFT_ROTATION.length];
  const giftNext2 = FREE_GIFT_ROTATION[(tick3s + 2) % FREE_GIFT_ROTATION.length];

  // Merge all default HOME_COUPONS (7 items) with persisted claimed state so horizontal scroll always shines
  const displayCoupons = HOME_COUPONS.map((def) => {
    const saved = coupons.find((c) => c.id === def.id);
    return saved ? { ...def, claimed: saved.claimed } : def;
  });

  return (
    <div className="min-h-dvh bg-[#F7F7F7] pb-[136px]">
      {/* Scrolled Sticky Solid Red Bar (Full width on mobile via .app-fixed-bar) */}
      {scrolled && (
        <header className="app-fixed-bar top-0 z-50 bg-[#E40032] px-3 pt-[max(12px,env(safe-area-inset-top))] pb-2.5 flex items-center gap-2 shadow-md">
          <button
            type="button"
            onClick={openFulfillmentSheet}
            aria-label="Switch delivery or pick-up"
            className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center shrink-0"
          >
            <BrandIcon
              name={isDelivery ? 'truck' : 'cnc-bag'}
              size={16}
              color="#FFFFFF"
            />
          </button>

          <button
            type="button"
            onClick={() => navigate('search')}
            className="flex-1 h-[36px] bg-white rounded-[8px] pl-3 pr-1 flex items-center gap-1.5 text-left"
          >
            <BrandIcon name="search" size={16} color="#1A1A1A" />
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

      {/* Immersive Christmas Header (291px, Figma 2329:171344) */}
      <section className="relative w-full h-[291px] overflow-hidden rounded-b-[16px]">
        <img
          src={ASSETS.christmasHeader}
          alt="Christmas Specials Up to 50% OFF"
          className="absolute inset-0 w-full h-full object-cover object-bottom"
        />
        <div className="absolute inset-x-0 top-0 h-[140px] bg-gradient-to-b from-sky-200/70 via-sky-100/40 to-transparent pointer-events-none" />

        <div className="relative z-10 px-3 pt-[max(14px,env(safe-area-inset-top))] space-y-2">
          <div className="flex items-start justify-between">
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
                <BrandIcon name="bell-notice" size={24} color="#1A1A1A" label={i18n('Notice')} />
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
            className="w-full h-[40px] bg-white rounded-[10px] pl-3 pr-1 flex items-center gap-2 shadow-sm"
          >
            <BrandIcon name="search" size={16} color="#1A1A1A" />
            <span className="text-[14px] leading-[20px] text-[#858585]">{i18n('Coca-Cola')}</span>
            <span className="bg-[#FFEC99] text-[#1A1A1A] text-[12px] leading-[16px] font-normal px-1.5 py-[1px] rounded-[4px]">
              {i18n('20% Off')}
            </span>
            <div className="flex-1" />
            <BrandIcon name="qr-scan" size={24} color="#1A1A1A" className="mr-1" />
            <span className="h-[32px] w-[68px] rounded-[8px] bg-[#FFF0F2] text-[#E40032] text-[12px] leading-[16px] font-semibold inline-flex items-center justify-center">
              {i18n('Search')}
            </span>
          </button>
        </div>
      </section>

      {/* Main Content Floors */}
      <div className="px-2 pt-2.5 space-y-2.5">
        {/* 1. Pick up where you left off — ALL 4 modules from Figma 6634:49944 */}
        <section className="bg-white rounded-[12px] py-3 overflow-hidden">
          <h2 className="px-3 text-[16px] leading-[24px] font-bold text-[#1A1A1A] mb-2.5">
            {i18n('Pick up where you left off')}
          </h2>
          <div className="flex gap-2 overflow-x-auto no-scrollbar px-3">
            {pickupGroups.map((group) => (
              <div
                key={group.title}
                className="w-[268px] shrink-0 bg-[#F7F7F7] rounded-[8px] p-2"
              >
                <div className="flex items-center justify-between mb-2 px-0.5">
                  <span className="text-[14px] leading-[20px] font-normal text-[#1A1A1A]">
                    {i18n(group.title)}
                  </span>
                  <BrandIcon name="chevron-right" size={14} color="#666666" />
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {group.items.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => navigate('pdp', item.id)}
                      className="w-[80px] h-[80px] bg-white rounded-[6px] p-1.5 flex items-center justify-center active:scale-95 transition-transform"
                    >
                      <img src={item.img} alt="" className="w-full h-full object-contain" />
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 2. Weekly Deals Bento Carousel — Horizontal Swipeable 2 Slides */}
        <section className="space-y-2">
          <div
            ref={bentoTrackRef}
            onScroll={handleBentoScroll}
            className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar gap-2"
          >
            {/* Slide 1: Exact 3x Figma Banners */}
            <div className="w-full shrink-0 snap-center grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => navigate('smart-tips')}
                className="rounded-[12px] overflow-hidden active:opacity-95"
              >
                <img
                  src={BANNERS.weeklyDeals}
                  alt="Weekly Deals 20% off"
                  className="w-full h-auto block rounded-[12px]"
                />
              </button>
              <div className="relative rounded-[12px] overflow-hidden">
                <img
                  src={BANNERS.freshQuality}
                  alt="Fresh & Tasty / Quality Picks"
                  className="w-full h-auto block rounded-[12px]"
                />
                <button
                  type="button"
                  aria-label="Fresh & Tasty"
                  onClick={() => navigate('pdp', 'zespri-kiwi')}
                  className="absolute inset-x-0 top-0 h-1/2"
                />
                <button
                  type="button"
                  aria-label="Quality Picks"
                  onClick={() => navigate('pdp', 'us-beef-blade')}
                  className="absolute inset-x-0 bottom-0 h-1/2"
                />
              </div>
            </div>

            {/* Slide 2: Generated Companion Bento Banners */}
            <div className="w-full shrink-0 snap-center grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => navigate('smart-tips')}
                className="rounded-[12px] overflow-hidden active:opacity-95"
              >
                <img
                  src={BANNERS.weeklyDeals2}
                  alt="Member Specials Save 30%"
                  className="w-full h-full object-cover block rounded-[12px]"
                />
              </button>
              <div className="relative rounded-[12px] overflow-hidden">
                <img
                  src={BANNERS.freshQuality2}
                  alt="Bakery Fresh / Wine & Dine"
                  className="w-full h-full object-cover block rounded-[12px]"
                />
                <button
                  type="button"
                  aria-label="Bakery Fresh"
                  onClick={() => navigate('pdp', 'emina-cheese')}
                  className="absolute inset-x-0 top-0 h-1/2"
                />
                <button
                  type="button"
                  aria-label="Wine & Dine"
                  onClick={() => navigate('pdp', 'belena-shiraz')}
                  className="absolute inset-x-0 bottom-0 h-1/2"
                />
              </div>
            </div>
          </div>

          {/* Interactive Indicator Dots */}
          <div className="flex justify-center gap-1.5">
            {[0, 1].map((idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => scrollToBento(idx)}
                className={`h-[4px] rounded-full transition-all ${
                  bentoSlide === idx ? 'w-5 bg-[#E40032]' : 'w-4 bg-[#D9D9D9]'
                }`}
              />
            ))}
          </div>
        </section>

        {/* 3. Flash Deals — 🔥 icon before title, chevron-circle AFTER title */}
        <section
          className="rounded-[12px] p-2.5"
          style={{
            backgroundImage:
              'linear-gradient(73.45deg, #F5DF7E 1.3%, #FFF0AD 70%, #FFB001 107%)',
          }}
        >
          <div className="flex items-center justify-between mb-2 px-0.5">
            <button
              type="button"
              onClick={() => navigate('smart-tips')}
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

        {/* 4. Pre-Order / New / Signature — Apple-Grade Dual-Layer Spring Cross-Dissolve + Stagger */}
        <section className="flex gap-[4px] items-stretch">
          {/* Pre-Order (2x width) — entire card navigates to Pre-Order page (Figma 7784:87830) */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => navigate('pre-order')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') navigate('pre-order');
            }}
            className="flex-[2] min-w-0 rounded-[12px] flex flex-col overflow-hidden cursor-pointer active:scale-[0.99] transition-transform"
            style={{
              background: 'linear-gradient(180deg, #B5C92A 0%, #E7EEB0 55%, #FFFFFF 100%)',
            }}
          >
            <div className="h-[38px] px-[8px] flex items-center">
              <span className="text-[14px] font-bold text-black">{i18n('Pre-Order')}</span>
            </div>
            <div className="grid grid-cols-2 gap-[4px] px-[4px] pb-[4px] flex-1">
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
                  <span className="absolute bottom-[2px] left-1/2 -translate-x-1/2 z-10 h-[16px] px-[4px] rounded-[2px] bg-[#FFEC99] text-[#444444] text-[11px] leading-[16px] whitespace-nowrap">
                    {i18n(pre1.badge)}
                  </span>
                </div>
                <div key={`pre1-p-${tick3s}`} className={`${tick3s > 0 ? 'apple-swap-in' : ''} text-[#E40032] font-bold leading-[20px] flex items-baseline`}>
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

          {/* New */}
          <div
            className="flex-1 min-w-0 rounded-[12px] flex flex-col overflow-hidden"
            style={{
              background: 'linear-gradient(180deg, #FFAE49 0%, #FFE2BD 55%, #FFFFFF 100%)',
            }}
          >
            <div className="h-[38px] px-[8px] flex items-center">
              <span className="text-[14px] font-bold text-black">{i18n('New')}</span>
            </div>
            <div className="px-[4px] pb-[4px] flex-1 flex">
              <button
                type="button"
                onClick={() => navigate('pdp', newItem.id)}
                className="bg-white rounded-[8px] pb-[4px] flex flex-col items-center w-full overflow-hidden"
              >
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
              </button>
            </div>
          </div>

          {/* Signature */}
          <div
            className="flex-1 min-w-0 rounded-[12px] flex flex-col overflow-hidden"
            style={{
              background: 'linear-gradient(180deg, #FF8A71 0%, #FFD5CC 55%, #FFFFFF 100%)',
            }}
          >
            <div className="h-[38px] px-[8px] flex items-center">
              <span className="text-[14px] font-bold text-black">{i18n('Signature')}</span>
            </div>
            <div className="px-[4px] pb-[4px] flex-1 flex">
              <button
                type="button"
                onClick={() => navigate('pdp', sigItem.id)}
                className="bg-white rounded-[8px] pb-[4px] flex flex-col items-center w-full overflow-hidden"
              >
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
              </button>
            </div>
          </div>
        </section>

        {/* 5. Top Sales — Exact Figma Pills (min-w-[64px], white active, borderless inactive) & Borderless Cards */}
        <section className="bg-white rounded-[12px] py-3 overflow-hidden">
          <div className="px-3 flex items-center justify-between mb-2">
            <h2 className="text-[16px] leading-[24px] font-bold text-[#1A1A1A]">{i18n('Top Sales')}</h2>
            <button
              type="button"
              onClick={() => navigate('smart-tips')}
              className="inline-flex items-center gap-1 text-[12px] leading-[16px] font-semibold text-[#666666]"
            >
              {i18n('See all')} <BrandIcon name="chevron-right" size={16} color="#666666" />
            </button>
          </div>

          <div className="flex gap-[8px] overflow-x-auto no-scrollbar px-3 mb-2.5">
            {TOP_SALES_CATS.map((cat) => {
              const active = topSalesCat === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setTopSalesCat(cat)}
                  className={`h-[32px] min-w-[64px] px-[12px] rounded-full text-[12px] leading-[16px] shrink-0 transition-colors ${
                    active
                      ? 'bg-white border border-[#E40032] text-[#E40032] font-bold'
                      : 'bg-[#F7F7F7] border-0 text-[#3D3D3D] font-normal'
                  }`}
                >
                  {i18n(cat)}
                </button>
              );
            })}
          </div>

          <div className="flex gap-2 overflow-x-auto no-scrollbar px-3 pb-0.5">
            {topSalesProducts.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                variant="compact"
                className="w-[132px] shrink-0"
              />
            ))}
          </div>
        </section>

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

        {/* 7. Savings — Exact Figma 106x182 Ticket Coupon Cards with Edge-Bleed Scroll */}
        <section className="bg-white rounded-[12px] py-3 overflow-hidden">
          <div className="px-3 flex items-center justify-between mb-2">
            <h2 className="text-[16px] leading-[24px] font-bold text-[#1A1A1A]">{i18n('Savings')}</h2>
            <span className="inline-flex items-center gap-1 text-[12px] leading-[16px] font-semibold text-[#3D3D3D]">
              {i18n('See all')} <BrandIcon name="chevron-right" size={16} color="#3D3D3D" />
            </span>
          </div>

          <div className="flex gap-[10px] overflow-x-auto no-scrollbar px-3 py-2">
            {displayCoupons.map((cp) => (
              <div
                key={cp.id}
                className="w-[106px] h-[182px] shrink-0"
                style={{
                  filter:
                    'drop-shadow(0 2px 7px rgba(0, 0, 0, 0.08)) drop-shadow(0 0 0.75px rgba(0, 0, 0, 0.09))',
                }}
              >
                {/* True transparent semicircular ticket cutouts via CSS mask-image so drop-shadow wraps naturally */}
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
                  {/* 36px-tall Top Icon / Brand Box */}
                  {(() => {
                    const resolvedIcon =
                      cp.brandIcon ?? HOME_COUPONS.find((h) => h.id === cp.id)?.brandIcon;
                    return (
                      <div className="h-[36px] min-w-[36px] max-w-full rounded-[8px] overflow-hidden flex items-center justify-center shrink-0">
                        {resolvedIcon ? (
                          <img src={resolvedIcon} alt={cp.brandLabel} className="w-[36px] h-[36px] object-contain" />
                        ) : cp.brandLabel === 'Wellcome' ? (
                          <div className="w-[36px] h-[36px] bg-[#FFE2E0] flex items-center justify-center text-[#E40032]">
                            <Ticket className="w-[22px] h-[22px]" strokeWidth={2} />
                          </div>
                        ) : (
                          <div className="h-[32px] px-2 rounded-[6px] bg-[#F7F7F7] flex items-center justify-center text-[10px] font-extrabold text-[#1A1A1A] tracking-tight whitespace-nowrap">
                            {cp.brandLabel}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Amount + Condition (exact Figma 16px/14px/12px) */}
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

                  {/* Dashed divider + 32px CTA */}
                  <div className="w-full border-t border-dashed border-[#E5E5E5] pt-2 mt-1">
                    <button
                      type="button"
                      onClick={() => {
                        if (cp.claimed) navigate('cart');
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

        {/* 8. Offers — Exact Figma 6634:77655 (206×96, #A0A7F3 / #F4E777, 80×80 badge + 3-layer shaded deck) */}
        <section className="bg-white rounded-[12px] overflow-hidden">
          <div className="p-[12px] flex items-center justify-between">
            <h2 className="text-[16px] leading-[24px] font-bold text-[#1A1A1A]">{i18n('Offers')}</h2>
            <button
              type="button"
              onClick={() => navigate('smart-tips')}
              className="inline-flex items-center gap-1 h-[24px] text-[12px] leading-[16px] font-semibold text-[#666666]"
            >
              {i18n('See all')} <BrandIcon name="chevron-right" size={16} color="#666666" />
            </button>
          </div>

          <div className="flex gap-[8px] overflow-x-auto no-scrollbar px-[12px] pb-[12px]">
            {/* Promo 1: Buy 1 Get 1 Free (Figma I6634:77655;361:16782;6634:80175) */}
            <button
              type="button"
              onClick={() => navigate('pdp', bogoItem.id)}
              className="w-[206px] h-[96px] shrink-0 rounded-[12px] bg-[#A0A7F3] flex items-center active:opacity-95"
            >
              <div className="w-[96px] h-full relative shrink-0 flex items-center justify-center">
                <img
                  src={ASSETS.bogoBadge}
                  alt="Buy 1 Get 1 Free"
                  className="w-[80px] h-[80px] object-contain"
                />
              </div>
              <div className="w-[110px] h-[96px] relative shrink-0 overflow-hidden">
                {/* Back layer (3rd): 64×64 @ left-38 top-16 with rgba(0,0,0,0.2) */}
                <div
                  key={`bogo-back-${tick3s}`}
                  className={`${tick3s > 0 ? 'apple-deck-enter-back' : ''} absolute left-[38px] top-[16px] w-[64px] h-[64px] rounded-[8px] bg-white overflow-hidden`}
                >
                  <img src={bogoNext2.img} alt="" className="w-full h-full object-contain p-1" />
                  <div className="absolute inset-0 bg-black/20 rounded-[8px]" />
                </div>
                {/* Mid layer (2nd): 72×72 @ left-24 top-12 promotes from back */}
                <div
                  key={`bogo-mid-${tick3s}`}
                  className={`${tick3s > 0 ? 'apple-deck-to-mid' : ''} absolute left-[24px] top-[12px] w-[72px] h-[72px] rounded-[8px] bg-white overflow-hidden shadow-[0_2px_6px_rgba(0,0,0,0.08)]`}
                >
                  <img src={bogoNext1.img} alt="" className="w-full h-full object-contain p-1" />
                  <div className="absolute inset-0 bg-black/10 rounded-[8px]" />
                </div>
                {/* Front layer (1st): 80×80 @ left-8 top-8 promotes from mid */}
                <div
                  key={`bogo-front-${tick3s}`}
                  className={`${tick3s > 0 ? 'apple-deck-to-front' : ''} absolute left-[8px] top-[8px] w-[80px] h-[80px] rounded-[8px] bg-white overflow-hidden p-1 flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.12)]`}
                >
                  <img src={bogoItem.img} alt="" className="w-full h-full object-contain" />
                  {tick3s > 0 && <div className="apple-shade-clear absolute inset-0 bg-black/10 rounded-[8px] pointer-events-none" />}
                </div>
                {/* Exiting previous front card peels gracefully left-up */}
                {tick3s > 0 && (
                  <div
                    key={`bogo-exit-${tick3s}`}
                    className="apple-deck-exit absolute left-[8px] top-[8px] w-[80px] h-[80px] rounded-[8px] bg-white overflow-hidden p-1 flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.12)] pointer-events-none"
                  >
                    <img src={bogoPrev.img} alt="" className="w-full h-full object-contain" />
                  </div>
                )}
              </div>
            </button>

            {/* Promo 2: Free Gift (Figma I6634:77655;361:16782;6634:80182) */}
            <button
              type="button"
              onClick={() => navigate('pdp', giftItem.id)}
              className="w-[206px] h-[96px] shrink-0 rounded-[12px] bg-[#F4E777] flex items-center active:opacity-95"
            >
              <div className="w-[96px] h-full relative shrink-0 flex items-center justify-center">
                <img
                  src={ASSETS.freeGiftBadge}
                  alt="Free Gift"
                  className="w-[80px] h-[80px] object-contain"
                />
              </div>
              <div className="w-[110px] h-[96px] relative shrink-0 overflow-hidden">
                <div
                  key={`gift-back-${tick3s}`}
                  style={{ animationDelay: '160ms' }}
                  className={`${tick3s > 0 ? 'apple-deck-enter-back' : ''} absolute left-[38px] top-[16px] w-[64px] h-[64px] rounded-[8px] bg-white overflow-hidden`}
                >
                  <img src={giftNext2.img} alt="" className="w-full h-full object-contain p-1" />
                  <div className="absolute inset-0 bg-black/20 rounded-[8px]" />
                </div>
                <div
                  key={`gift-mid-${tick3s}`}
                  style={{ animationDelay: '160ms' }}
                  className={`${tick3s > 0 ? 'apple-deck-to-mid' : ''} absolute left-[24px] top-[12px] w-[72px] h-[72px] rounded-[8px] bg-white overflow-hidden shadow-[0_2px_6px_rgba(0,0,0,0.08)]`}
                >
                  <img src={giftNext1.img} alt="" className="w-full h-full object-contain p-1" />
                  <div className="absolute inset-0 bg-black/10 rounded-[8px]" />
                </div>
                <div
                  key={`gift-front-${tick3s}`}
                  style={{ animationDelay: '160ms' }}
                  className={`${tick3s > 0 ? 'apple-deck-to-front' : ''} absolute left-[8px] top-[8px] w-[80px] h-[80px] rounded-[8px] bg-white overflow-hidden p-1 flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.12)]`}
                >
                  <img src={giftItem.img} alt="" className="w-full h-full object-contain" />
                  {tick3s > 0 && (
                    <div
                      style={{ animationDelay: '160ms' }}
                      className="apple-shade-clear absolute inset-0 bg-black/10 rounded-[8px] pointer-events-none"
                    />
                  )}
                </div>
                {tick3s > 0 && (
                  <div
                    key={`gift-exit-${tick3s}`}
                    style={{ animationDelay: '160ms' }}
                    className="apple-deck-exit absolute left-[8px] top-[8px] w-[80px] h-[80px] rounded-[8px] bg-white overflow-hidden p-1 flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.12)] pointer-events-none"
                  >
                    <img src={giftPrev.img} alt="" className="w-full h-full object-contain" />
                  </div>
                )}
              </div>
            </button>
          </div>
        </section>

        {/* 9. Bottom Feed Tabs (Enlarged Coca-Cola Tab) + 2-Column Waterfall */}
        <section className="pt-1">
          <div className="flex items-center justify-around bg-[#F7F7F7] pb-2 pt-1">
            <button
              type="button"
              onClick={() => setFeedTab('recommend')}
              className={`text-[14px] leading-[20px] pb-1.5 border-b-2 transition-colors ${
                feedTab === 'recommend'
                  ? 'border-[#E40032] text-[#E40032] font-bold'
                  : 'border-transparent text-[#3D3D3D] font-medium'
              }`}
            >
              {i18n('Recommend')}
            </button>
            <button
              type="button"
              onClick={() => setFeedTab('coke')}
              className={`pb-1 border-b-2 transition-colors ${
                feedTab === 'coke' ? 'border-[#E40032]' : 'border-transparent'
              }`}
            >
              <img
                src={ASSETS.cocaColaLogo}
                alt="Coca-Cola"
                className="w-[64px] h-[28px] rounded-[4px] object-cover"
              />
            </button>
            <button
              type="button"
              onClick={() => setFeedTab('cny')}
              className={`text-[14px] leading-[20px] pb-1.5 border-b-2 transition-colors ${
                feedTab === 'cny'
                  ? 'border-[#E40032] text-[#E40032] font-bold'
                  : 'border-transparent text-[#3D3D3D] font-medium'
              }`}
            >
              {i18n('Chinese New Year')}
            </button>
          </div>

          {/* True 2-column Infinite Masonry Waterfall: each card height adapts to its content */}
          {(() => {
            const expandedFeed = Array.from({ length: feedPages }, (_, pageIdx) =>
              feedProducts.map((p, idx) => ({
                product: p,
                renderKey: `home-feed-p${pageIdx}-i${idx}-${p.id}`,
              }))
            ).flat();
            const leftEntries = expandedFeed.filter((_, idx) => idx % 2 === 0);
            const rightEntries = expandedFeed.filter((_, idx) => idx % 2 === 1);

            return (
              <>
                <div className="flex gap-2 items-start">
                  {/* Left Column */}
                  <div className="flex-1 min-w-0 flex flex-col gap-2">
                    {leftEntries.map(({ product: p, renderKey }) => (
                      <ProductCard key={renderKey} product={p} variant="waterfall" />
                    ))}
                  </div>

                  {/* Right Column */}
                  <div className="flex-1 min-w-0 flex flex-col gap-2">
                    {rightEntries.slice(0, 3).map(({ product: p, renderKey }, idx) => (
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
                      <div className="text-[14px] leading-[20px] font-bold text-[#1A1A1A]">{i18n('Top Fruits')}</div>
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
                              <span
                                className={`absolute -top-1 -left-1 w-[16px] h-[16px] rounded-[4px] text-[#1A1A1A] text-[10px] font-bold flex items-center justify-center ${
                                  rank === 1
                                    ? 'bg-[#FFCF00]'
                                    : rank === 2
                                      ? 'bg-[#D6E4F0]'
                                      : 'bg-[#F4D08A]'
                                }`}
                              >
                                {rank}
                              </span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-[12px] leading-[16px] text-[#1A1A1A] line-clamp-2 font-normal">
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

                    {rightEntries.slice(3).map(({ product: p, renderKey }) => (
                      <ProductCard key={renderKey} product={p} variant="waterfall" />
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

      {/* Fixed Bottom Shell (Full width on mobile via .app-fixed-bar) */}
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
