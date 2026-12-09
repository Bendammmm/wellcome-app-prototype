import React, { useEffect, useMemo, useState } from 'react';
import { BottomSheetDrawer } from '../../components/shared/BottomSheetDrawer';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { PriceBlock } from '../../components/shared/PriceBlock';
import { QuantityStepper } from '../../components/shared/QuantityStepper';
import { getEffectiveItemMeta } from '../../data/catalog';
import { useI18n } from '../../i18n';
import { useAppStore } from '../../store/useAppStore';
import type { OrderLineItem, OrderRecord } from '../../types';

export interface BuyAgainDrawerProps {
  open: boolean;
  order: OrderRecord | null;
  onClose: () => void;
}

interface DraftBuyAgainRow {
  key: string;
  lineItem: OrderLineItem;
  checked: boolean;
  qty: number;
  isOutOfStock: boolean;
}

function buildInitialRows(order: OrderRecord | null): DraftBuyAgainRow[] {
  if (!order) return [];
  return order.lineItems.map((li) => {
    const meta = getEffectiveItemMeta(li.productId, li.variantId);
    const isOutOfStock = Boolean(
      meta.product.isOutOfStock || meta.product.badge === 'Out of stock'
    );
    return {
      key: li.key,
      lineItem: li,
      checked: !isOutOfStock,
      qty: Math.max(1, li.qty),
      isOutOfStock,
    };
  });
}

/**
 * Design-System-Compliant Buy Again Product Selection Sheet
 * Follows `Product list - cart` checked row spec & `Cart button` bottom bar standard:
 * - Built on `<BottomSheetDrawer />` (`--radius-sheet`: `16px` WE / `0px` MP)
 * - `24x24` `checkbox-checked` (`✓`) / `checkbox-blank` + `64x64` product thumbnail
 * - `font-product-name` 2-line title + pack size + `<PriceBlock size="sm" />` + inline `<QuantityStepper min={1} />`
 * - Sticky footer: `[✓ All · Selected: N]` + `h-[48px]` `"Add to Cart (N)"` primary CTA
 */
