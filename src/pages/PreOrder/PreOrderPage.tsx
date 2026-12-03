import React, { useEffect, useRef, useState } from 'react';
import {
  ASSETS,
  DELIVERY_ADDRESSES,
  PICKUP_STORES,
  PRODUCTS,
  getRealisticSoldText,
} from '../../data/catalog';
import { useAppStore } from '../../store/useAppStore';
import { useI18n } from '../../i18n/mpTc';
import { AppTabBar } from '../../components/shared/AppTabBar';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { DeliveryTickerButton } from '../../components/shared/DeliveryTickerButton';
import { PriceBlock } from '../../components/shared/PriceBlock';
import { ProductAddControl } from '../../components/shared/ProductAddControl';
import { ProductCard } from '../../components/shared/ProductCard';
import { ThresholdProgressBar } from '../../components/shared/ThresholdProgressBar';

const PREORDER_CATEGORIES = [
  { id: 'cheese', label: 'Cheese', image: ASSETS.eminaCheese, query: 'Cheese' },
  { id: 'fruit', label: 'Fruit Picks', image: ASSETS.fujiApple, query: 'Fruit' },
  { id: 'meat', label: 'Meat Lover', image: ASSETS.beef, query: 'Beef' },
  { id: 'cheers', label: 'Cheers', image: ASSETS.wineBin180, query: 'Wine' },
  { id: 'veg', label: 'Vegetables', image: ASSETS.kiwi, query: 'Kiwi' },
];

