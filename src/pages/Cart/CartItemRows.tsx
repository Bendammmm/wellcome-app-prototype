import React from 'react';
import { ASSETS, PRODUCTS, getEffectiveItemMeta } from '../../data/catalog';
import { useAppStore } from '../../store/useAppStore';
import { tc } from '../../i18n/mpTc';
import type { CartItem } from '../../types';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { PriceBlock } from '../../components/shared/PriceBlock';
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

interface CartUnavailableSectionProps {
  items: UnavailableDemoItem[];
  onClear: () => void;
  isMp: boolean;
  isTc: boolean;
}

/**
 * 1:1 Figma `8938:225156` (`Card — Unavailable items`):
 * - Fixed horizontal side-by-side layout (no expand/collapse toggle):
 *   1. `20x20` disabled circle (`border-[1.5px] border-[#D6D6D6] bg-white`)
 *   2. `76x76` sold-out thumbnail with centered `Out of stock` dark pill
 *   3. Always-visible `Related Products >` card with 3 pure-white square product tiles (no price / `+` button)
 */
export const CartUnavailableSection: React.FC<CartUnavailableSectionProps> = ({
  items,
  onClear,
  isMp,
  isTc,
}) => {
  const navigate = useAppStore((s) => s.navigate);

  if (items.length === 0) return null;

  return (
    <section className="bg-card rounded-card p-[12px]">
      <div className="flex items-center justify-between gap-[8px] mb-[8px]">
        <h3 className="text-[15px] leading-[22px] font-bold text-heading">
          {isTc ? '失效商品' : 'Unavailable items'}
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
        {items.map((item) => (
          <div key={item.id} className="flex items-center gap-[12px] py-[8px] first:pt-0 last:pb-0">
            {/* 1. 20x20 Disabled Circle */}
            <span
              aria-disabled="true"
              className="w-[20px] h-[20px] rounded-full border-[1.5px] border-[#D6D6D6] bg-white shrink-0 inline-block"
            />

            {/* 2. 76x76 Sold-Out Thumbnail with centered Out of stock pill */}
            <button
              type="button"
              onClick={() => navigate('pdp', item.productId)}
              className="w-[76px] h-[76px] relative shrink-0 flex items-center justify-center rounded-sm-token bg-white overflow-hidden"
            >
              <img
                src={item.image}
                alt=""
                className="w-[68px] h-[68px] object-contain opacity-55"
              />
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[24px] px-[10px] rounded-full bg-black/50 text-white text-[11px] leading-[14px] font-medium whitespace-nowrap inline-flex items-center justify-center">
                {tc('Out of stock', isTc)}
              </span>
            </button>

            {/* 3. Always-visible Related Products card */}
            <div
              className={`flex-1 min-w-0 p-[10px] rounded-card ${
                isMp ? 'bg-[#F7F5F0]' : 'bg-[#F7F7F7]'
              }`}
            >
              <button
                type="button"
                onClick={() => navigate('categories')}
                className="w-full flex items-center justify-between mb-[8px] active:opacity-75 transition-opacity"
              >
                <span className="text-[12px] leading-[16px] text-[#3D3D3D]">
                  {tc('Related Products', isTc)}
                </span>
                <BrandIcon name="chevron-right" size={14} color="#666666" />
              </button>

              <div className="grid grid-cols-3 gap-[6px]">
                {item.relatedIds.slice(0, 3).map((id) => {
                  const prod = PRODUCTS.find((p) => p.id === id);
                  if (!prod) return null;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => navigate('pdp', prod.id)}
                      className="aspect-square bg-white rounded-sm-token p-[4px] flex items-center justify-center overflow-hidden active:opacity-80 transition-opacity"
                    >
                      <img
                        src={prod.image}
                        alt={prod.name}
                        className="w-full h-full object-contain"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
