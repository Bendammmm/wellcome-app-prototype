import React, { useEffect, useMemo, useState } from 'react';
import { BottomSheetDrawer } from '../../components/shared/BottomSheetDrawer';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { ProductCard } from '../../components/shared/ProductCard';
import {
  ASSETS,
  DELIVERY_ADDRESSES,
  PICKUP_STORES,
  PRODUCTS,
} from '../../data/catalog';
import { useI18n } from '../../i18n';
import { useAppStore } from '../../store/useAppStore';
import type { OrderRecord } from '../../types';
import { CHECKOUT_ASSETS } from '../Checkout/checkoutAssets';
import { INSTORE_ASSETS } from '../InStore/inStoreAssets';
import { BuyAgainDrawer } from './BuyAgainDrawer';
import { getOrdersWithOfflineFallback } from './orderDemoFallback';

export interface TimelineMilestone {
  id: string;
  label: string;
  time: string;
}

const DELIVERY_TIMELINE_NODES: TimelineMilestone[] = [
  { id: 'paid', label: 'Paid', time: '10:35' },
  { id: 'preparing', label: 'Preparing your order', time: '10:36' },
  { id: 'shipping', label: 'Preparing for shipment', time: 'Est. 14:00' },
  { id: 'delivery', label: 'Expected delivery time', time: '18:00-21:00' },
];

const CNC_TIMELINE_NODES: TimelineMilestone[] = [
  { id: 'paid', label: 'Paid', time: '10:35' },
  { id: 'preparing', label: 'Preparing your order', time: '10:36' },
  { id: 'ready', label: 'Ready for pickup', time: '18:15' },
  { id: 'deadline', label: 'Pick-up order before', time: '21:00' },
];

/**
 * Deterministic status-driven node mapper:
 * When `order.status` advances in the store, highlighted nodes & track progress advance automatically.
 */
export function getActiveStepIndex(order: OrderRecord): 0 | 1 | 2 | 3 {
  switch (order.status) {
    case 'To Pay':
      return 0;
    case 'To Ship':
      return 1;
    case 'Ready to pick up':
      return 2;
    case 'Completed':
    default:
      return 3;
  }
}

function derivePickupCode(orderId: string): string {
  if (orderId === 'WE26082701') return '5889';
  const digits = orderId.replace(/\D/g, '');
  if (digits.length >= 4) {
    return digits.slice(-4);
  }
  return '5889';
}

function splitPriceParts(amount: number) {
  const [intPart, decPart] = amount.toFixed(2).split('.');
  return { intPart, decPart };
}

interface OrderNodeTimelineProps {
  order: OrderRecord;
  isClickAndCollect: boolean;
  t: (text: string) => string;
}

