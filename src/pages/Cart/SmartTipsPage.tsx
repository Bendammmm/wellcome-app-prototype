import React, { useMemo, useState } from 'react';
import { PRODUCTS } from '../../data/catalog';
import {
  PROMO_RULES,
  evaluateCartPromotions,
  getParticipatingProducts,
} from '../../data/promotions';
import {
  computePricingSummary,
  getTotalCartCount,
  useAppStore,
} from '../../store/useAppStore';
import { useI18n } from '../../i18n/mpTc';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { FilterPill } from '../../components/shared/FilterPill';
import { PriceBlock } from '../../components/shared/PriceBlock';
import { ProductCard } from '../../components/shared/ProductCard';
import { PromoTag } from '../../components/shared/PromoTag';
import { ThresholdProgressBar } from '../../components/shared/ThresholdProgressBar';

type PriceRange = 'all' | 'gap' | 'under20' | '20to60' | '60to100' | 'over100';
type SortKey = 'relevance' | 'sales' | 'price_asc' | 'price_desc';

const RANGE_OPTIONS: { id: Exclude<PriceRange, 'gap'>; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'under20', label: 'below $20' },
  { id: '20to60', label: '$20-$60' },
  { id: '60to100', label: '$60-$100' },
  { id: 'over100', label: 'above $100' },
];

