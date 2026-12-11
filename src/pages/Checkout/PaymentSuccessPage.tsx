import React, { useEffect, useState } from 'react';
import { BottomSheetDrawer } from '../../components/shared/BottomSheetDrawer';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { useI18n } from '../../i18n/mpTc';
import { useAppStore } from '../../store/useAppStore';
import { CHECKOUT_ASSETS } from './checkoutAssets';

const NEXT_ORDER_COUPONS = [
  {
    id: 'next-cp-1',
    amount: '$30',
    condition: 'off on $100',
    title: 'Exclusive coupon',
    subtitle: 'Specific item only',
    validUntilEn: 'Valid until 31 Dec 2026',
    validUntilTc: '有效期至 2026年12月31日',
    status: 'To be unlocked',
  },
  {
    id: 'next-cp-2',
    amount: '$30',
    condition: 'off on $100',
    title: 'Exclusive coupon',
    subtitle: 'Specific item only',
    validUntilEn: 'Valid until 31 Dec 2026',
    validUntilTc: '有效期至 2026年12月31日',
    status: 'To be unlocked',
  },
];

export const PaymentSuccessPage: React.FC = () => {
  const navigate = useAppStore((s) => s.navigate);
  const orders = useAppStore((s) => s.orders);
  const fulfillmentMode = useAppStore((s) => s.fulfillmentMode);
  const { isMp, isTc, t } = useI18n();

  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [progressFilled, setProgressFilled] = useState(false);
  const [firstNodeLit, setFirstNodeLit] = useState(false);

  useEffect(() => {
    const startTimer = window.setTimeout(() => {
      setProgressFilled(true);
    }, 120);
    const nodeTimer = window.setTimeout(() => {
      setFirstNodeLit(true);
    }, 820);
    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(nodeTimer);
    };
  }, []);

  const latestOrder = orders[0];
  const displayTotal = latestOrder ? latestOrder.total.toFixed(2) : '253.00';
  const displaySlot = latestOrder?.deliverySlot ?? 'Sat 6 May, 21:00-22:00';
  const isDelivery = (latestOrder?.fulfillmentMode ?? fulfillmentMode) === 'delivery';

  return (
    <div className="min-h-dvh bg-canvas flex flex-col">
      {/* Top White Section */}
      <div className="bg-card">
        <header className="pt-[env(safe-area-inset-top)]">
          <div className="h-[48px] px-[12px] flex items-center justify-center">
            <h1 className="text-[16px] leading-[24px] font-bold text-heading font-heading">
              {t('Payment result')}
            </h1>
          </div>
        </header>

        {/* Main Result Summary */}
        <section className="flex flex-col items-center gap-[24px] pt-[8px] pb-[24px] px-[16px]">
          <div className="w-full max-w-[320px] flex flex-col items-center gap-[16px]">
            {/* 52x52 Semantic Green Success Check Circle across WE & MP */}
            <img
              src={CHECKOUT_ASSETS.successCheckFilled}
              alt=""
              className="w-[52px] h-[52px] object-contain"
            />

            {/* Thank you & 18px Bold #1A1A1A Paid Amount (MP Lora Bold) */}
            <div className="flex flex-col items-center gap-[4px] text-[#1A1A1A] font-bold">
              <p className="text-[16px] leading-[24px] font-heading">
                {t('Thank you for your purchase')}
              </p>
              <p
                className="text-[18px] leading-[26px] font-bold font-price tabular-nums"
                style={{ color: '#1A1A1A' }}
              >
                &#36;{displayTotal}
              </p>
            </div>

            {/* Expected Delivery Date & Time */}
            <div className="w-full border-y border-default py-[16px] flex flex-col items-center gap-[8px] text-center">
              <p className="text-[12px] leading-[16px] font-normal text-[#666666]">
                {isDelivery
                  ? t('Expected delivery date & time:')
                  : t('Expected pick-up date & time:')}
              </p>
              <p className="text-[14px] leading-[20px] font-normal text-[#1A1A1A]">
                {t(displaySlot)}
              </p>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col items-center gap-[12px]">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="w-[192px] h-[48px] rounded-btn bg-brand text-on-brand text-[16px] leading-[24px] font-bold px-[20px] active:opacity-90 transition-opacity"
            >
              {t('Continue shopping')}
            </button>
            <button
              type="button"
              onClick={() => navigate('order-list')}
              className="w-[192px] h-[48px] rounded-btn border border-[#C7C7C7] bg-card text-[#1A1A1A] text-[16px] leading-[24px] font-bold px-[20px] active:bg-subtle transition-colors"
            >
              {t('View Order')}
            </button>
          </div>
        </section>
      </div>

      {/* Bottom Rewards Section */}
      <section className="flex-1 bg-canvas py-[8px] pb-[32px]">
        <div className="px-[24px] py-[12px] flex items-center gap-[8px]">
          <div className="bg-brand p-[6px] rounded-card flex items-center justify-center shrink-0">
            <img
              src={CHECKOUT_ASSETS.giftOutlineWhite}
              alt=""
              className="w-[20px] h-[20px] object-contain"
            />
          </div>
          <h2 className="text-[16px] leading-[24px] font-bold text-heading font-heading">
            {t('Unlock your exclusive offer for next purchase')}
          </h2>
        </div>

        <div className="px-[24px] pt-[8px] pb-[12px] flex flex-col gap-[12px]">
          {/* Animated Progress Bar: 0% -> 45% then light up first milestone node */}
          <div className="h-[40px] relative w-full">
            <div className="absolute left-0 right-0 top-[4px] h-[8px] bg-card rounded-full" />
            <div
              className="absolute left-0 top-[4px] h-[8px] bg-brand rounded-full transition-[width] duration-700 ease-out"
              style={{ width: progressFilled ? '45%' : '0%' }}
            />
            <div
              className={`absolute left-[45%] -translate-x-1/2 top-0 w-[16px] h-[16px] rounded-full flex items-center justify-center transition-all duration-300 ${
                firstNodeLit
                  ? 'bg-brand scale-110 shadow-[0_0_0_4px_rgba(228,0,50,0.18)]'
                  : 'bg-card border border-[#D4D4D4] scale-95'
              }`}
            >
              <span
                className={`inline-flex transition-all duration-200 ${
                  firstNodeLit ? 'opacity-100 scale-100' : 'opacity-0 scale-50'
                }`}
              >
                <BrandIcon name="check" size={10} color="#FFFFFF" />
              </span>
            </div>
            <div className="absolute right-0 -top-[2px] w-[20px] h-[20px] rounded-full bg-card border border-brand flex items-center justify-center">
              <BrandIcon
                name="promo-outline"
                size={11}
                color="var(--color-brand-primary)"
              />
            </div>

            <span
              className={`absolute left-[45%] -translate-x-1/2 top-[20px] text-[10px] leading-[14px] whitespace-nowrap transition-colors duration-300 ${
                firstNodeLit ? 'font-bold text-brand' : 'font-medium text-[#3D3D3D]'
              }`}
            >
              {t('Payment successful')}
            </span>
            <span className="absolute right-0 top-[20px] text-[10px] leading-[14px] font-medium text-[#3D3D3D] whitespace-nowrap">
              {t('Order Completed')}
            </span>
          </div>

          {/* Two Exclusive Notched White Ticket Coupon Cards across WE & MP */}
          {NEXT_ORDER_COUPONS.map((coupon) => (
            <div
              key={coupon.id}
              className="relative w-full h-[106px] flex items-center"
            >
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="-rotate-90 w-[106px] h-[345px] relative shrink-0">
                  <div className="absolute inset-[-2.32%_-11.29%_-4.64%_-11.29%]">
                    <img
                      src={CHECKOUT_ASSETS.couponTicketBg}
                      alt=""
                      className="block w-full h-full max-w-none"
                    />
                  </div>
                </div>
              </div>

              <div className="relative z-10 w-[115px] shrink-0 flex flex-col items-center justify-center text-center px-2">
                <span
                  className="text-[28px] leading-[36px] font-bold font-price"
                  style={{
                    color: isMp
                      ? 'var(--color-brand-primary)'
                      : 'var(--color-price-current)',
                  }}
                >
                  {coupon.amount}
                </span>
                <span className="text-[13px] leading-[18px] font-normal text-[#3D3D3D]">
                  {t(coupon.condition)}
                </span>
              </div>

              <div className="relative z-10 h-[86px] w-[1px] border-l border-dashed border-default shrink-0" />

              <div className="relative z-10 flex-1 min-w-0 px-[16px] flex flex-col gap-[3px]">
                <p className="text-[16px] leading-[22px] font-bold text-[#1A1A1A] truncate">
                  {t(coupon.title)}
                </p>
                <p className="text-[12px] leading-[16px] font-normal text-[#3D3D3D] truncate">
                  {t(coupon.subtitle)}
                </p>
                <p className="text-[11px] leading-[14px] font-normal text-[#858585] truncate tabular-nums">
                  {isTc ? coupon.validUntilTc : coupon.validUntilEn}
                </p>
              </div>

              <div className="absolute top-0 right-0 z-10 px-[8px] py-[4px] bg-[#FFFCF4] text-[#806800] rounded-bl-[12px] rounded-tr-[12px]">
                <span className="text-[12px] leading-[16px] font-normal whitespace-nowrap">
                  {t(coupon.status)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* View Order Summary Drawer */}
      <BottomSheetDrawer
        open={orderModalOpen}
        onClose={() => setOrderModalOpen(false)}
        hideHeader
        footer={
          <button
            type="button"
            onClick={() => {
              setOrderModalOpen(false);
              navigate('home');
            }}
            className="w-full h-[48px] rounded-btn bg-brand text-on-brand text-[16px] font-bold"
          >
            {t('Continue shopping')}
          </button>
        }
      >
        <div className="bg-card h-[48px] px-[12px] flex items-center gap-[8px] border-b border-subtle">
          <button
            type="button"
            aria-label={t('Close')}
            onClick={() => setOrderModalOpen(false)}
            className="w-[36px] h-[36px] flex items-center justify-center shrink-0"
          >
            <BrandIcon name="close" size={24} color="#1A1A1A" />
          </button>
          <h3 className="flex-1 text-center text-[16px] leading-[24px] font-bold text-heading font-heading">
            {t('Order Details')}
          </h3>
          <div className="w-[36px] h-[36px] shrink-0" />
        </div>

        <div className="p-[16px] space-y-3 text-[13px]">
          <div className="rounded-card bg-subtle p-[12px] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[#666666]">{t('Order No.')}</span>
              <span className="font-bold text-[#1A1A1A]">
                {latestOrder?.id ?? 'WE20260506'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#666666]">{t('Fulfillment')}</span>
              <span className="font-semibold text-[#1A1A1A]">
                {isDelivery ? t('Home Delivery') : t('Click & collect')}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#666666] shrink-0">{t('Destination')}</span>
              <span className="font-semibold text-[#1A1A1A] text-right truncate">
                {t(latestOrder?.destination ?? 'Laguna Verde Tower 3 18/F')}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#666666]">{t('Time Slot')}</span>
              <span className="font-semibold text-[#1A1A1A]">{t(displaySlot)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#666666]">{t('Payment Method')}</span>
              <span className="font-semibold text-[#1A1A1A]">
                {latestOrder?.paymentMethod ?? 'AMEX Card (7833)'}
              </span>
            </div>
            {latestOrder?.remarks && (
              <div className="flex items-start justify-between gap-4">
                <span className="text-[#666666] shrink-0">{t('Remarks')}</span>
                <span className="text-[#1A1A1A] text-right">
                  {latestOrder.remarks}
                </span>
              </div>
            )}
          </div>

          <div className="rounded-card border border-subtle p-[12px] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[#666666]">{t('Items')}</span>
              <span className="font-semibold text-[#1A1A1A]">
                {isTc
                  ? `${latestOrder?.itemCount ?? 5} 件貨品`
                  : `${latestOrder?.itemCount ?? 5} items`}
              </span>
            </div>
            {latestOrder && latestOrder.saved > 0 && (
              <div className="flex items-center justify-between text-brand">
                <span>{t('Total Saved')}</span>
                <span className="font-bold">-&#36;{latestOrder.saved.toFixed(2)}</span>
              </div>
            )}
            <div className="flex items-center justify-between pt-2 border-t border-subtle text-[15px] font-bold text-[#1A1A1A]">
              <span>{t('Total Paid')}</span>
              <span className="text-price font-price">&#36;{displayTotal}</span>
            </div>
          </div>
        </div>
      </BottomSheetDrawer>
    </div>
  );
};
