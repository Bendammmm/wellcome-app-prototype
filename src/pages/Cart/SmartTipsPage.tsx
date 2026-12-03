import React, { useMemo, useState } from 'react';
import { PRODUCTS } from '../../data/catalog';
import { getTotalCartCount, useAppStore } from '../../store/useAppStore';
import { useI18n } from '../../i18n/mpTc';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { ProductCard } from '../../components/shared/ProductCard';
import { ThresholdProgressBar } from '../../components/shared/ThresholdProgressBar';

type PriceRange = 'all' | 'under20' | '20to60' | '60to100' | 'over100';
type SortKey = 'relevance' | 'sales' | 'price_asc' | 'price_desc';

const RANGE_OPTIONS: { id: PriceRange; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'under20', label: 'below $20' },
  { id: '20to60', label: '$20-$60' },
  { id: '60to100', label: '$60-$100' },
  { id: 'over100', label: 'above $100' },
];

export const SmartTipsPage: React.FC = () => {
  const goBack = useAppStore((s) => s.goBack);
  const navigate = useAppStore((s) => s.navigate);
  const cartCount = useAppStore((s) => getTotalCartCount(s.cartItems));
  const { isMp, t } = useI18n();

  const [range, setRange] = useState<PriceRange>('all');
  const [sort, setSort] = useState<SortKey>('relevance');

  const items = useMemo(() => {
    const filtered = PRODUCTS.filter((p) => {
      if (range === 'under20') return p.price < 20;
      if (range === '20to60') return p.price >= 20 && p.price <= 60;
      if (range === '60to100') return p.price > 60 && p.price <= 100;
      if (range === 'over100') return p.price > 100;
      return true;
    });

    if (sort === 'price_asc') return [...filtered].sort((a, b) => a.price - b.price);
    if (sort === 'price_desc') return [...filtered].sort((a, b) => b.price - a.price);
    if (sort === 'sales') return [...filtered].reverse();
    return filtered;
  }, [range, sort]);

  return (
    <div className="min-h-dvh bg-canvas pb-8">
      {/* Top NavigationBar */}
      <header className="sticky top-0 z-30 bg-card border-b border-subtle pt-[env(safe-area-inset-top)]">
        <div className="h-[48px] px-[12px] flex items-center justify-between">
          <button
            type="button"
            onClick={goBack}
            aria-label={t('Back')}
            className="w-[36px] h-[36px] flex items-center justify-center"
          >
            <BrandIcon name="chevron-left" size={28} color="var(--color-icon-primary)" />
          </button>

          <h1 className="text-[16px] leading-[24px] font-bold text-heading font-heading">
            {t('Smart Tips')}
          </h1>

          <button
            type="button"
            onClick={() => navigate('cart')}
            aria-label={t('Cart')}
            className="relative w-[36px] h-[36px] flex items-center justify-center"
          >
            <BrandIcon name="tab-cart" size={24} color="var(--color-icon-primary)" />
            {cartCount > 0 && (
              <span className="absolute top-0.5 right-0 min-w-[16px] h-[16px] px-1 rounded-full bg-brand text-on-brand text-[10px] font-bold flex items-center justify-center border border-white">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Expanded 3-Milestone Progress Card */}
      <div className="bg-card px-[12px] pt-[12px] pb-[12px]">
        <ThresholdProgressBar variant="expanded" />
      </div>

      {/* Quick Filter Bar */}
      <div className="bg-card px-[12px] py-[8px] flex gap-[8px] overflow-x-auto no-scrollbar">
        {RANGE_OPTIONS.map((opt) => {
          const active = range === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setRange(opt.id)}
              className={`h-[32px] min-w-[64px] px-[12px] rounded-full text-[12px] leading-[16px] shrink-0 transition-colors ${
                active
                  ? isMp
                    ? 'bg-brand text-on-brand font-semibold'
                    : 'border border-brand text-brand bg-card font-bold'
                  : 'border border-transparent text-[#1A1A1A] bg-subtle font-normal'
              }`}
            >
              {t(opt.label)}
            </button>
          );
        })}
      </div>

      {/* Sort Bar */}
      <div className="bg-card h-[40px] px-[16px] flex items-center gap-[24px] text-[14px] leading-[20px] border-b border-subtle">
        <button
          type="button"
          onClick={() => setSort('relevance')}
          className={sort === 'relevance' ? 'text-brand font-semibold' : 'text-[#1A1A1A] font-normal'}
        >
          {t('Relevance')}
        </button>
        <button
          type="button"
          onClick={() => setSort('sales')}
          className={sort === 'sales' ? 'text-brand font-semibold' : 'text-[#1A1A1A] font-normal'}
        >
          {t('Sales')}
        </button>
        <button
          type="button"
          onClick={() => setSort((s) => (s === 'price_asc' ? 'price_desc' : 'price_asc'))}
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
            className={`transition-transform ${sort === 'price_desc' ? 'rotate-180' : ''}`}
          />
        </button>
      </div>

      {/* 2-Column Add-on Product Grid */}
      <div className="p-2.5 grid grid-cols-2 gap-2">
        {items.map((p) => (
          <ProductCard key={p.id} product={p} variant="grid" />
        ))}
      </div>

      {items.length === 0 && (
        <div className="p-8 text-center text-[13px] text-[#858585]">
          {t('No items in this price range. Try "All".')}
        </div>
      )}
    </div>
  );
};