export const BuyAgainDrawer: React.FC<BuyAgainDrawerProps> = ({
  open,
  order,
  onClose,
}) => {
  const { isTc, isMp, t } = useI18n();
  const addToCart = useAppStore((s) => s.addToCart);
  const showToast = useAppStore((s) => s.showToast);
  const navigate = useAppStore((s) => s.navigate);

  const [rows, setRows] = useState<DraftBuyAgainRow[]>(() => buildInitialRows(order));

  useEffect(() => {
    if (open && order) {
      setRows(buildInitialRows(order));
    }
  }, [open, order]);

  const selectableRows = useMemo(
    () => rows.filter((r) => !r.isOutOfStock),
    [rows]
  );

  const checkedRows = useMemo(
    () => selectableRows.filter((r) => r.checked),
    [selectableRows]
  );

  const allSelectableChecked =
    selectableRows.length > 0 && checkedRows.length === selectableRows.length;

  const selectedTotalQty = useMemo(
    () => checkedRows.reduce((sum, r) => sum + r.qty, 0),
    [checkedRows]
  );

  const handleToggleRow = (key: string) => {
    setRows((prev) =>
      prev.map((row) =>
        row.key === key && !row.isOutOfStock
          ? { ...row, checked: !row.checked }
          : row
      )
    );
  };

  const handleQtyChange = (key: string, nextQty: number) => {
    const clamped = Math.max(1, Math.min(99, nextQty));
    setRows((prev) =>
      prev.map((row) =>
        row.key === key && !row.isOutOfStock ? { ...row, qty: clamped } : row
      )
    );
  };

  const handleToggleAll = () => {
    const nextChecked = !allSelectableChecked;
    setRows((prev) =>
      prev.map((row) =>
        row.isOutOfStock ? row : { ...row, checked: nextChecked }
      )
    );
  };

  const handleConfirmAddToCart = () => {
    if (checkedRows.length === 0) return;
    for (const row of checkedRows) {
      addToCart(row.lineItem.productId, row.qty, row.lineItem.variantId, true);
    }
    showToast(
      isTc
        ? `已將 ${selectedTotalQty} 件復購商品加入購物車`
        : `Added ${selectedTotalQty} ${selectedTotalQty === 1 ? 'item' : 'items'} to cart`
    );
    onClose();
    navigate('cart');
  };

  return (
    <BottomSheetDrawer
      open={open && Boolean(order)}
      onClose={onClose}
      title={t('Select products')}
      maxHeightClass="max-h-[84dvh]"
      footer={
        <div className="flex items-center justify-between gap-[12px]">
          <button
            type="button"
            role="checkbox"
            aria-checked={allSelectableChecked}
            disabled={selectableRows.length === 0}
            onClick={handleToggleAll}
            className="inline-flex items-center gap-[8px] py-[2px] text-left shrink-0 active:opacity-75 disabled:opacity-40"
          >
            <BrandIcon
              name={allSelectableChecked ? 'checkbox-checked' : 'checkbox-blank'}
              size={22}
              color={
                allSelectableChecked ? 'var(--color-brand-primary)' : '#C7C7C7'
              }
            />
            <div className="flex flex-col">
              <span className="text-[14px] leading-[18px] font-medium text-[#1A1A1A]">
                {t('All')}
              </span>
              <span className="text-[11px] leading-[15px] text-[#666666] tabular-nums">
                {isTc
                  ? `已選：${selectedTotalQty}`
                  : `Selected: ${selectedTotalQty}`}
              </span>
            </div>
          </button>

          <button
            type="button"
            disabled={selectedTotalQty === 0}
            onClick={handleConfirmAddToCart}
            className="h-[48px] px-[24px] rounded-btn bg-brand text-on-brand text-[16px] leading-[24px] font-bold inline-flex items-center justify-center whitespace-nowrap active:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
          >
            {isTc
              ? `加入購物車 (${selectedTotalQty})`
              : `Add to Cart (${selectedTotalQty})`}
          </button>
        </div>
      }
    >
      {/* Subtitle Context Strip */}
      <div className="bg-subtle px-[16px] py-[8px] border-b border-[var(--color-border-subtle)] flex items-center justify-between gap-[8px]">
        <span className="text-[12px] leading-[16px] text-[#666666]">
          {t('Select items and quantities to add to cart')}
        </span>
        {order && (
          <span className="text-[11px] leading-[15px] text-[#858585] tabular-nums shrink-0">
            #{isMp ? order.id.replace(/^WE/, 'MP') : order.id}
          </span>
        )}
      </div>

      {/* Checked Product List Rows (`Product list - cart` spec) */}
      <div className="bg-card px-[16px] divide-y divide-[var(--color-border-subtle)]">
        {rows.map((row) => {
          const { lineItem, checked, qty, isOutOfStock } = row;
          const meta = getEffectiveItemMeta(lineItem.productId, lineItem.variantId);
          const displayTitle =
            isTc && meta.product.nameTc
              ? meta.product.nameTc
              : t(lineItem.name || meta.title);
          const displaySpec = lineItem.shortSpec ?? meta.product.shortSpec;

          return (
            <div
              key={row.key}
              className="py-[12px] flex items-center gap-[10px]"
            >
              <button
                type="button"
                role="checkbox"
                aria-checked={checked && !isOutOfStock}
                aria-label={displayTitle}
                disabled={isOutOfStock}
                onClick={() => handleToggleRow(row.key)}
                className="w-[24px] h-[24px] flex items-center justify-center shrink-0 active:scale-95 transition-transform disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <BrandIcon
                  name={checked && !isOutOfStock ? 'checkbox-checked' : 'checkbox-blank'}
                  size={22}
                  color={
                    checked && !isOutOfStock
                      ? 'var(--color-brand-primary)'
                      : '#C7C7C7'
                  }
                />
              </button>

              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => handleToggleRow(row.key)}
                className="w-[64px] h-[64px] rounded-card bg-white border border-[var(--color-border-subtle)] p-[4px] flex items-center justify-center shrink-0 overflow-hidden active:opacity-85"
              >
                <img
                  src={lineItem.image || meta.image}
                  alt={displayTitle}
                  className={`w-full h-full object-contain ${
                    isOutOfStock ? 'opacity-45' : ''
                  }`}
                />
              </button>

              <div className="flex-1 min-w-0 min-h-[64px] flex flex-col justify-between gap-[6px]">
                <div>
                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => handleToggleRow(row.key)}
                    className="text-left block w-full"
                  >
                    <p
                      className={`text-[14px] leading-[20px] font-product-name line-clamp-2 ${
                        isOutOfStock ? 'text-[#969696]' : 'text-[#1A1A1A]'
                      }`}
                    >
                      {displayTitle}
                    </p>
                  </button>
                  {displaySpec && (
                    <p className="text-[12px] leading-[16px] text-[#666666] mt-[2px] truncate">
                      {t(displaySpec)}
                    </p>
                  )}
                </div>

                <div className="flex items-end justify-between gap-[8px]">
                  <PriceBlock
                    price={meta.price}
                    originalPrice={meta.originalPrice}
                    unitPriceText={meta.unitPriceText}
                    size="sm"
                  />

                  {isOutOfStock ? (
                    <span className="px-[8px] py-[2px] rounded-xs-token bg-subtle text-[11px] leading-[16px] font-medium text-[#858585] shrink-0">
                      {t('Out of stock')}
                    </span>
                  ) : (
                    <QuantityStepper
                      value={qty}
                      onChange={(next) => handleQtyChange(row.key, next)}
                      min={1}
                      size="sm"
                    />
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </BottomSheetDrawer>
  );
};