export const PreOrderPage: React.FC = () => {
  const goBack = useAppStore((s) => s.goBack);
  const navigate = useAppStore((s) => s.navigate);
  const submitSearch = useAppStore((s) => s.submitSearch);
  const fulfillmentMode = useAppStore((s) => s.fulfillmentMode);
  const selectedAddressId = useAppStore((s) => s.selectedAddressId);
  const selectedStoreId = useAppStore((s) => s.selectedStoreId);
  const openFulfillmentSheet = useAppStore((s) => s.openFulfillmentSheet);
  const { isMp, isTc, t } = useI18n();

  const [feedPages, setFeedPages] = useState(2);
  const feedSentinelRef = useRef<HTMLDivElement>(null);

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

  const isDelivery = fulfillmentMode === 'delivery';
  const currentAddr =
    DELIVERY_ADDRESSES.find((a) => a.id === selectedAddressId) ?? DELIVERY_ADDRESSES[0];
  const currentStore =
    PICKUP_STORES.find((s) => s.id === selectedStoreId) ?? PICKUP_STORES[0];
  const navLocation = isDelivery
    ? `to ${currentAddr.shortNavLabel}`
    : `· ${currentStore.shortNavLabel}`;

  const topPickProduct = PRODUCTS.find((p) => p.id === 'zespri-kiwi') ?? PRODUCTS[0];
  const meatProducts = [
    PRODUCTS.find((p) => p.id === 'us-beef-blade')!,
    PRODUCTS.find((p) => p.id === 'ferrarini-ham')!,
    PRODUCTS.find((p) => p.id === 'belena-shiraz')!,
    PRODUCTS.find((p) => p.id === 'emina-cheese')!,
  ].filter(Boolean);
  const deliProducts = [
    PRODUCTS.find((p) => p.id === 'emina-cheese')!,
    PRODUCTS.find((p) => p.id === 'ferrarini-ham')!,
  ].filter(Boolean);
  const buyAgainBase = [
    'belena-shiraz',
    'fuji-apple',
    'us-beef-blade',
    'bin-180-wine',
    'zespri-kiwi',
    'jumbo-blueberry',
  ]
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter((p): p is (typeof PRODUCTS)[number] => Boolean(p));

  const expandedFeed = Array.from({ length: feedPages }, (_, pageIdx) =>
    buyAgainBase.map((p, idx) => ({
      product: p,
      renderKey: `po-feed-p${pageIdx}-i${idx}-${p.id}`,
    }))
  ).flat();

  return (
    <div className="min-h-dvh bg-canvas pb-[136px]">
      {/* 1. Hero Header — Peach Coral on WE, Deep Heritage Green gradient on MP */}
      <section
        className="w-full pb-[14px] overflow-hidden"
        style={{
          background: isMp
            ? 'linear-gradient(180deg, var(--color-brand-primary) 0%, var(--color-brand-400) 64%, var(--color-surface-canvas) 100%)'
            : 'linear-gradient(180deg, #FFC4AE 0%, #FFD6C6 68%, #F7F7F7 100%)',
        }}
      >
        <header className="sticky top-0 z-30 pt-[env(safe-area-inset-top)] px-[12px] py-[6px] flex items-center gap-[6px]">
          <button
            type="button"
            onClick={goBack}
            aria-label={t('Back')}
            className="w-[36px] h-[36px] flex items-center justify-center shrink-0 active:opacity-70"
          >
            <BrandIcon
              name="chevron-left"
              size={28}
              color={isMp ? '#FFFFFF' : '#1A1A1A'}
            />
          </button>

          <div className="flex-1 min-w-0 flex flex-col">
            <div className="flex items-baseline gap-[6px]">
              {isMp ? (
                <span className="text-[18px] leading-[22px] font-semibold text-white font-heading">
                  {t('Fresh pre-order')}
                </span>
              ) : (
                <span className="text-[19px] leading-[22px] font-extrabold tracking-tight">
                  <span className="text-brand">3</span>
                  <span className="text-[#4A2B1B]">hree</span>
                  <span className="text-brand">sixty</span>
                </span>
              )}
              <span
                className={`text-[10px] leading-[14px] font-semibold px-[6px] py-[1px] ${
                  isMp
                    ? 'bg-white/15 text-white border border-white/25'
                    : 'rounded-full bg-white/70 text-[#4A2B1B]'
                }`}
              >
                {t('Pre-Order')}
              </span>
            </div>
            <DeliveryTickerButton
              onClick={openFulfillmentSheet}
              isDelivery={isDelivery}
              iconName={isDelivery ? 'truck' : 'cnc-bag'}
              iconColor={isMp ? '#FFFFFF' : '#1A1A1A'}
              modeLabel={isDelivery ? t('Delivery') : t('Click & Collect')}
              locationLabel={t(navLocation)}
              earliestPrefix={isTc ? '最快' : 'Earliest'}
              earliestVerb={isDelivery ? t('delivery time') : t('pick-up time')}
              earliestTime={t('15 Jun 18:00')}
              className={`max-w-full ${isMp ? '[&_span]:!text-white/95' : ''}`}
            />
          </div>
        </header>

        {/* Search Bar */}
        <div className="px-[8px] pt-[6px]">
          <button
            type="button"
            onClick={() => navigate('search')}
            className="w-full h-[38px] bg-card rounded-input pl-[10px] pr-[3px] flex items-center gap-[8px] shadow-[0_1px_4px_rgba(0,0,0,0.06)]"
          >
            <BrandIcon name="search" size={16} color="#1A1A1A" />
            <span className="text-[14px] leading-[20px] text-[#858585]">
              {t('Coca-Cola')}
            </span>
            <span
              className="text-[12px] leading-[16px] px-[6px] py-[1px] rounded-sm-token"
              style={{
                backgroundColor: 'var(--color-promo-bg)',
                color: 'var(--color-promo-fg)',
              }}
            >
              {t('50% Off')}
            </span>
            <div className="flex-1" />
            <BrandIcon name="qr-scan" size={22} color="#1A1A1A" className="mr-0.5" />
            <span className="h-[32px] px-[14px] rounded-sm-token bg-brand-50 text-brand text-[12px] leading-[16px] font-semibold inline-flex items-center justify-center">
              {t('Search')}
            </span>
          </button>
        </div>

        {/* Hero Banner */}
        <div className="px-[8px] pt-[10px]">
          <div
            onClick={() => submitSearch('Fresh')}
            className="relative h-[126px] rounded-lg-token overflow-hidden cursor-pointer shadow-[0_2px_10px_rgba(0,0,0,0.08)] bg-[#2A1812]"
          >
            <img
              src="/assets/figma/categories/cat-banner.png"
              alt="Fresh Pre-Order Picks"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#1F120D]/80 via-[#1F120D]/35 to-transparent p-[14px] flex flex-col justify-center">
              <span
                className="text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--color-accent-gold)' }}
              >
                {t('Fresh Air-Flown Pre-Order')}
              </span>
              <p className="text-[18px] leading-[22px] font-bold text-white font-heading mt-0.5 max-w-[220px]">
                {t('Seasonal Gourmet & Fine Picks')}
              </p>
            </div>
            <span className="absolute bottom-[8px] right-[10px] h-[20px] px-[8px] rounded-full bg-black/55 text-white text-[10px] leading-[14px] font-medium inline-flex items-center justify-center">
              1/10
            </span>
          </div>
        </div>
      </section>

      <div className={`space-y-[10px] ${isMp ? 'px-0' : 'px-[8px]'}`}>
        {/* 2. 5 Circular Category Icons Row */}
        <section className="bg-card rounded-lg-token px-[6px] py-[12px] grid grid-cols-5 gap-[4px]">
          {PREORDER_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => submitSearch(cat.query)}
              className="flex flex-col items-center gap-[6px] active:scale-95 transition-transform"
            >
              <div className="w-[54px] h-[54px] rounded-full bg-brand-50 border border-subtle p-[6px] flex items-center justify-center overflow-hidden">
                <img src={cat.image} alt={cat.label} className="w-full h-full object-contain" />
              </div>
              <span className="text-[11px] leading-[14px] font-medium text-[#1A1A1A] text-center line-clamp-2">
                {t(cat.label)}
              </span>
            </button>
          ))}
        </section>

        {/* 3. Floor 1: Top Fruit Picks */}
        <section className="bg-card rounded-lg-token overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <div
            className="h-[58px] px-[14px] flex items-center justify-between relative overflow-hidden"
            style={{
              background: isMp
                ? 'linear-gradient(95deg, var(--color-brand-100) 0%, var(--color-brand-50) 100%)'
                : 'linear-gradient(95deg, #FCE0AC 0%, #FDECC9 58%, #FAD491 100%)',
            }}
          >
            <h2 className="text-[16px] leading-[22px] font-bold text-heading font-heading z-10">
              {t('Top Fruit Picks')}
            </h2>
            <div className="flex items-center gap-[4px] z-10">
              <img src={ASSETS.fujiApple} alt="" className="w-[46px] h-[46px] object-contain mix-blend-multiply" />
              <img src={ASSETS.blueberry} alt="" className="w-[42px] h-[42px] object-contain mix-blend-multiply" />
              <img src={ASSETS.kiwi} alt="" className="w-[38px] h-[38px] object-contain mix-blend-multiply" />
            </div>
          </div>

          <div
            onClick={() => navigate('pdp', topPickProduct.id)}
            className="p-[12px] flex items-start gap-[10px] cursor-pointer active:bg-[#FAFAFA]"
          >
            <div className="w-[96px] h-[96px] rounded-card bg-[#FAFAFA] p-1 flex items-center justify-center shrink-0 overflow-hidden">
              <img
                src={topPickProduct.image}
                alt={topPickProduct.name}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex-1 min-w-0 min-h-[96px] flex flex-col justify-between gap-[6px]">
              <div className="space-y-[3px]">
                <p className="text-[14px] leading-[19px] font-normal text-[#1A1A1A] line-clamp-2">
                  {t(topPickProduct.name)}
                </p>
                <p className="text-[11px] leading-[15px] text-[#666666]">
                  ★ 4.8 (1,932) · {t(getRealisticSoldText(topPickProduct.id))}
                  {isTc ? '（近30日）' : ' in 30 days'}
                </p>
              </div>
              <div className="min-h-[32px] flex items-center justify-between gap-[8px]">
                <div className="py-[4px]">
                  <PriceBlock
                    price={topPickProduct.price}
                    originalPrice={topPickProduct.originalPrice}
                    size="md"
                  />
                </div>
                <ProductAddControl productId={topPickProduct.id} size="sm" />
              </div>
            </div>
          </div>
        </section>

        {/* 4. Floor 2: Meat */}
        <section className="bg-card rounded-lg-token overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <div
            className="h-[58px] px-[14px] flex items-center justify-between relative overflow-hidden"
            style={{
              background: isMp
                ? 'linear-gradient(95deg, #EFEBE3 0%, #F7F5F0 100%)'
                : 'linear-gradient(95deg, #F6CFC7 0%, #FBE4DF 58%, #F0B6AA 100%)',
            }}
          >
            <h2 className="text-[16px] leading-[22px] font-bold text-heading font-heading z-10">
              {t('Meat')}
            </h2>
            <img src={ASSETS.beef} alt="" className="w-[54px] h-[48px] object-contain z-10 mix-blend-multiply" />
          </div>

          <div className="p-[10px] flex gap-[8px] overflow-x-auto no-scrollbar">
            {meatProducts.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                variant="compact"
                className="w-[134px] shrink-0 border border-subtle"
              />
            ))}
          </div>
        </section>

        {/* 5. Floor 3: Delicatessen */}
        <section className="bg-card rounded-lg-token overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <div
            className="h-[58px] px-[14px] flex items-center justify-between relative overflow-hidden"
            style={{
              background: isMp
                ? 'linear-gradient(95deg, #EAE6DD 0%, #F7F5F0 100%)'
                : 'linear-gradient(95deg, #F5DFC8 0%, #FAF0E4 58%, #EED0B0 100%)',
            }}
          >
            <h2 className="text-[16px] leading-[22px] font-bold text-heading font-heading z-10">
              {t('Delicatessen')}
            </h2>
            <div className="flex items-center gap-[4px] z-10">
              <img src={ASSETS.eminaCheese} alt="" className="w-[46px] h-[46px] object-contain mix-blend-multiply" />
              <img src={ASSETS.ferrariniHam} alt="" className="w-[46px] h-[46px] object-contain mix-blend-multiply" />
            </div>
          </div>

          <div className="px-[12px] divide-y divide-[#F0F0F0]">
            {deliProducts.map((item) => (
              <div
                key={item.id}
                onClick={() => navigate('pdp', item.id)}
                className="py-[10px] flex items-start gap-[10px] cursor-pointer active:bg-[#FAFAFA]"
              >
                <div className="w-[80px] h-[80px] rounded-sm-token bg-white flex items-center justify-center shrink-0 overflow-hidden">
                  <img src={item.image} alt={item.name} className="w-full h-full object-contain" />
                </div>
                <div className="flex-1 min-w-0 min-h-[84px] flex flex-col justify-between gap-[4px]">
                  <div>
                    <p className="text-[14px] leading-[19px] font-normal text-[#1A1A1A] line-clamp-2">
                      {t(item.name)}
                    </p>
                    <p className="text-[11px] leading-[15px] text-[#666666] mt-[2px]">
                      {t(getRealisticSoldText(item.id))}
                    </p>
                  </div>
                  <div className="min-h-[32px] flex items-center justify-between gap-[8px]">
                    <div className="py-[4px]">
                      <PriceBlock
                        price={item.price}
                        originalPrice={item.originalPrice}
                        size="sm"
                      />
                    </div>
                    <ProductAddControl productId={item.id} size="sm" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 6. Buy Again — 2-Column Infinite Adaptive Waterfall */}
        <section className={`pt-[4px] ${isMp ? 'px-[8px]' : ''}`}>
          <div className="px-[4px] pb-[8px] flex items-center justify-between">
            <h2 className="text-[16px] leading-[24px] font-bold text-heading font-heading">
              {t('Buy Again')}
            </h2>
            <button
              type="button"
              onClick={() => submitSearch('Fresh')}
              className="inline-flex items-center gap-[2px] text-[12px] leading-[16px] font-medium text-[#666666]"
            >
              <span>{t('See all')}</span>
              <BrandIcon name="chevron-right" size={14} color="#666666" />
            </button>
          </div>

          <div className="flex gap-[8px] items-start">
            <div className="flex-1 min-w-0 flex flex-col gap-[8px]">
              {expandedFeed
                .filter((_, idx) => idx % 2 === 0)
                .map(({ product, renderKey }) => (
                  <ProductCard key={renderKey} product={product} variant="waterfall" />
                ))}
            </div>
            <div className="flex-1 min-w-0 flex flex-col gap-[8px]">
              {expandedFeed
                .filter((_, idx) => idx % 2 === 1)
                .map(({ product, renderKey }) => (
                  <ProductCard key={renderKey} product={product} variant="waterfall" />
                ))}
            </div>
          </div>
          <div ref={feedSentinelRef} className="py-4 text-center text-[11px] text-[#858585]">
            {t('Loading more pre-order picks…')}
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
