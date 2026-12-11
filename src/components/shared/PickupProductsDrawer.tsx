import React, { useMemo } from 'react';
import { PRODUCTS, getRealisticSoldText } from '../../data/catalog';
import { useI18n } from '../../i18n/mpTc';
import { useAppStore } from '../../store/useAppStore';
import { BottomSheetDrawer } from './BottomSheetDrawer';
import { PriceBlock } from './PriceBlock';
import { ProductAddControl } from './ProductAddControl';
import { ProductBadge } from './ProductBadge';

export type PickupDrawerMode = 'buy-again' | 'recently-viewed';

interface PickupProductsDrawerProps {
  open: boolean;
  mode: PickupDrawerMode;
  onClose: () => void;
}

const BUY_AGAIN_FALLBACK_IDS = [
  'belena-shiraz',
  'redeem-oil',
  'us-beef-blade',
  'zespri-kiwi',
  'meadows-full-cream-milk',
  'jumbo-blueberry',
  'nissin-bowl',
  'fuji-apple',
  'pakfook-soya-milk',
  'wanchai-ferry-dumplings',
] as const;

const RECENTLY_VIEWED_IDS = [
  'ferrarini-ham',
  'belena-shiraz',
  'zespri-kiwi',
  'wagyu-ribeye-200g',
  'atlantic-salmon',
  'whispering-angel-rose',
  'amaou-strawberries',
  'emina-cheese',
  'shine-muscat-grapes',
  'ruinart-rose-champagne',
] as const;

export const PickupProductsDrawer: React.FC<PickupProductsDrawerProps> = ({
  open,
  mode,
  onClose,
}) => {
  const navigate = useAppStore((s) => s.navigate);
  const orders = useAppStore((s) => s.orders);
  const { isMp, isTc, t } = useI18n();

  const items = useMemo(() => {
    const seen = new Set<string>();
    const list: (typeof PRODUCTS)[number][] = [];

    if (mode === 'buy-again') {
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
      for (const fallbackId of BUY_AGAIN_FALLBACK_IDS) {
        if (!seen.has(fallbackId)) {
          const found = PRODUCTS.find((p) => p.id === fallbackId);
          if (found) {
            seen.add(found.id);
            list.push(found);
          }
        }
      }
      return list.slice(0, 12);
    }

    for (const id of RECENTLY_VIEWED_IDS) {
      if (!seen.has(id)) {
        const found = PRODUCTS.find((p) => p.id === id);
        if (found) {
          seen.add(found.id);
          list.push(found);
        }
      }
    }
    return list;
  }, [mode, orders]);

  const title =
    mode === 'buy-again'
      ? isTc
        ? '再次購買'
        : 'Buy it again'
      : isTc
        ? '最近瀏覽'
        : 'Recently Viewed';

  const handleOpenProduct = (productId: string) => {
    onClose();
    navigate('pdp', productId);
  };

  return (
    <BottomSheetDrawer
      open={open}
      onClose={onClose}
      title={title}
      sheetBgClass="bg-canvas"
      maxHeightClass="max-h-[82dvh]"
    >
      <div className={`px-[12px] pt-[10px] pb-[max(20px,env(safe-area-inset-bottom))] flex flex-col gap-[8px]`}>
        <p className="text-[12px] leading-[16px] text-[#666666] px-[2px]">
          {isTc
            ? `共 ${items.length} 件商品，點擊可直接加入購物車`
            : `${items.length} items · Tap + to add directly to cart`}
        </p>

        {items.map((product) => (
          <div
            key={product.id}
            onClick={() => handleOpenProduct(product.id)}
            className={`bg-card p-[10px] flex items-start gap-[10px] cursor-pointer active:opacity-95 ${
              isMp ? 'rounded-none border border-[#EFECE6]' : 'rounded-[8px] shadow-[0_1px_2px_rgba(0,0,0,0.04)]'
            }`}
          >
            <div
              className={`relative w-[84px] h-[84px] bg-white shrink-0 flex items-center justify-center overflow-hidden ${
                isMp ? 'rounded-none' : 'rounded-[6px]'
              }`}
            >
              <img
                src={product.image}
                alt={t(product.name)}
                className="w-full h-full object-contain"
              />
              {product.badge && (
                <span
                  className={`absolute z-10 ${
                    isMp ? 'top-0 right-0' : 'top-[2px] right-[2px]'
                  }`}
                >
                  <ProductBadge type={product.badge} />
                </span>
              )}
            </div>

            <div className="flex-1 min-w-0 min-h-[84px] flex flex-col justify-between gap-[6px]">
              <div className="space-y-[2px]">
                <p className="text-[13px] leading-[18px] font-product-name text-[#1A1A1A] line-clamp-2">
                  {t(product.name)}
                </p>
                <p className="text-[11px] leading-[15px] text-[#858585]">
                  {product.shortSpec ? `${t(product.shortSpec)} · ` : ''}
                  {t(getRealisticSoldText(product.id))}
                </p>
              </div>

              <div
                className="flex items-end justify-between gap-[8px]"
                onClick={(e) => e.stopPropagation()}
              >
                <PriceBlock
                  price={product.price}
                  originalPrice={product.originalPrice}
                  size="sm"
                />
                <ProductAddControl productId={product.id} size="sm" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </BottomSheetDrawer>
  );
};
