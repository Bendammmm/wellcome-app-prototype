import React, { useState } from 'react';
import { ASSETS, PRODUCTS, getEffectiveItemMeta } from '../../data/catalog';
import { useAppStore } from '../../store/useAppStore';
import { tc } from '../../i18n/mpTc';
import type { CartItem } from '../../types';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { PriceBlock } from '../../components/shared/PriceBlock';
import { ProductAddControl } from '../../components/shared/ProductAddControl';
import { PromoTag } from '../../components/shared/PromoTag';
import { QuantityStepper } from '../../components/shared/QuantityStepper';

export interface UnavailableDemoItem {
  id: string;
  productId: string;
  name: string;
  nameTc: string;
  shortSpec: string;
  shortSpecTc: string;
  image: string;
  relatedIds: string[];
}

export const INITIAL_UNAVAILABLE_ITEMS: UnavailableDemoItem[] = [
  {
    id: 'unavail-aomori-fuji',
    productId: 'fuji-apple',
    name: 'Japan Aomori Honeycore Fuji Apple 2PC',
    nameTc: '日本青森蜜芯富士蘋果 2個裝',
    shortSpec: '2PC / Pack',
    shortSpecTc: '2個裝 / 包',
    image: ASSETS.fujiApple,
    relatedIds: ['fuji-apple', 'zespri-kiwi', 'jumbo-blueberry'],
  },
];

interface CartLineRowProps {
  item: CartItem;
  lineSaving: number;
  isTc: boolean;
  onOpenLeadTime?: () => void;
}

/**
 * 1:1 Component Library `Product list - cart`:
 * - `Type=Single`: 24x24 circular `✓` checkbox + 76x76 image + `font-product-name` title + spec + live promo savings + QuantityStepper + optional `pl-[68px]` 40x40 `_Cart Gift Item`.
 * - `Type=Bundle` (`1331:683`): 24x24 circular `✓` checkbox + horizontal 48x48 child thumbnails queue + bundle title + sub-items `×1` breakdown list + bundle package total/savings & QuantityStepper.
 */