const OrderNodeTimeline: React.FC<OrderNodeTimelineProps> = ({
  order,
  isClickAndCollect,
  t,
}) => {
  const activeStepIndex = getActiveStepIndex(order);
  const milestones = isClickAndCollect ? CNC_TIMELINE_NODES : DELIVERY_TIMELINE_NODES;
  // Track spans from center of col 1 (12.5%) to center of col 4 (87.5%) => 75% total width
  const activeTrackWidthPct = (activeStepIndex / 3) * 75;

  return (
    <section className="bg-card rounded-card p-[14px] space-y-[14px]">
      <h2 className="text-[14px] leading-[20px] font-bold font-heading text-heading">
        {t('Order node')}
      </h2>

      <div className="relative">
        {/* Background track */}
        <div className="absolute left-[12.5%] right-[12.5%] top-[10px] h-[2px] bg-[#E5E7EB]" />
        {/* Active progress track */}
        <div
          className="absolute left-[12.5%] top-[10px] h-[2px] bg-brand transition-all duration-300"
          style={{ width: `${activeTrackWidthPct}%` }}
        />

        <div className="grid grid-cols-4 gap-[4px] relative z-10 text-center">
          {milestones.map((node, idx) => {
            const isCompletedOrCurrent = idx <= activeStepIndex;
            const isCurrent = idx === activeStepIndex;

            return (
              <div key={node.id} className="flex flex-col items-center">
                <div className="h-[20px] flex items-center justify-center">
                  {isCompletedOrCurrent ? (
                    <span
                      className={`w-[20px] h-[20px] rounded-full bg-brand text-white flex items-center justify-center ${
                        isCurrent ? 'ring-[3px] ring-[var(--color-brand-tint)]' : ''
                      }`}
                    >
                      <BrandIcon name="check" size={12} color="#FFFFFF" />
                    </span>
                  ) : (
                    <span className="w-[10px] h-[10px] rounded-full bg-[#C7C7C7]" />
                  )}
                </div>

                <p
                  className={`text-[11px] leading-[14px] mt-[6px] px-[1px] ${
                    isCurrent
                      ? 'font-bold text-brand'
                      : isCompletedOrCurrent
                        ? 'font-semibold text-[#1A1A1A]'
                        : 'font-normal text-[#666666]'
                  }`}
                >
                  {t(node.label)}
                </p>
                <p className="text-[10px] leading-[13px] text-[#858585] mt-[2px] min-h-[13px] tabular-nums">
                  {isCompletedOrCurrent ? t(node.time) : ''}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export const OrderDetailPage: React.FC = () => {
  const { isTc, isMp, brandName, t } = useI18n();
  const goBack = useAppStore((s) => s.goBack);
  const navigate = useAppStore((s) => s.navigate);
  const showToast = useAppStore((s) => s.showToast);
  const storeOrders = useAppStore((s) => s.orders);
  const activeOrderId = useAppStore((s) => s.activeOrderId);
  const openRefundForOrder = useAppStore((s) => s.openRefundForOrder);
  const openRefundDetail = useAppStore((s) => s.openRefundDetail);
  const openFeedbackForOrder = useAppStore((s) => s.openFeedbackForOrder);

  const [showAllInfo, setShowAllInfo] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [buyAgainOpen, setBuyAgainOpen] = useState(false);
  const [einvoiceOpen, setEinvoiceOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 72);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const orders = useMemo(
    () => getOrdersWithOfflineFallback(storeOrders),
    [storeOrders]
  );

  const order = orders.find((o) => o.id === activeOrderId) ?? orders[0] ?? null;

  const youMayLike = PRODUCTS.filter((p) =>
    ['belena-shiraz', 'bin-180-wine', 'nissin-bowl', 'jumbo-blueberry'].includes(p.id)
  );

  if (!order) {
    return (
      <div className="min-h-dvh bg-canvas flex flex-col">
        <header className="sticky top-0 z-30 bg-canvas pt-[env(safe-area-inset-top)]">
          <div className="h-[48px] px-[12px] flex items-center justify-between">
            <button
              type="button"
              onClick={goBack}
              aria-label={t('Back')}
              className="w-[32px] h-[32px] flex items-center justify-center"
            >
              <BrandIcon name="chevron-left" size={24} color="#1A1A1A" />
            </button>
            <h1 className="text-[16px] font-bold app-nav-title text-heading">
              {t('Order Details')}
            </h1>
            <div className="w-[32px]" />
          </div>
        </header>
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center gap-4">
          <p className="text-[14px] text-[#666666]">{t('No order selected yet.')}</p>
          <button
            type="button"
            onClick={() => navigate('home')}
            className="h-[40px] px-6 rounded-btn bg-brand text-on-brand text-[14px] font-bold"
          >
            {t('Back to Home')}
          </button>
        </div>
      </div>
    );
  }

  // 4-Variant Classification
  const isInStore = order.channel === 'instore';
  const isClickAndCollect = !isInStore && order.fulfillmentMode === 'click_and_collect';
  const isCompleted = !isInStore && order.status === 'Completed';
  const isActiveDelivery = !isInStore && !isClickAndCollect && !isCompleted;
  const isActiveCnC = !isInStore && isClickAndCollect && !isCompleted;
  const isReadyToPickUp = order.status === 'Ready to pick up';

  const hasRefundCases = Boolean(order.refundCaseIds && order.refundCaseIds.length > 0);

  const brandedTitle = isMp
    ? order.title.replace(/^Wellcome\b/i, 'Market Place')
    : order.title;
  const brandedDestination = isMp
    ? order.destination.replace(/^Wellcome\b/i, 'Market Place')
    : order.destination;
  const destinationLabel = t(brandedDestination);

  const matchedPickupStore =
    PICKUP_STORES.find(
      (s) => s.name.toLowerCase() === order.destination.toLowerCase()
    ) ?? PICKUP_STORES[0];

  const matchedDeliveryAddr =
    DELIVERY_ADDRESSES.find(
      (a) => a.title.toLowerCase() === order.destination.toLowerCase()
    ) ?? DELIVERY_ADDRESSES[0];

  const orderStatusTitle = t(
    isInStore || isCompleted
      ? 'Order Completed'
      : isReadyToPickUp
        ? 'Ready for Pick-up'
        : order.status === 'To Pay'
          ? 'Awaiting Payment'
          : 'Preparing your Order'
  );

  const orderStatusDesc = isInStore
    ? t("Hope you've enjoyed shopping with us. See you soon!")
    : isCompleted
      ? isTc
        ? `已於 ${order.createdAt} 送達並完成，感謝你選購 ${brandName}。`
        : `Delivered & completed on ${order.createdAt}. Thank you for shopping with ${brandName}.`
      : isReadyToPickUp
        ? isTc
          ? `你的訂單已於 ${destinationLabel} 備妥，請於 21:00 前到店自取。`
          : `Your order is packed and ready at ${brandedDestination}. Please collect before 21:00.`
        : t('We are preparing your order with food safety and freshness procedures.');

  const computedSubtotal =
    order.subtotal ??
    Number(
      order.lineItems.reduce((sum, li) => sum + li.unitPrice * li.qty, 0).toFixed(2)
    );
  const deliveryFee = order.deliveryFee ?? 0;
  const packagingFee = order.packagingFee ?? 0;
  const discountTotal = order.discountTotal ?? 0;
  const pickupCode = derivePickupCode(order.id);
  const displayOrderId = isMp ? order.id.replace(/^WE/, 'MP') : order.id;
  const totalParts = splitPriceParts(order.total);
  const smallBtnRadius = isMp ? 'rounded-none' : 'rounded-[4px]';

  const handleCopyOrderNo = () => {
    navigator.clipboard?.writeText(displayOrderId).catch(() => {});
    showToast(t('Order number copied'));
  };

  const handleRefundAction = () => {
    if (hasRefundCases) {
      const latestCase = order.refundCaseIds![order.refundCaseIds!.length - 1];
      openRefundDetail(latestCase);
    } else {
      openRefundForOrder(order.id);
    }
  };

  const handleContactSupport = () => {
    showToast(
      isTc
        ? `正在連接 ${brandName} 客戶服務…`
        : `Connecting to ${brandName} Support...`
    );
  };

  return (
    <div className="min-h-dvh bg-canvas pb-[28px]">
      {/* Variant 1 ONLY: Top Map Hero (h-[258px]) with Store `Picking` + Destination `Home` dual bubbles */}
      {isActiveDelivery ? (
        <>
          <header
            className={`app-fixed-bar top-0 z-40 px-[12px] pt-[max(10px,env(safe-area-inset-top))] pb-[8px] flex items-center justify-between gap-[8px] transition-all duration-200 ${
              scrolled
                ? 'bg-card border-b border-[#EFEFEF] shadow-[0_1px_6px_rgba(0,0,0,0.05)]'
                : 'bg-transparent'
            }`}
          >
            <button
              type="button"
              onClick={goBack}
              aria-label={t('Back')}
              className={`w-[36px] h-[36px] rounded-full flex items-center justify-center shrink-0 active:scale-95 transition-all ${
                scrolled ? 'bg-transparent' : 'bg-white/95 shadow-sm'
              }`}
            >
              <BrandIcon name="chevron-left" size={24} color="#1A1A1A" />
            </button>

            <span
              className={`flex-1 text-center text-[15px] leading-[20px] font-bold app-nav-title text-heading truncate transition-opacity duration-200 ${
                scrolled ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            >
              {orderStatusTitle}
            </span>

            <button
              type="button"
              onClick={handleContactSupport}
              aria-label={t('Contact Us')}
              className={`w-[36px] h-[36px] rounded-full flex items-center justify-center shrink-0 active:scale-95 transition-all ${
                scrolled ? 'bg-transparent' : 'bg-white/95 shadow-sm'
              }`}
            >
              <BrandIcon name="help-agent" size={24} color="#1A1A1A" />
            </button>
          </header>

          <section className="relative h-[258px] w-full overflow-hidden bg-[#ECE8E0]">
            <img
              src={ASSETS.mapImage}
              alt="Delivery Map"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 h-[56px] bg-gradient-to-t from-[var(--color-surface-card)] to-transparent pointer-events-none" />

            {/* Route connector SVG between Picking Store and Home */}
            <svg
              viewBox="0 0 393 258"
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              <path
                d="M 106 124 Q 198 86 286 154"
                fill="none"
                stroke="var(--color-brand-primary)"
                strokeWidth="2.5"
                strokeDasharray="5 5"
              />
            </svg>

            {/* Bubble 1: Store `Picking` Callout */}
            <div className="absolute left-[18%] top-[44%] -translate-y-1/2 flex flex-col items-center">
              <span className="px-[10px] py-[3px] rounded-full bg-white shadow-md text-[11px] leading-[15px] font-semibold text-[#1A1A1A] mb-[4px] whitespace-nowrap">
                {t('Picking')}
              </span>
              <span className="w-[34px] h-[34px] rounded-full bg-brand border-2 border-white shadow-md flex items-center justify-center">
                <BrandIcon name="store" size={17} color="#FFFFFF" />
              </span>
            </div>

            {/* Bubble 2: Destination `Home` Callout */}
            <div className="absolute right-[14%] top-[58%] -translate-y-1/2 flex flex-col items-center">
              <span className="px-[10px] py-[3px] rounded-full bg-white shadow-md text-[11px] leading-[15px] font-semibold text-[#1A1A1A] mb-[4px] whitespace-nowrap">
                {t('Home')}
              </span>
              <span className="w-[34px] h-[34px] rounded-full bg-[#1A1A1A] border-2 border-white shadow-md flex items-center justify-center">
                <BrandIcon name="map-pin" size={17} color="#FFFFFF" />
              </span>
            </div>
          </section>
        </>
      ) : (
        /* Variants 2, 3 & 4 (C&C, Delivery-Completed, Offline orders): Clean canvas top bar — NO map */
        <header
          className={`sticky top-0 z-40 pt-[env(safe-area-inset-top)] transition-colors ${
            scrolled
              ? 'bg-card border-b border-[var(--color-border-subtle)]'
              : 'bg-canvas'
          }`}
        >
          <div className="h-[48px] px-[12px] flex items-center justify-between gap-[8px]">
            <button
              type="button"
              onClick={goBack}
              aria-label={t('Back')}
              className="w-[36px] h-[36px] flex items-center justify-center rounded-full active:bg-black/5 shrink-0"
            >
              <BrandIcon name="chevron-left" size={24} color="#1A1A1A" />
            </button>

            <span
              className={`flex-1 text-center text-[15px] leading-[20px] font-bold app-nav-title text-heading truncate transition-opacity ${
                scrolled ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            >
              {orderStatusTitle}
            </span>

            <button
              type="button"
              onClick={handleContactSupport}
              aria-label={t('Contact Us')}
              className="w-[36px] h-[36px] flex items-center justify-center rounded-full active:bg-black/5 shrink-0"
            >
              <BrandIcon name="help-agent" size={24} color="#1A1A1A" />
            </button>
          </div>
        </header>
      )}

      {/* Status Summary Banner */}
      <section
        className={`${
          isActiveDelivery ? 'bg-card pt-[6px]' : 'bg-canvas pt-[4px]'
        } px-[16px] pb-[14px] space-y-[8px]`}
      >
        <span
          className={`inline-flex items-center gap-[4px] px-[8px] py-[3px] rounded-xs-token text-[11px] leading-[15px] text-[#1A1A1A] ${
            isActiveDelivery ? 'bg-subtle' : 'bg-card'
          }`}
        >
          <BrandIcon
            name={isInStore ? 'store' : isClickAndCollect ? 'cnc-bag' : 'truck'}
            size={14}
            color="var(--color-brand-primary)"
          />
          {t(
            isInStore
              ? 'In-store orders'
              : isClickAndCollect
                ? 'Click & collect'
                : 'Home Delivery'
          )}
        </span>

        <h1 className="text-[18px] leading-[24px] font-bold font-heading text-heading">
          {orderStatusTitle}
        </h1>
        <p className="text-[12px] leading-[17px] text-[#666666]">{orderStatusDesc}</p>

        {/* Variant-Specific Status Action Buttons */}
        <div className="pt-[4px] flex items-center gap-[8px] flex-wrap">
          {isActiveDelivery || isActiveCnC ? (
            <button
              type="button"
              onClick={handleContactSupport}
              className={`h-[32px] px-[12px] ${smallBtnRadius} border border-[#D6D6D6] bg-card text-[12px] leading-[16px] font-semibold text-[#1A1A1A] inline-flex items-center justify-center active:bg-subtle`}
            >
              {t('Contact Us')}
            </button>
          ) : isInStore ? (
            /* Variant 4: Offline orders => [Buy Again] | [Refunds/Returns] | [E-invoice] */
            <>
              <button
                type="button"
                onClick={() => setBuyAgainOpen(true)}
                className={`h-[32px] px-[12px] ${smallBtnRadius} bg-brand text-on-brand text-[12px] leading-[16px] font-semibold inline-flex items-center justify-center active:opacity-90`}
              >
                {t('Buy Again')}
              </button>
              <button
                type="button"
                onClick={handleRefundAction}
                className={`h-[32px] px-[12px] ${smallBtnRadius} border border-[#D6D6D6] bg-card text-[12px] leading-[16px] font-semibold text-[#1A1A1A] inline-flex items-center justify-center active:bg-subtle`}
              >
                {t('Refunds/Returns')}
              </button>
              <button
                type="button"
                onClick={() => setEinvoiceOpen(true)}
                className={`h-[32px] px-[12px] ${smallBtnRadius} border border-[#D6D6D6] bg-card text-[12px] leading-[16px] font-semibold text-[#1A1A1A] inline-flex items-center justify-center active:bg-subtle`}
              >
                {t('E-invoice')}
              </button>
            </>
          ) : (
            /* Variant 3: Delivery-Completed => [Buy Again] | [Refunds/Returns] | [Contact Us] (+ Leave Feedback if unreviewed) */
            <>
              <button
                type="button"
                onClick={() => setBuyAgainOpen(true)}
                className={`h-[32px] px-[12px] ${smallBtnRadius} bg-brand text-on-brand text-[12px] leading-[16px] font-semibold inline-flex items-center justify-center active:opacity-90`}
              >
                {t('Buy Again')}
              </button>
              <button
                type="button"
                onClick={handleRefundAction}
                className={`h-[32px] px-[12px] ${smallBtnRadius} border border-[#D6D6D6] bg-card text-[12px] leading-[16px] font-semibold text-[#1A1A1A] inline-flex items-center justify-center active:bg-subtle`}
              >
                {t('Refunds/Returns')}
              </button>
              <button
                type="button"
                onClick={handleContactSupport}
                className={`h-[32px] px-[12px] ${smallBtnRadius} border border-[#D6D6D6] bg-card text-[12px] leading-[16px] font-semibold text-[#1A1A1A] inline-flex items-center justify-center active:bg-subtle`}
              >
                {t('Contact Us')}
              </button>
              {!order.reviewed && (
                <button
                  type="button"
                  onClick={() => openFeedbackForOrder(order.id)}
                  className={`h-[32px] px-[12px] ${smallBtnRadius} border border-[#D6D6D6] bg-card text-[12px] leading-[16px] font-semibold text-[#1A1A1A] inline-flex items-center justify-center active:bg-subtle`}
                >
                  {t('Leave Feedback')}
                </button>
              )}
            </>
          )}
        </div>
      </section>

      <div className="mp-edge-stack px-[8px] pt-[4px] flex flex-col gap-[8px]">
        {/* Dynamic 4-Node Progress Timeline — Hidden when isCompleted || isInStore */}
        {!isCompleted && !isInStore && (
          <OrderNodeTimeline
            order={order}
            isClickAndCollect={isClickAndCollect}
            t={t}
          />
        )}

        {/* Variant 2 ONLY: Click & Collect 2-Tier Store Navigation + Inline 104x104 Pickup QR Card */}
        {isActiveCnC && (
          <section className="bg-card rounded-card overflow-hidden">
            {/* Upper Tier: Storefront info + 118x84 photo & route badge */}
            <div className="p-[14px] flex items-start justify-between gap-[12px] border-b border-[var(--color-border-subtle)]">
              <div className="flex-1 min-w-0 flex flex-col gap-[6px]">
                <h2 className="text-[16px] leading-[22px] font-bold font-heading text-heading">
                  {isTc
                    ? `自取分店：${destinationLabel}`
                    : `Pick up at ${brandedDestination}`}
                </h2>
                <p className="text-[12px] leading-[17px] text-[#666666]">
                  {t(matchedPickupStore.address)}
                </p>
                <button
                  type="button"
                  onClick={handleContactSupport}
                  className={`h-[32px] px-[12px] ${smallBtnRadius} border border-[#D6D6D6] bg-card text-[12px] leading-[16px] font-semibold text-[#1A1A1A] inline-flex items-center justify-center self-start mt-[4px] active:bg-subtle`}
                >
                  {t('Contact Us')}
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  showToast(
                    isTc
                      ? `已開啟前往 ${destinationLabel} 的路線`
                      : `Directions to ${brandedDestination} opened`
                  )
                }
                aria-label={t('Store Directions')}
                className="relative w-[118px] h-[84px] rounded-card overflow-hidden shrink-0 active:opacity-90"
              >
                <img
                  src={isMp ? '/assets/figma/mp/quality-bg.png' : INSTORE_ASSETS.storeHero}
                  alt={destinationLabel}
                  className="w-full h-full object-cover"
                />
                <span className="absolute right-[6px] bottom-[6px] w-[26px] h-[26px] rounded-full bg-white/95 shadow-sm flex items-center justify-center">
                  <BrandIcon
                    name="navigation"
                    size={14}
                    color="var(--color-brand-primary)"
                  />
                </span>
              </button>
            </div>

            {/* Lower Tier: 28px font-black 4-digit code + Order No. capsule + slot + 104x104 QR */}
            <div className="p-[14px] flex items-center justify-between gap-[12px]">
              <div className="flex-1 min-w-0 flex flex-col gap-[6px]">
                <div className="flex items-center gap-[8px] flex-wrap">
                  <span className="text-[28px] leading-[32px] font-black font-price text-[#1A1A1A] tracking-tight tabular-nums">
                    {pickupCode}
                  </span>
                  <span
                    className="px-[8px] py-[2px] rounded-xs-token text-[11px] leading-[16px] font-semibold whitespace-nowrap"
                    style={{
                      backgroundColor: isMp ? '#E3EFE8' : '#FFEC99',
                      color: isMp ? 'var(--color-brand-primary)' : '#1A1A1A',
                    }}
                  >
                    {t('Order No.')}
                  </span>
                </div>

                <p className="text-[13px] leading-[18px] font-medium text-[#1A1A1A]">
                  {t(order.deliverySlot ?? 'Today 14:00 - 21:00')}
                </p>
                <p className="text-[12px] leading-[16px] text-[#666666]">
                  {t('Show this QR code to pick-up your order.')}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  showToast(t('Pick-up QR Code displayed for counter scan'))
                }
                aria-label="Pick-up QR Code"
                className="w-[104px] h-[104px] rounded-sm-token bg-white border border-[#EFEFEF] p-[4px] shrink-0 flex items-center justify-center active:scale-[0.98] transition-transform"
              >
                <img
                  src="/assets/figma/me/qr-yuu.png"
                  alt="Pick-up QR Code"
                  className="w-full h-full object-contain"
                />
              </button>
            </div>
          </section>
        )}

        {/* Active Delivery Recipient Address Card */}
        {isActiveDelivery && (
          <section className="bg-card rounded-card p-[14px] flex items-start gap-[10px]">
            <span className="mt-[2px] shrink-0">
              <BrandIcon
                name="map-pin"
                size={18}
                color="var(--color-brand-primary)"
              />
            </span>
            <div className="flex-1 min-w-0 flex flex-col gap-[2px]">
              <p className="text-[14px] leading-[20px] font-bold font-heading text-[#1A1A1A] truncate">
                {t(matchedDeliveryAddr.title)}
              </p>
              <p className="text-[12px] leading-[17px] text-[#666666]">
                {t(matchedDeliveryAddr.address)}
              </p>
              <p className="text-[12px] leading-[16px] text-[#666666] mt-[2px]">
                {matchedDeliveryAddr.recipient} · {matchedDeliveryAddr.phone}
              </p>
            </div>
          </section>
        )}

        {/* Order Items & Payment Breakdown Card */}
        <section className="bg-card rounded-card p-[14px] space-y-[12px]">
          <div className="flex items-center justify-between gap-[8px]">
            <h2 className="text-[14px] leading-[20px] font-bold font-heading text-heading truncate">
              {t(brandedTitle)}
            </h2>
            {(isActiveDelivery || isActiveCnC) && (
              <button
                type="button"
                onClick={() => setBuyAgainOpen(true)}
                className={`h-[28px] px-[10px] ${smallBtnRadius} border border-brand text-brand text-[12px] leading-[16px] font-semibold shrink-0 active:bg-brand-50`}
              >
                {t('Buy Again')}
              </button>
            )}
          </div>

          <div className="divide-y divide-[#F5F5F5]">
            {order.lineItems.map((li) => {
              const lineTotal = li.unitPrice * li.qty;
              const lineParts = splitPriceParts(lineTotal);
              const origTotal =
                li.originalPrice && li.originalPrice > li.unitPrice
                  ? (li.originalPrice * li.qty).toFixed(2)
                  : null;

              return (
                <div
                  key={li.key}
                  className="py-[10px] first:pt-0 last:pb-0 space-y-[8px]"
                >
                  <div
                    onClick={() => navigate('pdp', li.productId)}
                    className="flex items-start gap-[10px] cursor-pointer active:opacity-85"
                  >
                    <div className="w-[56px] h-[56px] rounded-sm-token p-0.5 flex items-center justify-center shrink-0 bg-white overflow-hidden">
                      <img
                        src={li.image}
                        alt={t(li.name)}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
                      <div className="flex items-start justify-between gap-[6px]">
                        <p className="text-[13px] leading-[18px] font-product-name text-[#1A1A1A] line-clamp-2">
                          {t(li.name)}
                        </p>
                        {li.refundStatus && li.refundStatus !== 'none' && (
                          <span
                            className={`shrink-0 px-[6px] py-[1px] rounded-xs-token text-[10px] font-semibold ${
                              li.refundStatus === 'refunded'
                                ? 'bg-[#EAF7EF] text-[#178A4A]'
                                : 'bg-brand-50 text-brand'
                            }`}
                          >
                            {t(
                              li.refundStatus === 'refunded'
                                ? 'Refunded'
                                : 'Refunding'
                            )}
                          </span>
                        )}
                      </div>

                      {li.shortSpec && (
                        <p className="text-[11px] leading-[15px] text-[#858585]">
                          {t(li.shortSpec)}
                        </p>
                      )}

                      <div className="mt-[2px] flex items-end justify-between gap-[8px]">
                        <span className="text-[12px] leading-[16px] text-[#666666] tabular-nums">
                          {isTc ? `數量：${li.qty}` : `Qty: ${li.qty}`}
                        </span>

                        <div className="inline-flex items-baseline gap-[4px] tabular-nums">
                          {origTotal && (
                            <span className="text-[11px] leading-[14px] text-[#858585] line-through">
                              &#36;{origTotal}
                            </span>
                          )}
                          <span className="inline-flex items-baseline font-bold font-price text-[#1A1A1A]">
                            <span className="text-[10px] leading-[12px]">&#36;</span>
                            <span className="text-[15px] leading-[16px]">
                              {lineParts.intPart}
                            </span>
                            <span className="text-[10px] leading-[12px]">
                              .{lineParts.decPart}
                            </span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {li.giftItem && (
                    <div className="pl-[66px] flex items-center gap-[8px]">
                      <div className="w-[32px] h-[32px] rounded-xs-token p-0.5 flex items-center justify-center shrink-0 bg-white">
                        <img
                          src={li.giftItem.image}
                          alt={t(li.giftItem.name)}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <span className="border border-brand text-brand text-[10px] leading-[12px] px-[4px] py-[1px] rounded-xs-token shrink-0">
                        {t('Gift')}
                      </span>
                      <span className="text-[11px] text-[#666666] truncate flex-1">
                        {t(li.giftItem.name)}
                      </span>
                      <span className="text-[11px] text-[#3D3D3D] shrink-0">
                        ×{li.giftItem.qty}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex justify-center">
            <span className="px-[12px] py-[3px] rounded-full bg-subtle text-[11px] text-[#666666]">
              {isTc
                ? `共 ${order.itemCount} 件貨品（${order.lineItems.length} 款產品）`
                : `Total ${order.itemCount} ${order.itemCount === 1 ? 'piece' : 'pieces'} (${order.lineItems.length} ${order.lineItems.length === 1 ? 'product' : 'products'})`}
            </span>
          </div>

          <div className="pt-[8px] border-t border-[#F2F2F2] space-y-[8px] text-[13px]">
            <div className="flex items-center justify-between">
              <span className="text-[#3D3D3D]">{t('Items total')}</span>
              <span className="font-medium text-[#1A1A1A] tabular-nums">
                &#36;{computedSubtotal.toFixed(2)}
              </span>
            </div>

            {!isInStore && deliveryFee > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-[#3D3D3D]">
                  {t(isClickAndCollect ? 'Pick-up fee' : 'Delivery fee')}
                </span>
                <span className="font-medium text-[#1A1A1A] tabular-nums">
                  +&#36;{deliveryFee.toFixed(2)}
                </span>
              </div>
            )}

            {!isInStore && (
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-[4px] text-[#3D3D3D]">
                  {t(
                    isClickAndCollect
                      ? 'Pick-up packaging'
                      : 'Handling & packaging fee'
                  )}
                  <img
                    src={CHECKOUT_ASSETS.infoOutlineSm}
                    alt=""
                    className="w-[14px] h-[14px] shrink-0"
                  />
                </span>
                <span className="font-medium text-[#1A1A1A] tabular-nums">
                  {packagingFee > 0 ? `+$${packagingFee.toFixed(2)}` : '$0.00'}
                </span>
              </div>
            )}

            {discountTotal > 0 && (
              <div className="flex items-center justify-between text-brand">
                <span>{t('Discounts & Promos')}</span>
                <span className="font-semibold tabular-nums">
                  -&#36;{discountTotal.toFixed(2)}
                </span>
              </div>
            )}

            <div className="flex items-baseline justify-end gap-[4px] pt-[6px] border-t border-[#F2F2F2]">
              <span className="text-[13px] font-medium text-[#1A1A1A]">
                {t('Total:')}
              </span>
              <span className="inline-flex items-baseline font-bold font-price text-[#1A1A1A] tabular-nums">
                <span className="text-[12px] leading-[14px]">&#36;</span>
                <span className="text-[18px] leading-[20px]">
                  {totalParts.intPart}
                </span>
                <span className="text-[12px] leading-[14px]">
                  .{totalParts.decPart}
                </span>
              </span>
            </div>
          </div>
        </section>

        {/* Order Information Card */}
        <section className="bg-card rounded-card p-[14px] space-y-[10px] text-[12px]">
          <h2 className="text-[14px] leading-[20px] font-bold font-heading text-heading">
            {t('Order Information')}
          </h2>

          <div className="flex items-center justify-between">
            <span className="text-[#666666]">{t('Order Number')}</span>
            <div className="inline-flex items-center gap-[8px]">
              <span className="font-medium text-[#1A1A1A] tabular-nums">
                {displayOrderId}
              </span>
              <button
                type="button"
                onClick={handleCopyOrderNo}
                className="inline-flex items-center gap-[3px] text-[#666666] active:text-[#1A1A1A]"
              >
                <BrandIcon name="copy" size={13} color="#666666" />
                {t('Copy')}
              </button>
            </div>
          </div>

          {!isClickAndCollect && !isInStore && (
            <div className="flex items-center justify-between">
              <span className="text-[#666666]">{t('Check signature')}</span>
              <button
                type="button"
                onClick={() =>
                  showToast(t('Delivery signature available upon completion'))
                }
                className="inline-flex items-center gap-[4px] text-[#666666] active:text-[#1A1A1A]"
              >
                <BrandIcon name="eye" size={14} color="#666666" />
                {t('View')}
              </button>
            </div>
          )}

          {isInStore && (
            <div className="flex items-center justify-between">
              <span className="text-[#666666]">{t('E-invoice')}</span>
              <button
                type="button"
                onClick={() => setEinvoiceOpen(true)}
                className="inline-flex items-center gap-[4px] text-[#666666] active:text-[#1A1A1A]"
              >
                <BrandIcon name="eye" size={14} color="#666666" />
                {t('View')}
              </button>
            </div>
          )}

          {showAllInfo && (
            <div className="pt-[8px] border-t border-[#F2F2F2] space-y-[6px] text-[#666666]">
              <div className="flex justify-between gap-4">
                <span className="shrink-0">{t('Order Time')}</span>
                <span className="text-[#1A1A1A] text-right tabular-nums">
                  {order.createdAt}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="shrink-0">{t('Payment Method')}</span>
                <span className="text-[#1A1A1A] text-right">
                  {t(order.paymentMethod ?? 'Hang Seng enJoy Card **** 8821')}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="shrink-0">
                  {t(
                    isInStore
                      ? 'Store'
                      : isClickAndCollect
                        ? 'Pick-up Store'
                        : 'Delivery Address'
                  )}
                </span>
                <span className="text-[#1A1A1A] text-right">{destinationLabel}</span>
              </div>
              {order.deliverySlot && (
                <div className="flex justify-between gap-4">
                  <span className="shrink-0">
                    {t(isClickAndCollect ? 'Pick-up Window' : 'Delivery Slot')}
                  </span>
                  <span className="text-[#1A1A1A] text-right">
                    {t(order.deliverySlot)}
                  </span>
                </div>
              )}
              {order.remarks && (
                <div className="flex justify-between gap-4">
                  <span className="shrink-0">{t('Remarks')}</span>
                  <span className="text-[#1A1A1A] text-right">{t(order.remarks)}</span>
                </div>
              )}
            </div>
          )}

          <div className="pt-[4px] flex justify-center">
            <button
              type="button"
              onClick={() => setShowAllInfo((v) => !v)}
              className="px-[14px] py-[4px] rounded-full bg-subtle text-[11px] text-[#666666]"
            >
              {t(
                showAllInfo
                  ? 'Hide order information'
                  : 'View all order information'
              )}
            </button>
          </div>
        </section>

        {/* Estimated Reward (in-progress) / Rewards Earned (completed / offline) */}
        <section className="bg-card rounded-card p-[14px] space-y-[10px] text-[13px]">
          <h2 className="text-[14px] leading-[20px] font-bold font-heading text-heading">
            {t(
              !isCompleted && !isInStore ? 'Estimated reward' : 'Rewards Earned'
            )}
          </h2>
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-[8px] text-[#1A1A1A]">
              <img
                src={ASSETS.yuuCoin}
                alt="yuu"
                className="w-[18px] h-[18px] object-contain shrink-0"
              />
              {t('yuu Points')}
            </span>
            <span className="font-semibold text-[#1A1A1A] tabular-nums">
              +{order.yuuPoints ?? Math.round(order.total / 10)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-[8px] text-[#1A1A1A]">
              <img
                src={CHECKOUT_ASSETS.stampsIcon}
                alt=""
                className="w-[18px] h-[18px] object-contain shrink-0"
              />
              {t('Tourister CLEVA Collection Stamps')}
            </span>
            <span className="font-semibold text-[#1A1A1A] tabular-nums">
              +{order.stamps ?? Math.floor(order.total / 100)}
            </span>
          </div>
        </section>

        {/* You May Like — 2-Column Adaptive Waterfall */}
        <section className="pt-[4px] px-[4px]">
          <h2 className="text-[16px] leading-[24px] font-bold font-heading text-heading mb-[8px]">
            {t('You May Like')}
          </h2>
          <div className="flex gap-[8px] items-start">
            <div className="flex-1 min-w-0 flex flex-col gap-[8px]">
              {youMayLike
                .filter((_, idx) => idx % 2 === 0)
                .map((p) => (
                  <ProductCard key={p.id} product={p} variant="waterfall" />
                ))}
            </div>
            <div className="flex-1 min-w-0 flex flex-col gap-[8px]">
              {youMayLike
                .filter((_, idx) => idx % 2 === 1)
                .map((p) => (
                  <ProductCard key={p.id} product={p} variant="waterfall" />
                ))}
            </div>
          </div>
        </section>
      </div>

      {/* Design-System BuyAgainDrawer */}
      <BuyAgainDrawer
        open={buyAgainOpen}
        order={order}
        onClose={() => setBuyAgainOpen(false)}
      />

      {/* E-invoice / Digital Receipt Preview Sheet */}
      <BottomSheetDrawer
        open={einvoiceOpen}
        onClose={() => setEinvoiceOpen(false)}
        title={t('E-invoice')}
        footer={
          <button
            type="button"
            onClick={() => {
              setEinvoiceOpen(false);
              showToast(
                isTc
                  ? `已下載電子發票 #INV-${displayOrderId}`
                  : `E-invoice #INV-${displayOrderId} saved`
              );
            }}
            className="w-full h-[48px] rounded-btn bg-brand text-on-brand text-[16px] leading-[24px] font-bold active:opacity-90"
          >
            {t('Download E-invoice (PDF)')}
          </button>
        }
      >
        <div className="p-[16px] space-y-[12px] text-[12px]">
          <div className="rounded-card border border-[var(--color-border-default)] bg-subtle p-[14px] space-y-[8px]">
            <div className="flex items-center justify-between border-b border-dashed border-[#D6D6D6] pb-[8px]">
              <div>
                <p className="text-[14px] font-bold font-heading text-heading">
                  {brandName}
                </p>
                <p className="text-[11px] text-[#666666]">{destinationLabel}</p>
              </div>
              <span className="px-[8px] py-[2px] rounded-xs-token bg-brand-50 text-brand text-[11px] font-semibold">
                {t('Official E-invoice')}
              </span>
            </div>

            <div className="space-y-[4px] text-[#666666]">
              <div className="flex justify-between">
                <span>{t('Invoice No.')}</span>
                <span className="text-[#1A1A1A] font-medium tabular-nums">
                  INV-{displayOrderId}
                </span>
              </div>
              <div className="flex justify-between">
                <span>{t('Order Time')}</span>
                <span className="text-[#1A1A1A] tabular-nums">{order.createdAt}</span>
              </div>
              <div className="flex justify-between">
                <span>{t('Payment Method')}</span>
                <span className="text-[#1A1A1A]">
                  {t(order.paymentMethod ?? 'Octopus · yuu ID Linked')}
                </span>
              </div>
              {isInStore && (
                <div className="flex justify-between">
                  <span>{t('POS Terminal')}</span>
                  <span className="text-[#1A1A1A] tabular-nums">POS-04 · #8829</span>
                </div>
              )}
            </div>

            <div className="border-t border-dashed border-[#D6D6D6] pt-[8px] space-y-[6px]">
              {order.lineItems.map((li) => (
                <div
                  key={li.key}
                  className="flex items-start justify-between gap-[8px]"
                >
                  <span className="text-[#1A1A1A] flex-1 line-clamp-1">
                    {t(li.name)} ×{li.qty}
                  </span>
                  <span className="text-[#1A1A1A] font-medium tabular-nums shrink-0">
                    &#36;{(li.unitPrice * li.qty).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-dashed border-[#D6D6D6] pt-[8px] flex items-center justify-between text-[14px] font-bold text-[#1A1A1A]">
              <span>{t('Total Paid')}</span>
              <span className="font-price text-price tabular-nums">
                &#36;{order.total.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </BottomSheetDrawer>
    </div>
  );
};
