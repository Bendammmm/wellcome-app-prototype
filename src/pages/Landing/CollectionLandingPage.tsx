import React, { useMemo, useState } from 'react';
import { ICONS, PRODUCTS } from '../../data/catalog';
import { useI18n } from '../../i18n/mpTc';
import { getTotalCartCount, useAppStore } from '../../store/useAppStore';
import type { CollectionLandingId } from '../../types';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { CartCountBadge } from '../../components/shared/CartCountBadge';
import { CountdownTimer } from '../../components/shared/CountdownTimer';
import { FilterPill } from '../../components/shared/FilterPill';
import { ProductCard } from '../../components/shared/ProductCard';
import { ThresholdProgressBar } from '../../components/shared/ThresholdProgressBar';

const TOP_SALES_CATS = [
  'All',
  'Fruit & Vegetable',
  'Meat & Seafood',
  'Beer',
  'Champagne',
] as const;

type TopSalesCat = (typeof TOP_SALES_CATS)[number];

const COLLECTION_META: Record<
  CollectionLandingId,
  { en: string; tc: string; productIds: string[] }
> = {
  recommended: {
    en: 'Recommended for you',
    tc: '為你推薦',
    productIds: [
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
      'ryusei-junmai-sake',
      'mizkan-yuzu-vinegar',
      'arataki-manuka-honey',
      'aus-hass-avocado',
    ],
  },
  'flash-deals': {
    en: 'Flash Deals',
    tc: '限時閃購',
    productIds: [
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
      'belena-shiraz',
      'jumbo-blueberry',
    ],
  },
  'todays-deal': {
    en: "Today's deal",
    tc: '今日激筍',
    productIds: [
      'ryusei-junmai-sake',
      'atlantic-salmon',
      'mizkan-yuzu-vinegar',
      'ruinart-blanc-de-blancs',
      'aultmore-12yo-whisky',
      'whispering-angel-rose',
      'ferrarini-ham',
      'amaou-strawberries',
      'nagano-shine-muscat-600g',
      'tasmania-cherry-2kg',
    ],
  },
  new: {
    en: 'New',
    tc: '新品上市',
    productIds: [
      'ferrarini-ham',
      'flash-tea',
      'bin-180-wine',
      'amaou-strawberries',
      'shine-muscat-grapes',
      'aus-hass-avocado',
      'ryusei-junmai-sake',
      'mizkan-yuzu-vinegar',
      'arataki-manuka-honey',
      'tasmania-cherry-2kg',
    ],
  },
  signature: {
    en: 'Signature',
    tc: '精選招牌',
    productIds: [
      'pakfook-soya-milk',
      'flash-orange',
      'jumbo-blueberry',
      'wagyu-ribeye-200g',
      'belena-shiraz',
      'ruinart-rose-champagne',
      'atlantic-salmon',
      'emina-cheese',
      'golden-elephant-rice-8kg',
      'whispering-angel-rose',
    ],
  },
  'buy-again': {
    en: 'Buy Again',
    tc: '再次購買',
    productIds: [
      'zespri-kiwi',
      'meadows-full-cream-milk',
      'us-beef-blade',
      'belena-shiraz',
      'nissin-bowl',
      'fuji-apple',
      'jumbo-blueberry',
      'pakfook-soya-milk',
      'wanchai-ferry-dumplings',
      'emina-cheese',
    ],
  },
  'top-sales': {
    en: 'Top Sales',
    tc: '熱賣榜',
    productIds: [
      'fuji-apple',
      'zespri-kiwi',
      'jumbo-blueberry',
      'us-beef-blade',
      'atlantic-salmon',
      'wagyu-ribeye-200g',
      'bin-180-wine',
      'belena-shiraz',
      'whispering-angel-rose',
      'ruinart-rose-champagne',
      'bouchard-meursault-white',
      'nissin-bowl',
    ],
  },
};