export const CartLineRow: React.FC<CartLineRowProps> = ({
  item,
  lineSaving,
  isTc,
  onOpenLeadTime,
}) => {
  const navigate = useAppStore((s) => s.navigate);
  const toggleItemSelected = useAppStore((s) => s.toggleItemSelected);
  const setCartItemQty = useAppStore((s) => s.setCartItemQty);

  const meta = getEffectiveItemMeta(item.productId, item.variantId);
  const bundleItems = meta.product.bundleItems;
  const isBundle = Boolean(bundleItems && bundleItems.length > 0);

  const localizedTitle =
    isTc && !meta.variant && meta.product.nameTc
      ? meta.product.nameTc
      : tc(meta.title, isTc);

  const specText = meta.variant?.label ?? meta.product.shortSpec;

  if (isBundle && bundleItems) {
    return (
      <div className="py-[10px]">
        <div className="flex items-start gap-[8px]">
          {/* 24x24 Circular Checkmark (`✓`) */}
          <button
            type="button"
            aria-label={item.selected ? 'Deselect bundle' : 'Select bundle'}
            onClick={() => toggleItemSelected(item.key)}
            className="w-[24px] h-[24px] mt-[12px] flex items-center justify-center shrink-0 active:scale-95 transition-transform"
          >
            <BrandIcon
              name={item.selected ? 'checkbox-checked' : 'checkbox-blank'}
              size={24}
              color={item.selected ? 'var(--color-brand-primary)' : '#858585'}
            />
          </button>

          <div className="flex-1 min-w-0">
            {/* Horizontal 48x48 bundle sub-product thumbnail queue (Figma 1331:683) */}
            <div className="flex items-center gap-[6px] overflow-x-auto no-scrollbar pb-[6px]">
              {bundleItems.map((child, idx) => (
                <React.Fragment key={child.productId}>
                  <button
                    type="button"
                    onClick={() => navigate('pdp', child.productId)}
                    className="relative w-[48px] h-[48px] rounded-sm-token bg-white border border-[var(--color-border-subtle)] p-[2px] flex items-center justify-center shrink-0 overflow-hidden active:opacity-80"
                  >
                    <img
                      src={child.image}
                      alt={isTc && child.nameTc ? child.nameTc : child.name}
                      className="w-full h-full object-contain"
                    />
                    <span className="absolute right-0 bottom-0 px-[3px] bg-black/60 text-white text-[9px] leading-[12px] font-medium tabular-nums">
                      x{child.qty}
                    </span>
                  </button>
                  {idx < bundleItems.length - 1 && (
                    <BrandIcon name="plus" size={12} color="#A8A8A8" />
                  )}
                </React.Fragment>
              ))}
            </div>

            {/* Bundle title & spec */}
            <button
              type="button"
              onClick={() => navigate('pdp', item.productId)}
              className="text-left block w-full"
            >
              <p className="text-[14px] leading-[20px] font-product-name text-[#1A1A1A] line-clamp-2">
                {localizedTitle}
              </p>
            </button>

            {specText && (
              <p className="text-[12px] leading-[16px] text-[#666666] mt-[2px]">
                {isTc
                  ? `組合套裝 · 共 ${bundleItems.length} 件精選商品`
                  : tc(specText, isTc)}
              </p>
            )}

            {/* Sub-items breakdown list under main bundle header */}
            <div className="mt-[8px] rounded-card bg-[var(--color-surface-subtle)] px-[8px] py-[6px] space-y-[6px]">
              {bundleItems.map((child) => {
                const childTitle =
                  isTc && child.nameTc ? child.nameTc : tc(child.name, isTc);
                return (
                  <button
                    key={`breakdown-${child.productId}`}
                    type="button"
                    onClick={() => navigate('pdp', child.productId)}
                    className="w-full flex items-center gap-[8px] text-left active:opacity-75"
                  >
                    <span className="w-[28px] h-[28px] rounded-xs-token bg-white flex items-center justify-center shrink-0 overflow-hidden">
                      <img
                        src={child.image}
                        alt=""
                        className="w-full h-full object-contain"
                      />
                    </span>
                    <span className="flex-1 min-w-0 text-[12px] leading-[16px] text-[#3D3D3D] truncate">
                      {childTitle}
                    </span>
                    <span className="text-[12px] leading-[16px] text-[#666666] shrink-0 tabular-nums">
                      ×{child.qty * item.qty}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Bundle total price, live savings & interactive stepper */}
            <div className="mt-[10px] flex items-end justify-between gap-[8px]">
              <div className="min-w-0 flex flex-col items-start gap-[2px]">
                <PriceBlock
                  price={meta.price}
                  originalPrice={meta.originalPrice}
                  unitPriceText={meta.unitPriceText}
                  size="sm"
                />
                {lineSaving > 0 && (
                  <span
                    className="text-[11px] leading-[15px] font-medium tabular-nums"
                    style={{ color: 'var(--color-price-savings)' }}
                  >
                    {isTc
                      ? `已省 $${lineSaving.toFixed(2)}`
                      : `Saved: $${lineSaving.toFixed(2)}`}
                  </span>
                )}
              </div>

              <QuantityStepper
                value={item.qty}
                onChange={(next) => setCartItemQty(item.key, next)}
                min={0}
                size="sm"
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-[8px]">
      <div className="flex items-center gap-[8px]">
        {/* 24x24 Circular Checkmark (`✓`) */}
        <button
          type="button"
          aria-label={item.selected ? 'Deselect item' : 'Select item'}
          onClick={() => toggleItemSelected(item.key)}
          className="w-[24px] h-[24px] flex items-center justify-center shrink-0 active:scale-95 transition-transform"
        >
          <BrandIcon
            name={item.selected ? 'checkbox-checked' : 'checkbox-blank'}
            size={24}
            color={item.selected ? 'var(--color-brand-primary)' : '#858585'}
          />
        </button>

        {/* 76x76 Product Thumbnail */}
        <button
          type="button"
          onClick={() => navigate('pdp', item.productId)}
          className="w-[76px] h-[76px] rounded-sm-token bg-white flex items-center justify-center shrink-0 overflow-hidden"
        >
          <img
            src={meta.image}
            alt={localizedTitle}
            className="w-full h-full object-contain"
          />
        </button>

        {/* Product Info + Price + Stepper */}
        <div className="flex-1 min-w-0 min-h-[76px] flex flex-col justify-between">
          <div>
            <button
              type="button"
              onClick={() => navigate('pdp', item.productId)}
              className="text-left block w-full"
            >
              <p className="text-[14px] leading-[20px] font-product-name text-[#1A1A1A] line-clamp-2">
                {localizedTitle}
              </p>
            </button>

            {specText && (
              <p className="text-[12px] leading-[16px] text-[#666666] mt-[2px]">
                {tc(specText, isTc)}
              </p>
            )}

            {meta.isExtraLeadTime && (
              <div className="mt-[4px]">
                <button
                  type="button"
                  onClick={() => onOpenLeadTime?.()}
                  className="inline-flex active:opacity-80"
                >
                  <PromoTag label="Extra lead time" variant="leadtime" />
                </button>
              </div>
            )}
          </div>

          <div className="mt-[8px] flex items-end justify-between gap-[8px]">
            <div className="min-w-0 flex flex-col items-start gap-[2px]">
              <PriceBlock
                price={meta.price}
                originalPrice={meta.originalPrice}
                unitPriceText={meta.unitPriceText}
                size="sm"
              />
              {lineSaving > 0 && (
                <span
                  className="text-[11px] leading-[15px] font-medium tabular-nums"
                  style={{ color: 'var(--color-price-savings)' }}
                >
                  {isTc
                    ? `已省 $${lineSaving.toFixed(2)}`
                    : `Saved: $${lineSaving.toFixed(2)}`}
                </span>
              )}
            </div>

            <QuantityStepper
              value={item.qty}
              onChange={(next) => setCartItemQty(item.key, next)}
              min={0}
              size="sm"
            />
          </div>
        </div>
      </div>

      {/* _Cart Gift Item sub-row: pl-[68px] + 40x40 gift thumbnail + Gift tag + 14px #1A1A1A title + x1 */}
      {meta.product.giftItem && (
        <div className="mt-[8px] pl-[68px] flex items-center gap-[8px]">
          <div className="w-[40px] h-[40px] rounded-sm-token bg-white flex items-center justify-center shrink-0 overflow-hidden">
            <img
              src={meta.product.giftItem.image}
              alt=""
              className="w-full h-full object-contain"
            />
          </div>
          <PromoTag label="Gift" variant="gift" />
          <span className="text-[14px] leading-[20px] text-[#1A1A1A] truncate flex-1 min-w-0">
            {tc(meta.product.giftItem.name, isTc)}
          </span>
          <span className="text-[12px] leading-[16px] text-[#666666] shrink-0 tabular-nums">
            x{meta.product.giftItem.qty * item.qty}
          </span>
        </div>
      )}
    </div>
  );
};

interface CartTierGiftRowProps {
  hasFreeDelivery: boolean;
  hasMaxReward: boolean;
  isMp: boolean;
  isTc: boolean;
}

/**
 * Compact `40x40` Free Gift / Tier Reward Row unlocked via spend thresholds (`$200` / `$500` / `$800`).
 */
export const CartTierGiftRow: React.FC<CartTierGiftRowProps> = ({
  hasFreeDelivery,
  hasMaxReward,
  isMp,
  isTc,
}) => {
  const giftTitle = hasMaxReward
    ? isTc
      ? '滿 $800 尊享禮遇：有機冷壓初榨橄欖油體驗裝 + 88折'
      : '$800 Tier Gift: Organic Olive Oil Tasting Mini + 12% Off'
    : hasFreeDelivery
      ? isTc
        ? '滿額免運贈品：精選新鮮藍莓試食裝 200G'
        : 'Free Delivery Tier Gift: Jumbo Blueberry Sample 200G'
      : isTc
        ? '滿額迎新贈品：環保購物袋及印花禮遇'
        : 'Order Milestone Gift: Eco Tote & Bonus Stamp';

  const giftImage = hasMaxReward
    ? ASSETS.yellowOil
    : hasFreeDelivery
      ? ASSETS.blueberry
      : ASSETS.mugStamp;

  return (
    <div
      className={`bg-card ${
        isMp ? 'px-[16px] py-[10px] rounded-none' : 'px-[12px] py-[10px] rounded-[12px]'
      } flex items-center gap-[8px]`}
    >
      {/* Aligns 24px left column with cart checkboxes */}
      <div className="w-[24px] h-[24px] flex items-center justify-center shrink-0">
        <BrandIcon name="gift" size={18} color="var(--color-brand-primary)" />
      </div>

      {/* 40x40 Free Gift Thumbnail */}
      <div className="w-[40px] h-[40px] rounded-sm-token bg-[var(--color-surface-subtle)] p-[2px] flex items-center justify-center shrink-0 overflow-hidden">
        <img src={giftImage} alt="" className="w-full h-full object-contain" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-[6px] min-w-0">
          <PromoTag label="Gift" variant="gift" />
          <p className="text-[14px] leading-[20px] text-[#1A1A1A] truncate">
            {giftTitle}
          </p>
        </div>
        <p className="text-[11px] leading-[15px] text-[#666666] mt-[1px]">
          {isTc ? '已達門檻自動獲贈 · 免費隨單附送' : 'Unlocked via spend tier · Free with order'}
        </p>
      </div>

      <div className="text-right shrink-0">
        <span
          className="block text-[12px] leading-[16px] font-bold font-price"
          style={{ color: 'var(--color-price-current)' }}
        >
          $0.00
        </span>
        <span className="block text-[12px] leading-[16px] text-[#666666] tabular-nums">
          x1
        </span>
      </div>
    </div>
  );
};

interface CartUnavailableSectionProps {
  items: UnavailableDemoItem[];
  onClear: () => void;
  isMp: boolean;
  isTc: boolean;
}

/**
 * 1:1 Component Library `Product list - cart / Type=Unavailable` (`1331:715`):
 * - Left column adds `24x24` disabled circular checkbox (`#F5F5F5` fill + `#E0E0E0` border)
 *   so the `76x76` sold-out thumbnail aligns flush at `32px` with active rows above.
 * - Includes `"Clear unavailable"` header action, `"Similar"` / `"找相似"` pill toggle,
 *   and expandable `Related Products` recommendation tray.
 */
export const CartUnavailableSection: React.FC<CartUnavailableSectionProps> = ({
  items,
  onClear,
  isMp,
  isTc,
}) => {
  const navigate = useAppStore((s) => s.navigate);
  const [expandedSimilarId, setExpandedSimilarId] = useState<string | null>(
    items[0]?.id ?? null
  );

  if (items.length === 0) return null;

  return (
    <section
      className={`bg-card ${
        isMp ? 'px-[16px] py-[12px] rounded-none' : 'p-[12px] rounded-[12px]'
      }`}
    >
      <div className="flex items-center justify-between gap-[8px] mb-[10px]">
        <h3 className="text-[14px] leading-[20px] font-bold text-[#1A1A1A]">
          {isTc ? `失效商品 (${items.length})` : `Unavailable items (${items.length})`}
        </h3>
        <button
          type="button"
          onClick={onClear}
          className="text-[12px] leading-[16px] font-medium active:opacity-75 transition-opacity"
          style={{ color: 'var(--color-brand-primary)' }}
        >
          {isTc ? '清空失效商品' : 'Clear unavailable'}
        </button>
      </div>

      <div className={isMp ? 'divide-y divide-[#F0EFEA]' : 'divide-y divide-[#F2F2F2]'}>
        {items.map((item) => {
          const isExpanded = expandedSimilarId === item.id;
          return (
            <div key={item.id} className="py-[8px] first:pt-0 last:pb-0">
              <div className="flex items-center gap-[8px]">
                {/* 24x24 Disabled Circular Checkbox (#F5F5F5 bg + #E0E0E0 border) -> aligns 76x76 image at exact 32px */}
                <div
                  aria-disabled="true"
                  className="w-[24px] h-[24px] flex items-center justify-center shrink-0"
                >
                  <span
                    className="w-[20px] h-[20px] rounded-full bg-[#F5F5F5] border border-[#E0E0E0] inline-block"
                    aria-hidden="true"
                  />
                </div>

                {/* 76x76 Sold-Out Thumbnail */}
                <button
                  type="button"
                  onClick={() => navigate('pdp', item.productId)}
                  className="relative w-[76px] h-[76px] rounded-sm-token bg-white flex items-center justify-center shrink-0 overflow-hidden"
                >
                  <img
                    src={item.image}
                    alt=""
                    className="w-full h-full object-contain opacity-50"
                  />
                  <span className="absolute inset-x-[4px] top-1/2 -translate-y-1/2 bg-black/55 text-white text-[10px] leading-[16px] font-medium text-center py-[2px] rounded-full whitespace-nowrap">
                    {tc('Out of stock', isTc)}
                  </span>
                </button>

                {/* Greyed-out Info + Similar Pill */}
                <div className="flex-1 min-w-0 min-h-[76px] flex flex-col justify-between">
                  <div>
                    <p className="text-[14px] leading-[20px] font-product-name text-[#858585] line-clamp-2">
                      {isTc ? item.nameTc : item.name}
                    </p>
                    <p className="text-[12px] leading-[16px] text-[#A8A8A8] mt-[2px]">
                      {isTc ? item.shortSpecTc : item.shortSpec}
                    </p>
                  </div>

                  <div className="mt-[8px] flex items-center justify-between gap-[8px]">
                    <span className="text-[12px] leading-[16px] text-[#858585]">
                      {isTc ? '商品暫時缺貨' : 'Out of stock'}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedSimilarId((prev) =>
                          prev === item.id ? null : item.id
                        )
                      }
                      className="h-[26px] px-[10px] rounded-full border inline-flex items-center gap-[2px] text-[12px] leading-[16px] font-medium active:opacity-80 transition-colors"
                      style={{
                        borderColor: 'var(--color-brand-primary)',
                        color: 'var(--color-brand-primary)',
                        backgroundColor: isExpanded
                          ? 'var(--color-brand-50)'
                          : 'var(--color-surface-card)',
                      }}
                    >
                      <span>{isTc ? '找相似' : 'Similar'}</span>
                      <BrandIcon
                        name={isExpanded ? 'chevron-up' : 'chevron-down'}
                        size={12}
                        color="var(--color-brand-primary)"
                      />
                    </button>
                  </div>
                </div>
              </div>

              {/* Expandable Related Products tray aligned at pl-[32px] */}
              {isExpanded && (
                <div className="mt-[8px] pl-[32px]">
                  <div className="rounded-card p-[8px] bg-subtle">
                    <div className="flex items-center justify-between text-[12px] leading-[16px] text-[#3D3D3D] mb-[8px]">
                      <span className="font-medium">
                        {tc('Related Products', isTc)}
                      </span>
                      <button
                        type="button"
                        onClick={() => navigate('categories')}
                        className="inline-flex items-center gap-[2px] text-[11px] text-[#666666]"
                      >
                        <span>{isTc ? '更多' : 'More'}</span>
                        <BrandIcon name="chevron-right" size={14} color="#666666" />
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-[6px]">
                      {item.relatedIds.map((id) => {
                        const prod = PRODUCTS.find((p) => p.id === id);
                        if (!prod) return null;
                        return (
                          <div
                            key={id}
                            className="rounded-sm-token bg-white p-[6px] flex flex-col items-center gap-[4px]"
                          >
                            <button
                              type="button"
                              onClick={() => navigate('pdp', prod.id)}
                              className="w-[52px] h-[52px] flex items-center justify-center overflow-hidden"
                            >
                              <img
                                src={prod.image}
                                alt={prod.name}
                                className="w-full h-full object-contain"
                              />
                            </button>
                            <div className="w-full flex items-center justify-between gap-[2px]">
                              <PriceBlock price={prod.price} size="xs" />
                              <ProductAddControl productId={prod.id} size="sm" />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
