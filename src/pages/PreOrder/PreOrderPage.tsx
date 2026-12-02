import React, { useEffect, useRef, useState } from 'react';
import {
  ASSETS,
  DELIVERY_ADDRESSES,
  ICONS,
  PICKUP_STORES,
  PRODUCTS,
  getRealisticSoldText,
} from '../../data/catalog';
import { useAppStore } from '../../store/useAppStore';
import { AppTabBar } from '../../components/shared/AppTabBar';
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
    <div className="min-h-dvh bg-[#F7F7F7] pb-[136px]">
      {/* 1. Peach-Coral Hero Header (Figma 7784:87831) */}
      <section
        className="w-full pb-[14px] overflow-hidden"
        style={{
          background: 'linear-gradient(180deg, #FFC4AE 0%, #FFD6C6 68%, #F7F7F7 100%)',
        }}
      >
        {/* Navigation Row (48px) */}
        <header className="sticky top-0 z-30 pt-[env(safe-area-inset-top)] px-[12px] py-[6px] flex items-center gap-[6px]">
          <button
            type="button"
            onClick={goBack}
            aria-label="Back"
            className="w-[36px] h-[36px] flex items-center justify-center shrink-0 active:opacity-70"
          >
            <img src={ICONS.chevronLeft} alt="" className="w-[28px] h-[28px] object-contain" />
          </button>

          <div className="flex-1 min-w-0 flex flex-col">
            <div className="flex items-baseline gap-[6px]">
              <span className="text-[19px] leading-[22px] font-extrabold tracking-tight">
                <span className="text-[#E40032]">3</span>
                <span className="text-[#4A2B1B]">hree</span>
                <span className="text-[#E40032]">sixty</span>
              </span>
              <span className="text-[10px] leading-[14px] font-semibold px-[6px] py-[1px] rounded-full bg-white/70 text-[#4A2B1B]">
                Pre-Order
              </span>
            </div>
            <DeliveryTickerButton
              onClick={openFulfillmentSheet}
              isDelivery={isDelivery}
              iconSrc={isDelivery ? ICONS.truck : ICONS.cncBag}
              iconColor="#1A1A1A"
              modeLabel={isDelivery ? 'Delivery' : 'Click & Collect'}
              locationLabel={navLocation}
              earliestPrefix="Earliest"
              earliestVerb={isDelivery ? 'delivery time' : 'pick-up time'}
              earliestTime="15 Jun 18:00"
              className="max-w-full"
            />
          </div>
        </header>

        {/* Search Bar (Figma 7784:87844) */}
        <div className="px-[8px] pt-[6px]">
          <button
            type="button"
            onClick={() => navigate('search')}
            className="w-full h-[38px] bg-white rounded-[8px] pl-[10px] pr-[3px] flex items-center gap-[8px] shadow-[0_1px_4px_rgba(0,0,0,0.06)]"
          >
            <img src={ICONS.search} alt="" className="w-[16px] h-[16px] object-contain shrink-0" />
            <span className="text-[14px] leading-[20px] text-[#858585]">Coca-Cola</span>
            <span className="bg-[#FFEC99] text-[#1A1A1A] text-[12px] leading-[16px] px-[6px] py-[1px] rounded-[4px]">
              50% Off
            </span>
            <div className="flex-1" />
            <img src={ICONS.qrScan} alt="" className="w-[22px] h-[22px] object-contain shrink-0 mr-0.5" />
            <span className="h-[32px] px-[14px] rounded-[6px] bg-[#FFF8F8] text-[#E40032] text-[12px] leading-[16px] font-semibold inline-flex items-center justify-center">
              Search
            </span>
          </button>
        </div>

        {/* Hero Banner Carousel (Figma 7784:87845 — 126px clean widescreen banner) */}
        <div className="px-[8px] pt-[10px]">
          <div
            onClick={() => submitSearch('Fresh')}
            className="relative h-[126px] rounded-[12px] overflow-hidden cursor-pointer shadow-[0_2px_10px_rgba(0,0,0,0.08)] bg-[#2A1812]"
          >
            <img
              src="/assets/figma/categories/cat-banner.png"
              alt="Fresh Pre-Order Picks"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#1F120D]/80 via-[#1F120D]/35 to-transparent p-[14px] flex flex-col justify-center">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#FFEC99]">
                Fresh Air-Flown Pre-Order
              </span>
              <p className="text-[18px] leading-[22px] font-bold text-white mt-0.5 max-w-[210px]">
                Seasonal Gourmet &amp; Fine Picks
              </p>
            </div>
            <span className="absolute bottom-[8px] right-[10px] h-[20px] px-[8px] rounded-full bg-black/55 text-white text-[10px] leading-[14px] font-medium inline-flex items-center justify-center">
              1/10
            </span>
          </div>
        </div>
      </section>

      <div className="px-[8px] space-y-[10px]">
        {/* 2. 5 Circular Category Icons Row (Figma 7784:87869) */}
        <section className="bg-white rounded-[12px] px-[6px] py-[12px] grid grid-cols-5 gap-[4px]">
          {PREORDER_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => submitSearch(cat.query)}
              className="flex flex-col items-center gap-[6px] active:scale-95 transition-transform"
            >
              <div className="w-[54px] h-[54px] rounded-full bg-[#FFF7F3] border border-[#F3EAE5] p-[6px] flex items-center justify-center overflow-hidden">
                <img src={cat.image} alt={cat.label} className="w-full h-full object-contain" />
              </div>
              <span className="text-[11px] leading-[14px] font-medium text-[#1A1A1A] text-center line-clamp-2">
                {cat.label}
              </span>
            </button>
          ))}
        </section>

        {/* 3. Floor 1: Top Fruit Picks (Figma 7784:87870) */}
        <section className="bg-white rounded-[12px] overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <div
            className="h-[58px] px-[14px] flex items-center justify-between relative overflow-hidden"
            style={{
              background: 'linear-gradient(95deg, #FCE0AC 0%, #FDECC9 58%, #FAD491 100%)',
            }}
          >
            <h2 className="text-[16px] leading-[22px] font-bold text-[#3D240B] z-10">
              Top Fruit Picks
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
            <div className="w-[96px] h-[96px] rounded-[8px] bg-[#FAFAFA] p-1 flex items-center justify-center shrink-0 overflow-hidden">
              <img
                src={topPickProduct.image}
                alt={topPickProduct.name}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex-1 min-w-0 min-h-[96px] flex flex-col justify-between gap-[6px]">
              <div className="space-y-[3px]">
                <p className="text-[14px] leading-[19px] font-normal text-[#1A1A1A] line-clamp-2">
                  {topPickProduct.name}
                </p>
                <p className="text-[11px] leading-[15px] text-[#666666]">
                  ★ 4.8 (1,932) · {getRealisticSoldText(topPickProduct.id)} in 30 days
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

        {/* 4. Floor 2: Meat (Figma 7784:87891 — horizontal fixed-height floor cards) */}
        <section className="bg-white rounded-[12px] overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <div
            className="h-[58px] px-[14px] flex items-center justify-between relative overflow-hidden"
            style={{
              background: 'linear-gradient(95deg, #F6CFC7 0%, #FBE4DF 58%, #F0B6AA 100%)',
            }}
          >
            <h2 className="text-[16px] leading-[22px] font-bold text-[#4A1C13] z-10">Meat</h2>
            <img src={ASSETS.beef} alt="" className="w-[54px] h-[48px] object-contain z-10 mix-blend-multiply" />
          </div>

          <div className="p-[10px] flex gap-[8px] overflow-x-auto no-scrollbar">
            {meatProducts.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                variant="compact"
                className="w-[134px] shrink-0 border border-[#F2F2F2]"
              />
            ))}
          </div>
        </section>

        {/* 5. Floor 3: Delicatessen (Figma 7784:87901 — 2 stacked horizontal list cards) */}
        <section className="bg-white rounded-[12px] overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <div
            className="h-[58px] px-[14px] flex items-center justify-between relative overflow-hidden"
            style={{
              background: 'linear-gradient(95deg, #F5DFC8 0%, #FAF0E4 58%, #EED0B0 100%)',
            }}
          >
            <h2 className="text-[16px] leading-[22px] font-bold text-[#4A2C12] z-10">
              Delicatessen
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
                <div className="w-[80px] h-[80px] rounded-[6px] bg-white flex items-center justify-center shrink-0 overflow-hidden">
                  <img src={item.image} alt={item.name} className="w-full h-full object-contain" />
                </div>
                <div className="flex-1 min-w-0 min-h-[84px] flex flex-col justify-between gap-[4px]">
                  <div>
                    <p className="text-[14px] leading-[19px] font-normal text-[#1A1A1A] line-clamp-2">
                      {item.name}
                    </p>
                    <p className="text-[11px] leading-[15px] text-[#666666] mt-[2px]">
                      {getRealisticSoldText(item.id)}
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

        {/* 6. Buy Again — 2-Column Infinite Adaptive Waterfall (Figma 7784:87948) */}
        <section className="pt-[4px]">
          <div className="px-[4px] pb-[8px] flex items-center justify-between">
            <h2 className="text-[16px] leading-[24px] font-bold text-[#1A1A1A]">Buy Again</h2>
            <button
              type="button"
              onClick={() => submitSearch('Fresh')}
              className="inline-flex items-center gap-[2px] text-[12px] leading-[16px] font-medium text-[#666666]"
            >
              <span>See all</span>
              <img src={ICONS.chevronRight} alt="" className="w-[14px] h-[14px] object-contain" />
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
            Loading more pre-order picks…
          </div>
        </section>
      </div>

      {/* Fixed Bottom Shell (Figma 7784:87951) */}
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
