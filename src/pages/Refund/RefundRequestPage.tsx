import React, { useEffect, useMemo, useState } from 'react';
import { BottomSheetDrawer } from '../../components/shared/BottomSheetDrawer';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { useI18n } from '../../i18n';
import { useAppStore } from '../../store/useAppStore';
import { getOrdersWithOfflineFallback } from '../Orders/orderDemoFallback';
import {
  PHOTO_SWATCHES,
  REFUND_REASON_OPTIONS,
  buildRefundDraftsFromOrder,
  type RefundItemDraft,
} from './refundState';

function splitPrice(price: number) {
  const [intPart, decPart] = price.toFixed(2).split('.');
  return { intPart, decPart: `.${decPart}` };
}

export const RefundRequestPage: React.FC = () => {
  const { isTc, isMp, t } = useI18n();
  const goBack = useAppStore((s) => s.goBack);
  const navigate = useAppStore((s) => s.navigate);
  const showToast = useAppStore((s) => s.showToast);
  const storeOrders = useAppStore((s) => s.orders);
  const activeOrderId = useAppStore((s) => s.activeOrderId);
  const submitRefundRequest = useAppStore((s) => s.submitRefundRequest);

  const orders = useMemo(
    () => getOrdersWithOfflineFallback(storeOrders),
    [storeOrders]
  );

  const targetOrder =
    orders.find((o) => o.id === activeOrderId) ??
    orders.find((o) => o.lineItems.some((li) => li.qty > (li.refundedQty ?? 0))) ??
    orders[0] ??
    null;

  const buildLocalizedDrafts = () =>
    targetOrder
      ? buildRefundDraftsFromOrder(targetOrder).map((draft) => ({
          ...draft,
          issueDetails: t(draft.issueDetails),
        }))
      : [];

  const [items, setItems] = useState<RefundItemDraft[]>(buildLocalizedDrafts);
  const [reasonPickerItemId, setReasonPickerItemId] = useState<string | null>(null);

  useEffect(() => {
    setItems(buildLocalizedDrafts());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetOrder?.id, isTc]);

  const selectedItems = items.filter((i) => i.selected);
  const allSelected = items.length > 0 && selectedItems.length === items.length;
  const rawItemSubtotal = Number(
    selectedItems.reduce((sum, item) => sum + item.unitPrice * item.qty, 0).toFixed(2)
  );
  const packagingFee =
    selectedItems.length > 0 ? (targetOrder?.packagingFee ?? 2) : 0;
  const uncappedRefundTotal = Number((rawItemSubtotal + packagingFee).toFixed(2));
  const cappedRefundTotal = targetOrder
    ? Math.min(targetOrder.total, uncappedRefundTotal)
    : uncappedRefundTotal;
  const isRefundCapped = Boolean(
    targetOrder && uncappedRefundTotal > targetOrder.total
  );
  const totalFormatted = splitPrice(cappedRefundTotal);

  const toggleItemSelected = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, selected: !item.selected } : item
      )
    );
  };

  const toggleSelectAll = () => {
    const next = !allSelected;
    setItems((prev) => prev.map((item) => ({ ...item, selected: next })));
  };

  const updateItemQty = (id: string, delta: number) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextQty = Math.min(item.maxQty, Math.max(1, item.qty + delta));
        return { ...item, qty: nextQty };
      })
    );
  };

  const updateItemDetails = (id: string, text: string) => {
    const clipped = text.slice(0, 1000);
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, issueDetails: clipped } : item
      )
    );
  };

  const handleAddPhoto = (id: string) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        if (item.photos.length >= 6) {
          showToast(t('Maximum 6 proof photos per item'));
          return item;
        }
        const nextIndex = item.photos.length + 1;
        return {
          ...item,
          photos: [
            ...item.photos,
            {
              id: `p-${Date.now()}`,
              label: `Photo ${nextIndex}`,
              bg: PHOTO_SWATCHES[(nextIndex - 1) % PHOTO_SWATCHES.length],
            },
          ],
        };
      })
    );
  };

  const handleRemovePhoto = (itemId: string, photoId: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? { ...item, photos: item.photos.filter((p) => p.id !== photoId) }
          : item
      )
    );
  };

  const handleSubmit = () => {
    if (!targetOrder) {
      showToast(t('No eligible order found'));
      return;
    }
    if (selectedItems.length === 0) {
      showToast(t('Please select at least 1 item to refund'));
      return;
    }
    const missingDetails = selectedItems.find((i) => !i.issueDetails.trim());
    if (missingDetails) {
      showToast(
        isTc
          ? `請填寫「${t(missingDetails.name)}」的問題詳情`
          : `Please enter issue details for ${missingDetails.name}`
      );
      return;
    }

    const appliedPackagingFee = targetOrder.packagingFee ?? 2;
    const pickupServiceFee = 0;
    const totalRefund = Math.min(
      targetOrder.total,
      Number((rawItemSubtotal + appliedPackagingFee).toFixed(2))
    );

    submitRefundRequest(targetOrder.id, {
      reasonSummary: selectedItems[0].reason,
      issueDetails: selectedItems[0].issueDetails.trim(),
      items: selectedItems.map((item) => ({
        lineKey: item.lineKey,
        productId: item.productId,
        name: item.name,
        shortSpec: item.subtitle,
        image: item.image,
        unitPrice: item.unitPrice,
        originalPrice: item.originalPrice,
        qty: item.qty,
        reason: item.reason,
        issueDetails: item.issueDetails.trim(),
        photos: item.photos,
      })),
      itemSubtotal: rawItemSubtotal,
      packagingFee: appliedPackagingFee,
      pickupServiceFee,
      totalRefund,
    });
    navigate('refund-success');
  };

  const activeReasonItem = items.find((i) => i.id === reasonPickerItemId) ?? null;

  const fulfillmentLabel = t(
    targetOrder
      ? targetOrder.channel === 'instore'
        ? 'In-Store Purchase'
        : targetOrder.fulfillmentMode === 'click_and_collect'
          ? 'Click & Collect'
          : 'Home Delivery'
      : 'Home Delivery'
  );

  return (
    <div className="min-h-dvh bg-canvas pb-[136px] flex flex-col">
      {/* Top White Navigation Bar */}
      <header className="sticky top-0 z-20 bg-card pt-[env(safe-area-inset-top)] border-b border-[#F2F2F2]">
        <div className="h-[48px] px-[12px] flex items-center">
          <button
            type="button"
            aria-label="Go back"
            onClick={goBack}
            className="w-[36px] h-[36px] flex items-center justify-center rounded-full active:bg-subtle shrink-0"
          >
            <BrandIcon name="chevron-left" size={24} color="#1A1A1A" />
          </button>
          <h1 className="flex-1 text-center text-[16px] leading-[24px] font-bold app-nav-title text-heading">
            {t('Request Refund')}
          </h1>
          <div className="w-[36px] h-[36px] shrink-0" />
        </div>
      </header>

      {/* Section Title: Fulfillment (right-side Order #... removed per 1:1 spec) */}
      <div className="bg-card border-b border-[#E6E6E6] px-[16px] py-[12px] flex items-center">
        <h2 className="text-[16px] leading-[24px] font-bold font-heading text-heading">
          {fulfillmentLabel}
        </h2>
      </div>

      {items.length === 0 ? (
        <div className="m-[12px] bg-card rounded-card p-[24px] text-center space-y-[12px]">
          <p className="text-[14px] font-semibold text-[#1A1A1A]">
            {t(
              targetOrder
                ? 'All items in this order have already been submitted for refund.'
                : 'No orders available for refund.'
            )}
          </p>
          <button
            type="button"
            onClick={() => navigate('order-list')}
            className="h-[38px] px-[20px] rounded-btn bg-brand text-on-brand text-[13px] font-semibold"
          >
            {t('View My Orders')}
          </button>
        </div>
      ) : (
        /* Refund Item List + Per-item Reason & Evidence Cards */
        <div className="flex flex-col gap-[8px]">
          {items.map((item) => {
            const priceParts = splitPrice(item.unitPrice);
            const itemRefundTotal = (item.unitPrice * item.qty).toFixed(2);

            return (
              <div key={item.id} className="flex flex-col gap-[8px]">
                {/* Product Row Card */}
                <div className="bg-card px-[20px] py-[8px]">
                  <div className="flex items-start gap-[8px] py-[4px]">
                    {/* Multi-select Checkbox (`checkbox-checked` ✓) */}
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={item.selected}
                      aria-label={item.selected ? 'Deselect item' : 'Select item'}
                      onClick={() => toggleItemSelected(item.id)}
                      className="self-stretch flex items-center shrink-0"
                    >
                      <BrandIcon
                        name={item.selected ? 'checkbox-checked' : 'checkbox-blank'}
                        size={22}
                        color={
                          item.selected ? 'var(--color-brand-primary)' : '#C7C7C7'
                        }
                      />
                    </button>

                    {/* Product Thumbnail 76x76 */}
                    <div className="w-[76px] h-[76px] rounded-sm-token bg-white overflow-hidden shrink-0">
                      <img
                        src={item.image}
                        alt={t(item.name)}
                        className="w-full h-full object-contain"
                      />
                    </div>

                    {/* Product Info + Stepper */}
                    <div className="flex-1 min-w-0 flex flex-col gap-[8px]">
                      <div className="flex flex-col gap-[2px]">
                        <p className="text-[14px] leading-[20px] font-product-name text-[#1A1A1A]">
                          {t(item.name)}
                        </p>
                        {item.subtitle && (
                          <p className="text-[12px] leading-[16px] text-[#969696]">
                            {t(item.subtitle)}
                          </p>
                        )}
                      </div>

                      <div className="flex items-end justify-between gap-[8px]">
                        <div className="flex flex-col items-start gap-[2px]">
                          <div className="flex items-end gap-[4px]">
                            <div className="flex items-start font-bold font-price text-price leading-none">
                              <span className="text-[10px] leading-[12px] mt-[1px]">
                                $
                              </span>
                              <span className="text-[16px] leading-[16px]">
                                {priceParts.intPart}
                              </span>
                              <span className="text-[10px] leading-[12px] mt-[1px]">
                                {priceParts.decPart}
                              </span>
                            </div>
                            {item.originalPrice && (
                              <span className="text-[10px] leading-[12px] text-[#969696] line-through">
                                ${item.originalPrice.toFixed(2)}
                              </span>
                            )}
                          </div>
                          {item.savedText && (
                            <span className="bg-brand-50 text-brand text-[10px] leading-[14px] px-[4px] py-[2px] rounded-xs-token">
                              {t(item.savedText)}
                            </span>
                          )}
                        </div>

                        {/* Quantity Stepper */}
                        <div className="inline-flex items-center gap-[4px] shrink-0">
                          <button
                            type="button"
                            aria-label="Decrease refund quantity"
                            disabled={item.qty <= 1}
                            onClick={() => updateItemQty(item.id, -1)}
                            className="w-[24px] h-[24px] rounded-xs-token bg-subtle flex items-center justify-center disabled:opacity-40 active:bg-[#E5E5E5]"
                          >
                            <BrandIcon name="minus" size={14} color="#1A1A1A" />
                          </button>
                          <span className="w-[32px] text-center text-[16px] leading-[20px] text-[#1A1A1A] tabular-nums">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            aria-label="Increase refund quantity"
                            disabled={item.qty >= item.maxQty}
                            onClick={() => updateItemQty(item.id, 1)}
                            className="w-[24px] h-[24px] rounded-xs-token bg-subtle flex items-center justify-center disabled:opacity-40 active:bg-[#E5E5E5]"
                          >
                            <BrandIcon name="plus" size={14} color="#1A1A1A" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Gift sub-row if present */}
                  {item.gift && (
                    <div className="mt-[8px] pt-[8px] pl-[32px] flex items-center gap-[8px]">
                      <div className="w-[48px] h-[48px] rounded-xs-token bg-white overflow-hidden shrink-0">
                        <img
                          src={item.gift.image}
                          alt={t(item.gift.name)}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col gap-[6px]">
                        <div className="flex items-center gap-[4px]">
                          <span className="border border-brand text-brand text-[10px] leading-[12px] px-[4px] py-[1px] rounded-xs-token shrink-0">
                            {t('Gift')}
                          </span>
                          <span className="text-[13px] leading-[18px] text-[#3D3D3D] truncate">
                            {t(item.gift.name)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-start font-bold font-price text-price leading-none">
                            <span className="text-[10px] leading-[12px] mt-[1px]">
                              $
                            </span>
                            <span className="text-[14px] leading-[14px]">0</span>
                            <span className="text-[10px] leading-[12px] mt-[1px]">
                              .00
                            </span>
                          </div>
                          <span className="text-[14px] text-[#1A1A1A]">
                            x{item.gift.qty}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Expanded Refund Form Cards (`var(--radius-card)`, semantic red `#E40032` required asterisks) */}
                {item.selected && (
                  <>
                    {/* Card 1: Reason, Refund Amount, Refund Method */}
                    <div className="mx-[8px] bg-card rounded-card p-[12px] flex flex-col gap-[14px]">
                      <div className="flex items-center justify-between gap-[8px]">
                        <span className="text-[14px] leading-[20px] text-[#1A1A1A] shrink-0 w-[96px]">
                          {t('Reason')} <span className="text-[#E40032]">*</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setReasonPickerItemId(item.id)}
                          className="flex-1 min-w-0 bg-card border border-[#D9D9D9] rounded-input px-[12px] py-[8px] flex items-center justify-between gap-[8px] active:bg-subtle"
                        >
                          <span className="text-[14px] leading-[20px] text-[#1A1A1A] truncate">
                            {t(item.reason)}
                          </span>
                          <BrandIcon
                            name="chevron-right"
                            size={16}
                            color="#858585"
                            className="shrink-0"
                          />
                        </button>
                      </div>

                      <div className="h-px bg-[#E6E6E6] w-full" />

                      <div className="flex items-center text-[14px] leading-[20px]">
                        <span className="text-[#6B6B6B] w-[118px] shrink-0">
                          {t('Refund amount')}
                        </span>
                        <span className="text-[#1A1A1A] font-normal tabular-nums">
                          HK${itemRefundTotal}
                        </span>
                      </div>

                      <div className="h-px bg-[#E6E6E6] w-full" />

                      <div className="flex items-start text-[14px] leading-[20px]">
                        <span className="text-[#6B6B6B] w-[118px] shrink-0">
                          {t('Refund method')}
                        </span>
                        <span className="text-[#1A1A1A] flex-1">
                          {t('Refunded to original payment method')}
                        </span>
                      </div>
                    </div>

                    {/* Card 2: Issue Details & Upload Proof */}
                    <div className="mx-[8px] bg-card rounded-card p-[12px] flex flex-col gap-[12px]">
                      <div className="flex flex-col gap-[6px]">
                        <label className="text-[14px] leading-[20px] text-[#1A1A1A]">
                          {t('Issue details')}{' '}
                          <span className="text-[#E40032]">*</span>
                        </label>
                        <textarea
                          value={item.issueDetails}
                          onChange={(e) =>
                            updateItemDetails(item.id, e.target.value)
                          }
                          rows={3}
                          placeholder={t('Describe the issue with this item...')}
                          className="w-full h-[76px] bg-subtle border border-[#D9D9D9] rounded-input px-[12px] py-[8px] text-[14px] leading-[20px] text-[#1A1A1A] resize-none outline-none focus:border-brand"
                        />
                        <div className="text-right text-[12px] leading-[16px] font-semibold text-[#6B6B6B] tabular-nums">
                          {item.issueDetails.length} / 1000
                        </div>
                      </div>

                      <div className="flex flex-col gap-[8px]">
                        <span className="text-[14px] leading-[20px] text-[#1A1A1A]">
                          {t('Upload proof')}{' '}
                          <span className="text-[#E40032]">*</span>
                        </span>
                        <div className="flex flex-wrap gap-[8px]">
                          {item.photos.map((photo) => (
                            <button
                              key={photo.id}
                              type="button"
                              onClick={() => handleRemovePhoto(item.id, photo.id)}
                              title="Tap to remove photo"
                              style={{ backgroundColor: photo.bg }}
                              className="w-[75px] h-[67px] rounded-card border border-[#D9D9D9] flex items-center justify-center text-[12px] text-[#6B6B6B] relative group active:opacity-80"
                            >
                              <span>{t(photo.label)}</span>
                              <span className="absolute -top-1.5 -right-1.5 w-[16px] h-[16px] rounded-full bg-[#1A1A1A]/75 text-white text-[10px] flex items-center justify-center">
                                ×
                              </span>
                            </button>
                          ))}
                          {item.photos.length < 6 && (
                            <button
                              type="button"
                              onClick={() => handleAddPhoto(item.id)}
                              className="w-[75px] h-[67px] rounded-card border border-dashed border-[#D9D9D9] bg-card flex flex-col items-center justify-center gap-[2px] active:bg-subtle"
                            >
                              <BrandIcon name="plus" size={18} color="#858585" />
                              <span className="text-[12px] leading-[16px] text-[#6B6B6B]">
                                {t('Add')}
                              </span>
                            </button>
                          )}
                        </div>
                        <p className="text-[12px] leading-[16px] text-[#6B6B6B]">
                          {t('Up to 6 photos, 10 MB each')}
                        </p>
                      </div>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Fixed Bottom Submit Bar */}
      {items.length > 0 && (
        <div className="app-fixed-bar bottom-0 z-30 bg-card shadow-[0_-2px_6px_rgba(0,0,0,0.08)] px-[12px] pt-[12px] pb-[max(14px,env(safe-area-inset-bottom))] flex flex-col gap-[12px]">
          <div className="flex items-center justify-between gap-[8px]">
            <button
              type="button"
              role="checkbox"
              aria-checked={allSelected}
              onClick={toggleSelectAll}
              className="flex items-center gap-[6px] shrink-0 active:opacity-75"
            >
              <BrandIcon
                name={allSelected ? 'checkbox-checked' : 'checkbox-blank'}
                size={22}
                color={allSelected ? 'var(--color-brand-primary)' : '#C7C7C7'}
              />
              <span className="text-[14px] leading-[20px] text-[#666666]">
                {t('All')}
              </span>
            </button>

            <div className="flex flex-col items-end gap-[2px]">
              <div className="flex items-center gap-[4px]">
                <span className="text-[12px] leading-[16px] text-[#6B6B6B] mr-[4px]">
                  {t('Total refund')}
                </span>
                <span className="text-[16px] leading-[24px] font-bold text-[#1A1A1A]">
                  {t('Total:')}
                </span>
                <div className="flex items-start font-bold font-price text-price leading-none tabular-nums">
                  <span className="text-[14px] leading-[18px]">$</span>
                  <span className="text-[18px] leading-[20px]">
                    {totalFormatted.intPart}
                  </span>
                  <span className="text-[12px] leading-[16px]">
                    {totalFormatted.decPart}
                  </span>
                </div>
              </div>
              <span className="text-[11px] leading-[15px] text-[#6B6B6B]">
                {isTc
                  ? `已選 ${selectedItems.length} 件貨品`
                  : `${selectedItems.length} ${selectedItems.length === 1 ? 'item' : 'items'}`}
                {isRefundCapped && targetOrder
                  ? isTc
                    ? ` · 上限為訂單實付 $${targetOrder.total.toFixed(2)}`
                    : ` · capped at paid $${targetOrder.total.toFixed(2)}`
                  : ''}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            className={`w-full rounded-btn bg-brand text-on-brand flex items-center justify-center active:opacity-90 transition-opacity ${
              isMp
                ? 'h-[48px] text-[16px] leading-[24px] font-bold'
                : 'h-[38px] text-[13px] leading-[18px] font-semibold'
            }`}
          >
            {t('Submit')}
          </button>
        </div>
      )}

      {/* Reason Picker Bottom Sheet */}
      <BottomSheetDrawer
        open={Boolean(activeReasonItem)}
        onClose={() => setReasonPickerItemId(null)}
        title={t('Select Refund Reason')}
      >
        <div className="p-[16px] flex flex-col gap-[8px]">
          {REFUND_REASON_OPTIONS.map((option) => {
            const active = activeReasonItem?.reason === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => {
                  if (!activeReasonItem) return;
                  setItems((prev) =>
                    prev.map((item) =>
                      item.id === activeReasonItem.id
                        ? { ...item, reason: option }
                        : item
                    )
                  );
                  setReasonPickerItemId(null);
                }}
                className={`w-full text-left px-[14px] py-[12px] rounded-card border text-[14px] flex items-center justify-between ${
                  active
                    ? 'border-brand bg-brand-50 text-brand font-semibold'
                    : 'border-[#E6E6E6] bg-card text-[#1A1A1A]'
                }`}
              >
                <span>{t(option)}</span>
                {active && (
                  <BrandIcon
                    name="check"
                    size={16}
                    color="var(--color-brand-primary)"
                  />
                )}
              </button>
            );
          })}
        </div>
      </BottomSheetDrawer>
    </div>
  );
};