export const SmartTipsPage: React.FC = () => {
  const goBack = useAppStore((s) => s.goBack);
  const navigate = useAppStore((s) => s.navigate);
  const history = useAppStore((s) => s.history);
  const cartItems = useAppStore((s) => s.cartItems);
  const fulfillmentMode = useAppStore((s) => s.fulfillmentMode);
  const promoCodeDiscount = useAppStore((s) => s.promoCodeDiscount);
  const activePromoGroupFilter = useAppStore((s) => s.activePromoGroupFilter);
  const setActivePromoGroupFilter = useAppStore(
    (s) => s.setActivePromoGroupFilter
  );

  const cartCount = getTotalCartCount(cartItems);
  const { isMp, isTc, t } = useI18n();

  const [range, setRange] = useState<PriceRange>('all');
  const [sort, setSort] = useState<SortKey>('relevance');

  const pricing = useMemo(
    () => computePricingSummary(cartItems, fulfillmentMode, promoCodeDiscount),
    [cartItems, fulfillmentMode, promoCodeDiscount]
  );

  const promoEval = useMemo(
    () => pricing.promoEvaluation ?? evaluateCartPromotions(cartItems),
    [pricing.promoEvaluation, cartItems]
  );

  const activeRule = activePromoGroupFilter
    ? PROMO_RULES[activePromoGroupFilter]
    : null;

  const activePromoProgress = useMemo(() => {
    if (!activePromoGroupFilter || !activeRule) return null;
    const matchingGroups = promoEval.groups.filter(
      (g) => g.promoGroupId === activePromoGroupFilter
    );
    const selectedQty = matchingGroups.reduce((sum, g) => sum + g.selectedQty, 0);
    const savedAmount = Number(
      matchingGroups.reduce((sum, g) => sum + g.savedAmount, 0).toFixed(2)
    );
    const met = matchingGroups.some((g) => g.met);
    const shortfallQty = met ? 0 : Math.max(1, activeRule.minQty - selectedQty);
    return {
      selectedQty,
      savedAmount,
      met,
      shortfallQty,
    };
  }, [activePromoGroupFilter, activeRule, promoEval.groups]);

  const isDelivery = fulfillmentMode === 'delivery';
  const toMin = Math.max(
    0,
    Math.ceil(pricing.config.minOrder - pricing.subtotalAfterPromo)
  );
  const toFree = Math.max(
    0,
    Math.ceil(pricing.config.freeFeeAt - pricing.subtotalAfterPromo)
  );
  const toMax = Math.max(
    0,
    Math.ceil(pricing.config.bonusRewardAt - pricing.subtotalAfterPromo)
  );

  const targetGapAmount = !pricing.meetsMinimum
    ? toMin
    : !pricing.hasFreeDelivery
      ? toFree
      : !pricing.hasMaxReward
        ? toMax
        : 0;

  const basePool = useMemo(() => {
    if (activePromoGroupFilter) {
      return getParticipatingProducts(activePromoGroupFilter);
    }
    return PRODUCTS.filter(
      (p) =>
        !p.isOutOfStock &&
        p.badge !== 'Out of stock' &&
        p.badge !== 'Coming soon'
    );
  }, [activePromoGroupFilter]);

  const items = useMemo(() => {
    const filtered = basePool.filter((p) => {
      if (range === 'gap' && targetGapAmount > 0) {
        return p.price >= targetGapAmount;
      }
      if (range === 'under20') return p.price < 20;
      if (range === '20to60') return p.price >= 20 && p.price <= 60;
      if (range === '60to100') return p.price > 60 && p.price <= 100;
      if (range === 'over100') return p.price > 100;
      return true;
    });

    if (sort === 'price_asc') {
      return [...filtered].sort((a, b) => a.price - b.price);
    }
    if (sort === 'price_desc') {
      return [...filtered].sort((a, b) => b.price - a.price);
    }
    if (sort === 'sales') {
      return [...filtered].sort(
        (a, b) => (b.soldCount ?? 1500) - (a.soldCount ?? 1500)
      );
    }
    return filtered;
  }, [basePool, range, sort, targetGapAmount]);

  const handleBackToCart = () => {
    const prevPage = history[history.length - 1]?.page;
    if (prevPage === 'cart') {
      goBack();
    } else {
      navigate('cart');
    }
  };

  return (
    <div className="min-h-dvh bg-canvas pb-[96px]">
      {/* Top NavigationBar (no redundant right cart icon; 16px Noto Sans Bold #1A1A1A title) */}
      <header className="sticky top-0 z-30 bg-card border-b border-subtle pt-[env(safe-area-inset-top)]">
        <div
          className={`h-[48px] ${
            isMp ? 'px-[16px]' : 'px-[12px]'
          } flex items-center justify-between`}
        >
          <button
            type="button"
            onClick={goBack}
            aria-label={t('Back')}
            className="w-[36px] h-[36px] -ml-[6px] flex items-center justify-center shrink-0"
          >
            <BrandIcon
              name="chevron-left"
              size={28}
              color="var(--color-icon-primary)"
            />
          </button>

          <h1
            className="text-[16px] leading-[24px] font-bold truncate"
            style={{
              color: '#1A1A1A',
              fontFamily: 'var(--font-sans)',
            }}
          >
            {activeRule
              ? isTc
                ? `${activeRule.tagLabelTc} 湊單專區`
                : t('Smart Tips')
              : t('Smart Tips')}
          </h1>

          {/* Symmetric right spacer (no redundant cart icon per Figma Smart tips header) */}
          <div className="w-[36px] h-[36px] -mr-[6px] shrink-0" aria-hidden="true" />
        </div>
      </header>

      {/* ================================================================
          MODE 1: Sticky Live Multi-Buy Promo Progress Banner
          MODE 2: Expanded 3-Milestone Spend Threshold Progress Card
          ================================================================ */}
      {activeRule && activePromoProgress ? (
        <div
          className={`sticky top-[48px] z-20 bg-card border-b border-subtle ${
            isMp ? 'px-[16px] py-[12px]' : 'px-[12px] py-[10px]'
          }`}
        >
          <div
            className="rounded-card p-[12px] border transition-colors"
            style={{
              backgroundColor: activePromoProgress.met
                ? 'var(--color-brand-50)'
                : 'var(--color-threshold-bg)',
              borderColor: activePromoProgress.met
                ? 'var(--color-brand-200)'
                : isMp
                  ? '#E0E0E0'
                  : 'var(--color-threshold-border)',
            }}
          >
            <div className="flex items-center justify-between gap-[8px]">
              <div className="flex items-center gap-[8px] min-w-0 flex-1">
                <PromoTag
                  label={isTc ? activeRule.tagLabelTc : activeRule.tagLabel}
                  applied={activePromoProgress.met}
                />
                <p className="text-[13px] leading-[18px] font-bold text-[#1A1A1A] truncate">
                  {activePromoProgress.met
                    ? isTc
                      ? `已享優惠！已省 $${activePromoProgress.savedAmount.toFixed(2)}`
                      : `${activeRule.tagLabel} unlocked! Saved $${activePromoProgress.savedAmount.toFixed(2)}`
                    : isTc
                      ? `再選 ${activePromoProgress.shortfallQty} 件即享 ${activeRule.tagLabelTc}`
                      : `Pick ${activePromoProgress.shortfallQty} more ${
                          activePromoProgress.shortfallQty === 1 ? 'item' : 'items'
                        }`}
                </p>
              </div>

              <span
                className="px-[8px] py-[2px] rounded-full text-[11px] leading-[15px] font-bold tabular-nums shrink-0"
                style={{
                  backgroundColor: activePromoProgress.met
                    ? 'var(--color-brand-primary)'
                    : 'var(--color-surface-card)',
                  color: activePromoProgress.met
                    ? 'var(--color-brand-on-primary)'
                    : 'var(--color-brand-primary)',
                }}
              >
                {`${activePromoProgress.selectedQty} / ${activeRule.minQty}`}
              </span>
            </div>

            <div className="mt-[8px] pt-[8px] border-t border-black/8 flex items-center justify-between gap-[8px] flex-wrap">
              <span className="text-[12px] leading-[16px] text-[#666666] min-w-0 flex-1">
                {isTc ? activeRule.shortRuleTc : activeRule.shortRuleEn}
              </span>

              <div className="flex items-center gap-[8px] shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setActivePromoGroupFilter(null);
                    setRange('all');
                  }}
                  className="text-[12px] leading-[16px] font-medium text-[#666666] underline underline-offset-2 active:opacity-75"
                >
                  {isTc ? '查看全部商品' : 'Show all items'}
                </button>

                {activePromoProgress.met && (
                  <button
                    type="button"
                    onClick={handleBackToCart}
                    className="h-[26px] px-[10px] rounded-full text-[11px] leading-[15px] font-bold inline-flex items-center gap-[3px] active:opacity-85 transition-opacity"
                    style={{
                      backgroundColor: 'var(--color-brand-primary)',
                      color: 'var(--color-brand-on-primary)',
                    }}
                  >
                    <span>
                      {isTc ? '已享優惠！返回購物車' : 'Offer applied! Back to Cart'}
                    </span>
                    <BrandIcon
                      name="chevron-right"
                      size={12}
                      color="var(--color-brand-on-primary)"
                    />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div
          className={`bg-card ${
            isMp ? 'px-[16px] pt-[12px] pb-[12px]' : 'px-[12px] pt-[12px] pb-[12px]'
          }`}
        >
          <ThresholdProgressBar variant="expanded" />
        </div>
      )}

      {/* Quick FilterPill Bar (MP New automatically renders #0F3655 blue bg + #DDB97D gold text) */}
      <div
        className={`bg-card ${
          isMp ? 'px-[16px]' : 'px-[12px]'
        } py-[8px] flex items-center gap-[8px] overflow-x-auto no-scrollbar`}
      >
        <FilterPill
          selected={range === 'all'}
          onClick={() => setRange('all')}
        >
          {t('All')}
        </FilterPill>

        {!activePromoGroupFilter && targetGapAmount > 0 && targetGapAmount <= 150 && (
          <FilterPill
            selected={range === 'gap'}
            onClick={() => setRange('gap')}
          >
            {isTc ? `$${targetGapAmount}+ 湊單達標` : `$${targetGapAmount}+ to unlock`}
          </FilterPill>
        )}

        {RANGE_OPTIONS.filter((opt) => opt.id !== 'all').map((opt) => (
          <FilterPill
            key={opt.id}
            selected={range === opt.id}
            onClick={() => setRange(opt.id)}
          >
            {t(opt.label)}
          </FilterPill>
        ))}

        {/* Quick Multi-Buy Pool Chips when in General Smart Tips Mode */}
        {!activePromoGroupFilter && (
          <>
            <FilterPill
              selected={false}
              onClick={() => {
                setActivePromoGroupFilter('2-for-20-off');
                setRange('all');
              }}
            >
              {isTc ? '買 2 件 8 折' : '2 for 20% off'}
            </FilterPill>
            <FilterPill
              selected={false}
              onClick={() => {
                setActivePromoGroupFilter('buy2-30');
                setRange('all');
              }}
            >
              {isTc ? '任選 2 件 $30' : 'Buy 2 for $30'}
            </FilterPill>
          </>
        )}
      </div>

      {/* Sort Bar */}
      <div className="bg-card h-[40px] px-[16px] flex items-center gap-[24px] text-[14px] leading-[20px] border-b border-subtle">
        <button
          type="button"
          onClick={() => setSort('relevance')}
          className={
            sort === 'relevance'
              ? 'text-brand font-semibold'
              : 'text-[#1A1A1A] font-normal'
          }
        >
          {t('Relevance')}
        </button>
        <button
          type="button"
          onClick={() => setSort('sales')}
          className={
            sort === 'sales'
              ? 'text-brand font-semibold'
              : 'text-[#1A1A1A] font-normal'
          }
        >
          {t('Sales')}
        </button>
        <button
          type="button"
          onClick={() =>
            setSort((s) => (s === 'price_asc' ? 'price_desc' : 'price_asc'))
          }
          className={`inline-flex items-center gap-[4px] ${
            sort === 'price_asc' || sort === 'price_desc'
              ? 'text-brand font-semibold'
              : 'text-[#1A1A1A] font-normal'
          }`}
        >
          <span>{t('Price')}</span>
          <BrandIcon
            name="sort-price"
            size={14}
            color={
              sort === 'price_asc' || sort === 'price_desc'
                ? 'var(--color-brand-primary)'
                : '#666666'
            }
            className={`transition-transform ${
              sort === 'price_desc' ? 'rotate-180' : ''
            }`}
          />
        </button>
      </div>

      {/* 2-Column Add-on Product Grid (exact `p-2` = 8px padding & gap) */}
      <div className="p-2 grid grid-cols-2 gap-2">
        {items.map((p) => (
          <ProductCard key={p.id} product={p} variant="grid" />
        ))}
      </div>

      {items.length === 0 && (
        <div className="p-[32px] flex flex-col items-center text-center gap-[10px]">
          <p className="text-[13px] leading-[18px] text-[#858585]">
            {t('No items in this price range. Try "All".')}
          </p>
          <FilterPill selected onClick={() => setRange('all')}>
            {isTc ? '重設價格篩選' : 'Show All Prices'}
          </FilterPill>
        </div>
      )}

      {/* Sticky Bottom "Back to Cart" Live Summary Bar */}
      <footer
        className={`app-fixed-bar bottom-0 z-30 bg-card border-t border-subtle ${
          isMp ? 'px-[16px]' : 'px-[12px]'
        } pt-[10px] pb-[max(12px,env(safe-area-inset-bottom))] flex items-center justify-between gap-[12px] shadow-[0_-2px_10px_rgba(0,0,0,0.06)]`}
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-[6px] flex-wrap">
            <span
              className={`${
                isMp ? 'font-heading' : ''
              } text-[13px] leading-[18px] font-bold text-[#1A1A1A]`}
            >
              {isTc ? '小計：' : 'Subtotal:'}
            </span>
            <PriceBlock
              price={pricing.subtotalAfterPromo}
              savedText={
                pricing.promoDiscount > 0
                  ? isTc
                    ? `已省 $${pricing.promoDiscount.toFixed(2)}`
                    : `Saved: $${pricing.promoDiscount.toFixed(2)}`
                  : undefined
              }
              size="md"
            />
          </div>

          <p className="text-[11px] leading-[15px] text-[#666666] truncate mt-[2px]">
            {activeRule && activePromoProgress
              ? activePromoProgress.met
                ? isTc
                  ? `已達成 ${activeRule.tagLabelTc} · 已省 $${activePromoProgress.savedAmount.toFixed(2)}`
                  : `${activeRule.tagLabel} applied · Saved $${activePromoProgress.savedAmount.toFixed(2)}`
                : isTc
                  ? `再選 ${activePromoProgress.shortfallQty} 件即享 ${activeRule.tagLabelTc}`
                  : `Pick ${activePromoProgress.shortfallQty} more for ${activeRule.tagLabel}`
              : !pricing.meetsMinimum
                ? isTc
                  ? `再買 $${toMin} 即可${isDelivery ? '起送' : '起取'}`
                  : `$${toMin} more to start ${isDelivery ? 'delivery' : 'pick-up'}`
                : !pricing.hasFreeDelivery
                  ? isTc
                    ? `再買 $${toFree} 即享免運費`
                    : `Add $${toFree} for free ${isDelivery ? 'delivery' : 'pick-up'}`
                  : !pricing.hasMaxReward
                    ? isTc
                      ? `已享免運費，再買 $${toMax} 享 88 折`
                      : `Free ${isDelivery ? 'delivery' : 'pick-up'} earned · Add $${toMax} for 12% off`
                    : isTc
                      ? '已達最高獎賞優惠！'
                      : 'Maximum rewards unlocked!'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleBackToCart}
          className="h-[42px] px-[16px] rounded-btn bg-brand text-on-brand text-[14px] leading-[20px] font-bold inline-flex items-center justify-center gap-[6px] shrink-0 active:opacity-90 transition-opacity"
        >
          <span>
            {isTc
              ? `返回購物車${cartCount > 0 ? ` (${cartCount})` : ''}`
              : `Back to Cart${cartCount > 0 ? ` (${cartCount})` : ''}`}
          </span>
        </button>
      </footer>
    </div>
  );
};
