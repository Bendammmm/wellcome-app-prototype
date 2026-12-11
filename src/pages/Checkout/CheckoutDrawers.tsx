import React, { useEffect, useState } from 'react';
import { BottomSheetDrawer } from '../../components/shared/BottomSheetDrawer';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { getEffectiveItemMeta } from '../../data/catalog';
import { useI18n } from '../../i18n/mpTc';
import type { CartItem, FulfillmentMode } from '../../types';
import {
  DELIVERY_DATES,
  DELIVERY_TIME_SLOTS,
  OUT_OF_STOCK_OPTIONS,
  PAYMENT_METHODS,
  PICKUP_TIME_SLOTS,
  type DiscountChoice,
  type PaymentMethodOption,
} from './checkoutAssets';

/* ─── 1. Delivery / Pick-up Date & Time Drawer ─── */
interface TimeSlotDrawerProps {
  open: boolean;
  onClose: () => void;
  fulfillmentMode: FulfillmentMode;
  selectedDateId: string;
  selectedSlotId: string;
  onConfirm: (dateId: string, slotId: string, label: string) => void;
}

export const TimeSlotDrawer: React.FC<TimeSlotDrawerProps> = ({
  open,
  onClose,
  fulfillmentMode,
  selectedDateId,
  selectedSlotId,
  onConfirm,
}) => {
  const { isMp, t } = useI18n();
  const isDelivery = fulfillmentMode === 'delivery';
  const slots = isDelivery ? DELIVERY_TIME_SLOTS : PICKUP_TIME_SLOTS;

  const [draftDateId, setDraftDateId] = useState(selectedDateId);
  const [draftSlotId, setDraftSlotId] = useState(selectedSlotId || slots[0].id);

  useEffect(() => {
    if (open) {
      setDraftDateId(selectedDateId);
      setDraftSlotId(
        slots.some((s) => s.id === selectedSlotId) ? selectedSlotId : slots[0].id
      );
    }
  }, [open, selectedDateId, selectedSlotId, slots]);

  const handleContinue = () => {
    const dateObj = DELIVERY_DATES.find((d) => d.id === draftDateId) ?? DELIVERY_DATES[0];
    const slotObj = slots.find((s) => s.id === draftSlotId) ?? slots[0];
    onConfirm(dateObj.id, slotObj.id, `${t(dateObj.fullLabel)}, ${t(slotObj.label)}`);
    onClose();
  };

  return (
    <BottomSheetDrawer
      open={open}
      onClose={onClose}
      hideHeader
      footer={
        <button
          type="button"
          onClick={handleContinue}
          className="w-full h-[48px] rounded-btn bg-brand text-on-brand text-[16px] leading-[24px] font-bold active:opacity-90 transition-opacity"
        >
          {t('Continue')}
        </button>
      }
    >
      <div className="bg-card h-[48px] px-[12px] flex items-center gap-[8px]">
        <button
          type="button"
          aria-label={t('Close')}
          onClick={onClose}
          className="w-[36px] h-[36px] flex items-center justify-center shrink-0"
        >
          <BrandIcon name="close" size={24} color="#1A1A1A" />
        </button>
        <h3 className="flex-1 text-center text-[16px] leading-[24px] font-bold text-heading font-heading truncate">
          {isDelivery
            ? t('Select delivery date & time')
            : t('Select pick-up date & time')}
        </h3>
        <div className="w-[36px] h-[36px] shrink-0" />
      </div>

      {/* Horizontal Date Selector: Selected card keeps #FFFFFF bg + 2px brand border; numbers 10..15 use 16px font-heading on MP */}
      <div className="bg-card px-[16px] pt-[8px] pb-[32px] flex items-center gap-[12px] overflow-x-auto no-scrollbar">
        {DELIVERY_DATES.map((date) => {
          const active = draftDateId === date.id;
          return (
            <button
              key={date.id}
              type="button"
              onClick={() => setDraftDateId(date.id)}
              className={`relative shrink-0 rounded-sm-token px-[20px] py-[8px] bg-card flex flex-col items-center justify-center text-center transition-colors ${
                active
                  ? 'border-2 border-brand text-brand'
                  : 'border border-[#808080] text-[#666666]'
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-[5px] right-[5px] w-[7px] h-[7px] rounded-full bg-[#2C8232]"
                />
              )}
              <span className="text-[12px] leading-[16px] font-semibold">
                {t(date.weekday)}
              </span>
              <span
                className={`text-[16px] leading-[24px] font-bold ${
                  isMp ? 'font-heading' : ''
                }`}
              >
                {date.day}
              </span>
              <span className="text-[12px] leading-[16px] font-semibold">
                {t(date.month)}
              </span>
              {date.subLabel && (
                <span
                  className={`absolute left-1/2 -translate-x-1/2 top-[76px] text-[12px] leading-[16px] font-bold whitespace-nowrap ${
                    active ? 'text-brand' : 'text-[#666666]'
                  }`}
                >
                  {t(date.subLabel)}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Time Slot Radio List (`radio-checked` center dot) */}
      <div className="bg-card border-t border-default p-[16px] flex flex-col gap-[12px]">
        {slots.map((slot) => {
          const active = draftSlotId === slot.id;
          return (
            <button
              key={slot.id}
              type="button"
              onClick={() => setDraftSlotId(slot.id)}
              className="h-[48px] w-full flex items-center gap-[12px] text-left"
            >
              <BrandIcon
                name={active ? 'radio-checked' : 'radio-blank'}
                size={22}
                color={active ? 'var(--color-brand-primary)' : '#858585'}
              />
              <span
                className={`text-[14px] leading-[20px] font-bold ${
                  active ? 'text-brand' : 'text-[#444444]'
                }`}
              >
                {t(slot.label)}
              </span>
            </button>
          );
        })}
      </div>
    </BottomSheetDrawer>
  );
};

/* ─── 2. Order Product Listing Drawer ─── */
interface OrderItemsDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
}

export const OrderItemsDrawer: React.FC<OrderItemsDrawerProps> = ({
  open,
  onClose,
  items,
}) => {
  const { isTc, t } = useI18n();

  return (
    <BottomSheetDrawer open={open} onClose={onClose} hideHeader maxHeightClass="max-h-[82dvh]">
      <div className="bg-card h-[48px] px-[12px] flex items-center gap-[8px] sticky top-0 z-10 border-b border-subtle">
        <button
          type="button"
          aria-label={t('Close')}
          onClick={onClose}
          className="w-[36px] h-[36px] flex items-center justify-center shrink-0"
        >
          <BrandIcon name="close" size={24} color="#1A1A1A" />
        </button>
        <h3 className="flex-1 text-center text-[16px] leading-[24px] font-bold text-heading font-heading">
          {t('Items')}
        </h3>
        <div className="w-[36px] h-[36px] shrink-0" />
      </div>

      <div className="px-[16px] py-[8px] flex flex-col gap-[12px] pb-[24px]">
        {items.map((item) => {
          const meta = getEffectiveItemMeta(item.productId, item.variantId);
          const lineTotal = (meta.price * item.qty).toFixed(2);
          const [intPart, decPart] = lineTotal.split('.');
          const origLineTotal =
            meta.originalPrice && meta.originalPrice > meta.price
              ? (meta.originalPrice * item.qty).toFixed(2)
              : null;

          return (
            <div key={item.key} className="py-[8px] flex items-start gap-[8px]">
              <div className="w-[56px] h-[53px] rounded-xs-token border border-default bg-white overflow-hidden shrink-0 flex items-center justify-center p-0.5">
                <img
                  src={meta.image}
                  alt={meta.title}
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="flex-1 min-w-0 flex flex-col gap-[8px]">
                <p className="text-[14px] leading-[20px] font-product-name text-[#1A1A1A] line-clamp-2">
                  {t(meta.title)}
                </p>

                <div className="flex items-end justify-between gap-2">
                  <span className="text-[14px] leading-[20px] font-normal text-[#1A1A1A]">
                    {isTc ? `數量：${item.qty}` : `Qty: ${item.qty}`}
                  </span>

                  <div className="flex items-baseline gap-[4px]">
                    {origLineTotal && (
                      <span className="text-[10px] leading-[12px] text-[#969696] line-through">
                        &#36;{origLineTotal}
                      </span>
                    )}
                    <span className="inline-flex items-baseline font-bold text-price font-price">
                      <span className="text-[10px] leading-[12px]">&#36;</span>
                      <span className="text-[16px] leading-[16px]">{intPart}</span>
                      <span className="text-[10px] leading-[12px]">.{decPart}</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </BottomSheetDrawer>
  );
};

/* ─── 3. Remarks Drawer ─── */
interface RemarksDrawerProps {
  open: boolean;
  onClose: () => void;
  allowPhone: boolean;
  allowKnock: boolean;
  note: string;
  onConfirm: (next: { allowPhone: boolean; allowKnock: boolean; note: string }) => void;
}

export const RemarksDrawer: React.FC<RemarksDrawerProps> = ({
  open,
  onClose,
  allowPhone,
  allowKnock,
  note,
  onConfirm,
}) => {
  const { t } = useI18n();
  const [draftPhone, setDraftPhone] = useState(allowPhone);
  const [draftKnock, setDraftKnock] = useState(allowKnock);
  const [draftNote, setDraftNote] = useState(note);

  useEffect(() => {
    if (open) {
      setDraftPhone(allowPhone);
      setDraftKnock(allowKnock);
      setDraftNote(note);
    }
  }, [open, allowPhone, allowKnock, note]);

  const handleSave = () => {
    onConfirm({ allowPhone: draftPhone, allowKnock: draftKnock, note: draftNote.trim() });
    onClose();
  };

  return (
    <BottomSheetDrawer
      open={open}
      onClose={onClose}
      hideHeader
      footer={
        <button
          type="button"
          onClick={handleSave}
          className="w-full h-[48px] rounded-btn bg-brand text-on-brand text-[16px] leading-[24px] font-bold active:opacity-90 transition-opacity"
        >
          {t('Confirm')}
        </button>
      }
    >
      <div className="bg-canvas">
        <div className="bg-canvas h-[48px] px-[12px] flex items-center gap-[8px]">
          <button
            type="button"
            aria-label={t('Close')}
            onClick={onClose}
            className="w-[36px] h-[36px] flex items-center justify-center shrink-0"
          >
            <BrandIcon name="close" size={24} color="#1A1A1A" />
          </button>
          <h3 className="flex-1 text-center text-[16px] leading-[24px] font-bold text-heading font-heading">
            {t('Remarks')}
          </h3>
          <div className="w-[36px] h-[36px] shrink-0" />
        </div>

        <div className="px-[12px] py-[8px] pb-[16px] flex flex-col gap-[8px]">
          <div className="bg-card rounded-card p-[12px] flex flex-col gap-[8px]">
            <div className="py-[4px] flex items-center justify-between gap-[8px]">
              <span className="text-[14px] leading-[20px] text-[#3D3D3D]">
                {t('Contact me by phone.')}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={draftPhone}
                onClick={() => setDraftPhone((v) => !v)}
                className={`w-[50px] h-[30px] rounded-full p-[2px] transition-colors shrink-0 flex items-center ${
                  draftPhone ? 'bg-brand justify-end' : 'bg-[#D6D6D6] justify-start'
                }`}
              >
                <span className="w-[26px] h-[26px] rounded-full bg-white shadow-sm block" />
              </button>
            </div>

            <div className="py-[4px] flex items-center justify-between gap-[8px]">
              <span className="text-[14px] leading-[20px] text-[#3D3D3D]">
                {t('Knock on the door/ring the doorbell')}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={draftKnock}
                onClick={() => setDraftKnock((v) => !v)}
                className={`w-[50px] h-[30px] rounded-full p-[2px] transition-colors shrink-0 flex items-center ${
                  draftKnock ? 'bg-brand justify-end' : 'bg-[#D6D6D6] justify-start'
                }`}
              >
                <span className="w-[26px] h-[26px] rounded-full bg-white shadow-sm block" />
              </button>
            </div>
          </div>

          <div className="bg-card rounded-card p-[12px] flex flex-col gap-[10px]">
            <label
              htmlFor="checkout-remarks-input"
              className="text-[14px] leading-[20px] text-[#3D3D3D]"
            >
              {t('Remarks')}
            </label>
            <textarea
              id="checkout-remarks-input"
              value={draftNote}
              onChange={(e) => setDraftNote(e.target.value)}
              placeholder={t('Please fill in other instructions here if any')}
              rows={4}
              className="w-full h-[120px] rounded-input bg-subtle p-[12px] text-[14px] leading-[20px] text-[#1A1A1A] placeholder:text-[#969696] outline-none resize-none border border-transparent focus:border-brand"
            />
          </div>
        </div>
      </div>
    </BottomSheetDrawer>
  );
};

/* ─── 4. Payment Method Drawer ─── */
interface PaymentMethodDrawerProps {
  open: boolean;
  onClose: () => void;
  selectedId: string;
  onSelect: (method: PaymentMethodOption) => void;
}

export const PaymentMethodDrawer: React.FC<PaymentMethodDrawerProps> = ({
  open,
  onClose,
  selectedId,
  onSelect,
}) => {
  const { isMp, t } = useI18n();

  return (
    <BottomSheetDrawer open={open} onClose={onClose} hideHeader>
      <div className="bg-card h-[48px] px-[12px] flex items-center gap-[8px] border-b border-subtle">
        <button
          type="button"
          aria-label={t('Close')}
          onClick={onClose}
          className="w-[36px] h-[36px] flex items-center justify-center shrink-0"
        >
          <BrandIcon name="close" size={24} color="#1A1A1A" />
        </button>
        <h3 className="flex-1 text-center text-[16px] leading-[24px] font-bold text-heading font-heading">
          {t('Select Payment Method')}
        </h3>
        <div className="w-[36px] h-[36px] shrink-0" />
      </div>

      <div className="p-[16px] flex flex-col gap-[10px] pb-[24px]">
        {PAYMENT_METHODS.map((pm) => {
          const active = pm.id === selectedId;
          return (
            <button
              key={pm.id}
              type="button"
              onClick={() => {
                onSelect(pm);
                onClose();
              }}
              className={`w-full rounded-card p-[12px] border flex items-center gap-[12px] text-left transition-colors ${
                active ? 'border-brand bg-brand-50' : 'border-default bg-card'
              }`}
            >
              <BrandIcon
                name={active ? 'radio-checked' : 'radio-blank'}
                size={22}
                color={active ? 'var(--color-brand-primary)' : '#858585'}
              />
              {pm.icon ? (
                <div className="w-[28px] h-[28px] rounded-sm-token bg-white flex items-center justify-center shrink-0 overflow-hidden">
                  <img
                    src={pm.icon}
                    alt={pm.name}
                    className="w-[24px] h-[24px] object-contain"
                  />
                </div>
              ) : (
                <span className="w-[28px] h-[28px] rounded-sm-token bg-[#1A1A1A] text-white text-[9px] font-bold flex items-center justify-center shrink-0">
                  {pm.badgeText}
                </span>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-[4px]">
                  <span
                    className={`text-[16px] leading-[24px] font-bold text-[#1A1A1A] ${
                      isMp ? 'font-heading' : ''
                    }`}
                  >
                    {pm.name}
                  </span>
                  {pm.last4 && (
                    <span className="text-[13px] text-[#3D3D3D]">{pm.last4}</span>
                  )}
                </div>
                {pm.subtitle && (
                  <p className="text-[12px] leading-[16px] text-[#666666] mt-0.5">
                    {t(pm.subtitle)}
                  </p>
                )}
              </div>
              {pm.discountAmount > 0 && (
                <span className="text-[12px] font-bold text-brand shrink-0">
                  -&#36;{pm.discountAmount}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </BottomSheetDrawer>
  );
};

/* ─── 5. Out of Stock Preference Drawer ─── */
interface OutOfStockDrawerProps {
  open: boolean;
  onClose: () => void;
  selectedId: string;
  onSelect: (id: string) => void;
}

export const OutOfStockDrawer: React.FC<OutOfStockDrawerProps> = ({
  open,
  onClose,
  selectedId,
  onSelect,
}) => {
  const { t } = useI18n();

  return (
    <BottomSheetDrawer open={open} onClose={onClose} hideHeader>
      <div className="bg-card h-[48px] px-[12px] flex items-center gap-[8px] border-b border-subtle">
        <button
          type="button"
          aria-label={t('Close')}
          onClick={onClose}
          className="w-[36px] h-[36px] flex items-center justify-center shrink-0"
        >
          <BrandIcon name="close" size={24} color="#1A1A1A" />
        </button>
        <h3 className="flex-1 text-center text-[16px] leading-[24px] font-bold text-heading font-heading">
          {t('If Out of Stock')}
        </h3>
        <div className="w-[36px] h-[36px] shrink-0" />
      </div>

      <div className="p-[16px] flex flex-col gap-[12px] pb-[24px]">
        {OUT_OF_STOCK_OPTIONS.map((opt) => {
          const active = opt.id === selectedId;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                onSelect(opt.id);
                onClose();
              }}
              className="w-full py-[8px] flex items-start gap-[12px] text-left"
            >
              <BrandIcon
                name={active ? 'radio-checked' : 'radio-blank'}
                size={22}
                color={active ? 'var(--color-brand-primary)' : '#858585'}
                className="mt-0.5"
              />
              <div className="flex-1">
                <p
                  className={`text-[14px] leading-[20px] font-bold ${
                    active ? 'text-brand' : 'text-[#1A1A1A]'
                  }`}
                >
                  {t(opt.label)}
                </p>
                <p className="text-[12px] leading-[16px] text-[#666666] mt-0.5">
                  {t(opt.description)}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </BottomSheetDrawer>
  );
};

/* ─── 6. Coupon / Voucher / Cash Voucher Picker Drawer ─── */
interface DiscountPickerDrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  choices: DiscountChoice[];
  selectedId: string;
  onSelect: (choice: DiscountChoice) => void;
}

export const DiscountPickerDrawer: React.FC<DiscountPickerDrawerProps> = ({
  open,
  onClose,
  title,
  choices,
  selectedId,
  onSelect,
}) => {
  const { isMp, t } = useI18n();

  return (
    <BottomSheetDrawer open={open} onClose={onClose} hideHeader>
      <div className="bg-card h-[48px] px-[12px] flex items-center gap-[8px] border-b border-subtle">
        <button
          type="button"
          aria-label={t('Close')}
          onClick={onClose}
          className="w-[36px] h-[36px] flex items-center justify-center shrink-0"
        >
          <BrandIcon name="close" size={24} color="#1A1A1A" />
        </button>
        <h3 className="flex-1 text-center text-[16px] leading-[24px] font-bold text-heading font-heading">
          {t(title)}
        </h3>
        <div className="w-[36px] h-[36px] shrink-0" />
      </div>

      <div className="p-[16px] flex flex-col gap-[10px] pb-[24px]">
        {choices.map((c) => {
          const active = c.id === selectedId;
          const localizedTitle = isMp
            ? c.title.replace('Wellcome', 'Market Place')
            : c.title;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                onSelect(c);
                onClose();
              }}
              className={`w-full rounded-card p-[12px] border flex items-center gap-[12px] text-left ${
                active ? 'border-brand bg-brand-50' : 'border-default bg-card'
              }`}
            >
              <BrandIcon
                name={active ? 'radio-checked' : 'radio-blank'}
                size={22}
                color={active ? 'var(--color-brand-primary)' : '#858585'}
              />
              <div className="flex-1 min-w-0">
                <p className="text-[14px] leading-[20px] font-bold text-[#1A1A1A]">
                  {t(localizedTitle)}
                </p>
                <p className="text-[12px] leading-[16px] text-[#666666]">
                  {t(c.subtitle)}
                </p>
              </div>
              {c.amount > 0 && (
                <span className="text-[14px] font-bold text-brand shrink-0">
                  -&#36;{c.amount.toFixed(2)}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </BottomSheetDrawer>
  );
};