export const CollectionLandingPage: React.FC = () => {
  const goBack = useAppStore((s) => s.goBack);
  const navigate = useAppStore((s) => s.navigate);
  const activeCollectionId = useAppStore((s) => s.activeCollectionId);
  const orders = useAppStore((s) => s.orders);
  const cartItems = useAppStore((s) => s.cartItems);
  const { isMp, isTc, t } = useI18n();

  const [topSalesCat, setTopSalesCat] = useState<TopSalesCat>('All');

  const meta = COLLECTION_META[activeCollectionId] ?? COLLECTION_META.recommended;
  const cartCount = getTotalCartCount(cartItems);

  const products = useMemo(() => {
    if (activeCollectionId === 'top-sales') {
      if (topSalesCat === 'All') {
        return PRODUCTS.filter((p) => !p.isFlashDeal);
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
          'ruinart-blanc-de-blancs',
          'whispering-angel-rose',
          'bouchard-meursault-white',
          'belena-shiraz',
        ];
        return champIds
          .map((id) => PRODUCTS.find((p) => p.id === id))
          .filter((p): p is (typeof PRODUCTS)[number] => Boolean(p));
      }
      return PRODUCTS.filter((p) => !p.isFlashDeal && p.category === topSalesCat);
    }

    if (activeCollectionId === 'buy-again') {
      const seen = new Set<string>();
      const list: (typeof PRODUCTS)[number][] = [];
      for (const order of orders) {
        for (const li of order.lineItems) {
          if (!seen.has(li.productId)) {
            const found = PRODUCTS.find((p) => p.id === li.productId);
            if (found) {
              seen.add(found.id);
              list.push(found);
            }
          }
        }
      }
      for (const id of meta.productIds) {
        if (!seen.has(id)) {
          const found = PRODUCTS.find((p) => p.id === id);
          if (found) {
            seen.add(found.id);
            list.push(found);
          }
        }
      }
      return list;
    }

    const mapped = meta.productIds
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter((p): p is (typeof PRODUCTS)[number] => Boolean(p));

    return mapped.length > 0 ? mapped : PRODUCTS.slice(0, 12);
  }, [activeCollectionId, meta.productIds, orders, topSalesCat]);

  const leftItems = products.filter((_, idx) => idx % 2 === 0);
  const rightItems = products.filter((_, idx) => idx % 2 === 1);

  return (
    <div className="min-h-dvh bg-canvas pb-[84px]">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 bg-card border-b border-subtle pt-[env(safe-area-inset-top)]">
        <div className="h-[48px] px-[12px] flex items-center gap-[8px]">
          <button
            type="button"
            onClick={goBack}
            aria-label={t('Back')}
            className="w-[36px] h-[36px] -ml-[4px] flex items-center justify-center shrink-0 active:opacity-70"
          >
            <BrandIcon name="chevron-left" size={24} color="#1A1A1A" />
          </button>

          <h1 className="flex-1 text-center text-[16px] leading-[24px] font-bold app-nav-title text-heading truncate">
            {isTc ? meta.tc : meta.en}
          </h1>

          <button
            type="button"
            onClick={() => navigate('cart')}
            aria-label={t('Cart')}
            data-cart-target="true"
            className="relative w-[36px] h-[36px] flex items-center justify-center shrink-0 active:opacity-75"
          >
            <BrandIcon name="tab-cart" size={24} color="#1A1A1A" />
            <CartCountBadge
              count={cartCount}
              className="absolute -top-[1px] -right-[1px]"
            />
          </button>
        </div>

        {/* Top Sales Category FilterPill Bar */}
        {activeCollectionId === 'top-sales' && (
          <div className="px-[12px] py-[8px] flex gap-[8px] overflow-x-auto no-scrollbar bg-card border-t border-subtle">
            {TOP_SALES_CATS.map((cat) => (
              <FilterPill
                key={cat}
                label={cat === 'Champagne' && isTc ? '香檳' : cat}
                selected={topSalesCat === cat}
                onClick={() => setTopSalesCat(cat)}
              />
            ))}
          </div>
        )}
      </header>

      {/* Flash Deals Simple Banner */}
      {activeCollectionId === 'flash-deals' && (
        <div
          className={`mx-[8px] mt-[8px] px-[12px] py-[10px] flex items-center justify-between ${
            isMp ? 'rounded-none' : 'rounded-[12px]'
          }`}
          style={{
            backgroundImage:
              'linear-gradient(73.45deg, #F5DF7E 1.3%, #FFF0AD 70%, #FFB001 107%)',
          }}
        >
          <div className="inline-flex items-center gap-[6px] text-[15px] leading-[20px] font-bold text-black">
            <span aria-hidden="true">🔥</span>
            <span>{isTc ? '限時閃購 · 搶完即止' : 'Limited-Time Flash Deals'}</span>
            <img
              src={ICONS.flashSpark}
              alt=""
              className="w-[14px] h-[14px] object-contain"
            />
          </div>
          <CountdownTimer initialSeconds={29 * 60 + 59} />
        </div>
      )}

      {/* 2-Column Waterfall Grid */}
      <div className="px-[8px] pt-[8px]">
        <div className="flex gap-[8px] items-start">
          <div className="flex-1 min-w-0 flex flex-col gap-[8px]">
            {leftItems.map((p, idx) => (
              <ProductCard
                key={`col-l-${activeCollectionId}-${p.id}-${idx}`}
                product={p}
                variant="waterfall"
                showNewBadge={activeCollectionId === 'new' && idx === 0 && !p.badge}
              />
            ))}
          </div>
          <div className="flex-1 min-w-0 flex flex-col gap-[8px]">
            {rightItems.map((p, idx) => (
              <ProductCard
                key={`col-r-${activeCollectionId}-${p.id}-${idx}`}
                product={p}
                variant="waterfall"
                showNewBadge={activeCollectionId === 'new' && idx === 0 && !p.badge}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Compact Threshold Bar (Secondary Page — no TabBar) */}
      <div className="app-fixed-bar bottom-0 z-30 shadow-[0_-2px_8px_rgba(0,0,0,0.08)]">
        <ThresholdProgressBar
          variant="compact"
          onClick={() => navigate('smart-tips')}
        />
      </div>
    </div>
  );
};
