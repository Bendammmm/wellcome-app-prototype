import React, { useEffect, useState } from 'react';
import { Check, Copy, Eye, Info, MapPin, QrCode } from 'lucide-react';
import { ASSETS, ICONS, PRODUCTS } from '../../data/catalog';
import { useAppStore } from '../../store/useAppStore';
import { ProductCard } from '../../components/shared/ProductCard';

export const OrderDetailPage: React.FC = () => {
  const goBack = useAppStore((s) => s.goBack);
  const navigate = useAppStore((s) => s.navigate);
  const showToast = useAppStore((s) => s.showToast);
  const orders = useAppStore((s) => s.orders);
  const activeOrderId = useAppStore((s) => s.activeOrderId);
  const openRefundForOrder = useAppStore((s) => s.openRefundForOrder);
  const openRefundDetail = useAppStore((s) => s.openRefundDetail);
  const openFeedbackForOrder = useAppStore((s) => s.openFeedbackForOrder);
  const addToCart = useAppStore((s) => s.addToCart);

  const [showAllInfo, setShowAllInfo] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 96);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const order = orders.find((o) => o.id === activeOrderId) ?? orders[0] ?? null;

  const youMayLike = PRODUCTS.filter((p) =>
    ['belena-shiraz', 'bin-180-wine', 'nissin-bowl', 'jumbo-blueberry'].includes(p.id)
  );

  if (!order) {
    return (
      <div className="min-h-dvh bg-[#F7F7F7] flex flex-col">
        <header className="sticky top-0 z-30 bg-white pt-[env(safe-area-inset-top)] border-b border-[#EFEFEF]">
          <div className="h-[48px] px-[12px] flex items-center justify-between">
            <button
              type="button"
              onClick={goBack}
              aria-label="Back"
              className="w-[32px] h-[32px] flex items-center justify-center"
            >
              <img src={ICONS.chevronLeft} alt="" className="w-[24px] h-[24px] object-contain" />
            </button>
            <h1 className="text-[16px] font-bold text-[#1A1A1A]">Order Details</h1>
            <div className="w-[32px]" />
          </div>
        </header>
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center gap-4">
          <p className="text-[14px] text-[#666666]">No order selected yet.</p>
          <button
            type="button"
            onClick={() => navigate('home')}
            className="h-[40px] px-6 rounded-[8px] bg-[#E40032] text-white text-[14px] font-bold"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const isInStore = order.channel === 'instore';
  const isClickAndCollect = !isInStore && order.fulfillmentMode === 'click_and_collect';
  const isCompleted = order.status === 'Completed';
  const isReadyToPickUp = order.status === 'Ready to pick up';
  const hasRefundCases = Boolean(order.refundCaseIds && order.refundCaseIds.length > 0);
  const hasRefundableItems = order.lineItems.some((li) => li.qty > (li.refundedQty ?? 0));

  const orderStatusTitle = isCompleted
    ? 'Order Completed'
    : isReadyToPickUp
      ? 'Ready for Pick-up'
      : order.status === 'To Pay'
        ? 'Awaiting Payment'
        : 'Preparing your Order';

  const orderStatusDesc = isCompleted
    ? `Delivered & completed on ${order.createdAt}. Thank you for shopping with Wellcome.`
    : isReadyToPickUp
      ? `Your order is packed and ready at ${order.destination}. Please collect before 21:00.`
      : 'We are preparing your order with food safety and freshness procedures.';

  const computedSubtotal =
    order.subtotal ??
    Number(
      order.lineItems.reduce((sum, li) => sum + li.unitPrice * li.qty, 0).toFixed(2)
    );
  const deliveryFee = order.deliveryFee ?? 0;
  const packagingFee = order.packagingFee ?? 0;
  const discountTotal = order.discountTotal ?? 0;

  const progressStage: 1 | 2 | 3 = isCompleted || isReadyToPickUp ? 3 : 1;

  const handleCopyOrderNo = () => {
    navigator.clipboard?.writeText(order.id).catch(() => {});
    showToast('Order number copied');
  };

  const handleBuyAgain = () => {
    order.lineItems.forEach((li) =>
      addToCart(li.productId, li.qty, li.variantId, true)
    );
    showToast(`${order.itemCount} item${order.itemCount > 1 ? 's' : ''} added back to cart`);
    navigate('cart');
  };

  return (
    <div className="min-h-dvh bg-[#F7F7F7] pb-[28px]">
      {/* Sticky Top Action Bar: floats over map at top, transitions to solid sticky bar on scroll */}
      <header
        className={`app-fixed-bar top-0 z-40 px-[12px] pt-[max(10px,env(safe-area-inset-top))] pb-[8px] flex items-center justify-between gap-[8px] transition-all duration-200 ${
          scrolled
            ? 'bg-white border-b border-[#EFEFEF] shadow-[0_1px_6px_rgba(0,0,0,0.05)]'
            : 'bg-transparent'
        }`}
      >
        <button
          type="button"
          onClick={goBack}
          aria-label="Back"
          className={`w-[36px] h-[36px] rounded-full flex items-center justify-center shrink-0 active:scale-95 transition-all ${
            scrolled ? 'bg-transparent' : 'bg-white/95 shadow-sm'
          }`}
        >
          <img src={ICONS.chevronLeft} alt="" className="w-[24px] h-[24px] object-contain" />
        </button>

        <span
          className={`flex-1 text-center text-[15px] leading-[20px] font-bold text-[#1A1A1A] truncate transition-opacity duration-200 ${
            scrolled ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          {orderStatusTitle}
        </span>

        <button
          type="button"
          onClick={() => showToast('Support chat opened')}
          aria-label="Support"
          className={`w-[36px] h-[36px] rounded-full flex items-center justify-center shrink-0 active:scale-95 transition-all ${
            scrolled ? 'bg-transparent' : 'bg-white/95 shadow-sm'
          }`}
        >
          <img
            src="/assets/figma/me/help-agent.svg"
            alt="Support"
            className="w-[20px] h-[20px] object-contain"
          />
        </button>
      </header>

      {/* 1. Top Map Hero (Figma 5981:291913) */}
      <section className="relative h-[180px] w-full overflow-hidden bg-[#ECE8E0]">
        <img
          src={ASSETS.mapImage}
          alt={isClickAndCollect || isInStore ? 'Store Map' : 'Delivery Map'}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-x-0 bottom-0 h-[48px] bg-gradient-to-t from-white to-transparent" />

        <div
          className={`absolute ${
            isClickAndCollect || isInStore ? 'left-[52%]' : 'left-[26%]'
          } top-[48%] -translate-y-1/2 flex flex-col items-center`}
        >
          <span className="px-[10px] py-[2px] rounded-full bg-white shadow-md text-[11px] font-semibold text-[#1A1A1A] mb-[4px] whitespace-nowrap">
            {isCompleted
              ? 'Completed'
              : isClickAndCollect
                ? `Ready at ${order.destination}`
                : 'Picking'}
          </span>
          <span className="w-[34px] h-[34px] rounded-full bg-[#E40032] border-2 border-white shadow-md flex items-center justify-center">
            <img
              src={isClickAndCollect || isInStore ? ICONS.store : ICONS.truck}
              alt=""
              className="w-[18px] h-[18px] object-contain brightness-0 invert"
            />
          </span>
        </div>
      </section>

      {/* 2. Status Summary Header */}
      <section className="bg-white px-[14px] pt-[4px] pb-[14px] space-y-[8px]">
        <span className="inline-flex items-center gap-[4px] bg-[#F7F7F7] px-[8px] py-[3px] rounded-[4px] text-[11px] leading-[14px] text-[#1A1A1A]">
          <img
            src={isClickAndCollect || isInStore ? ICONS.cncBag : ICONS.truckRed}
            alt=""
            className="w-[14px] h-[14px] object-contain"
          />
          {isInStore ? 'In-Store' : isClickAndCollect ? 'Click & Collect' : 'Home Delivery'}
        </span>
        <h1 className="text-[16px] leading-[22px] font-bold text-[#1A1A1A]">
          {orderStatusTitle}
        </h1>
        <p className="text-[12px] leading-[17px] text-[#666666]">{orderStatusDesc}</p>
        <div className="pt-[4px] flex items-center gap-[8px] flex-wrap">
          <button
            type="button"
            onClick={handleBuyAgain}
            className="h-[32px] px-[12px] rounded-[6px] bg-[#E40032] text-[12px] font-semibold text-white active:opacity-90"
          >
            Buy Again
          </button>

          {hasRefundableItems && (
            <button
              type="button"
              onClick={() => openRefundForOrder(order.id)}
              className="h-[32px] px-[12px] rounded-[6px] border border-[#E0E0E0] text-[12px] font-medium text-[#1A1A1A] active:bg-[#F7F7F7]"
            >
              Request Refund
            </button>
          )}

          {hasRefundCases && (
            <button
              type="button"
              onClick={() => {
                const latestCase = order.refundCaseIds![order.refundCaseIds!.length - 1];
                openRefundDetail(latestCase);
              }}
              className="h-[32px] px-[12px] rounded-[6px] border border-[#FFD6DC] bg-[#FFF6F5] text-[12px] font-semibold text-[#E40032] active:opacity-90"
            >
              View Refund
            </button>
          )}

          {!order.reviewed ? (
            <button
              type="button"
              onClick={() => openFeedbackForOrder(order.id)}
              className="h-[32px] px-[12px] rounded-[6px] border border-[#E0E0E0] text-[12px] font-medium text-[#1A1A1A] active:bg-[#F7F7F7]"
            >
              Review (+50 pts)
            </button>
          ) : (
            <span className="h-[32px] px-[10px] rounded-[6px] bg-[#EAF7EF] text-[12px] font-semibold text-[#178A4A] inline-flex items-center">
              Reviewed ✓
            </span>
          )}

          <button
            type="button"
            onClick={() => showToast('Connecting to Wellcome Support...')}
            className="h-[32px] px-[12px] rounded-[6px] border border-[#E0E0E0] text-[12px] font-medium text-[#1A1A1A] active:bg-[#F7F7F7]"
          >
            Contact Us
          </button>

          {isClickAndCollect && (
            <button
              type="button"
              onClick={() => showToast(`Directions to ${order.destination} opened`)}
              className="h-[32px] px-[12px] rounded-[6px] border border-[#E0E0E0] text-[12px] font-medium text-[#1A1A1A] inline-flex items-center gap-[4px] active:bg-[#F7F7F7]"
            >
              <MapPin className="w-[13px] h-[13px] text-[#E40032]" />
              Store Directions
            </button>
          )}
        </div>
      </section>

      <div className="px-[8px] pt-[8px] space-y-[8px]">
        {/* Click & Collect Dedicated Pick-up Code & Store Info Card */}
        {isClickAndCollect && !isCompleted && (
          <section className="bg-white rounded-[12px] p-[12px] flex items-center justify-between gap-[12px] border border-[#FFE4E7]">
            <div className="min-w-0 space-y-[4px]">
              <span className="text-[11px] leading-[14px] font-medium text-[#666666]">
                Pick-up Code · {order.destination}
              </span>
              <p className="text-[22px] leading-[26px] font-bold tracking-[0.08em] text-[#E40032] tabular-nums">
                482 916
              </p>
              <p className="text-[11px] leading-[14px] text-[#666666]">
                Counter Hours: {order.deliverySlot ?? 'Today 08:00 – 22:00'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => showToast('Pick-up QR Code displayed for counter scan')}
              className="w-[68px] h-[68px] rounded-[10px] bg-[#FFF6F5] border border-[#FFD6DC] flex flex-col items-center justify-center gap-[4px] shrink-0 active:scale-95 transition-transform"
            >
              <QrCode className="w-[26px] h-[26px] text-[#E40032]" strokeWidth={1.8} />
              <span className="text-[10px] leading-[12px] font-semibold text-[#E40032]">
                Show QR
              </span>
            </button>
          </section>
        )}

        {/* 3. Order Node Progress Card */}
        <section className="bg-white rounded-[12px] p-[12px] space-y-[14px]">
          <h2 className="text-[14px] leading-[20px] font-bold text-[#1A1A1A]">Order node</h2>

          <div className="relative">
            <div className="absolute left-[14%] right-[14%] top-[9px] h-[2px] bg-[#E5E7EB]" />
            <div
              className={`absolute left-[14%] top-[9px] h-[2px] bg-[#E40032] ${
                progressStage === 3 ? 'right-[14%]' : 'w-[28%]'
              }`}
            />

            <div className="grid grid-cols-3 gap-[4px] relative z-10 text-center">
              <div className="flex flex-col items-center">
                <span className="w-[20px] h-[20px] rounded-full bg-[#E40032] text-white flex items-center justify-center">
                  <Check className="w-[12px] h-[12px]" strokeWidth={3} />
                </span>
                <p className="text-[11px] leading-[14px] font-bold text-[#1A1A1A] mt-[6px]">
                  {isClickAndCollect ? 'Order confirmed' : 'Preparing your order'}
                </p>
                <p className="text-[10px] leading-[14px] text-[#858585] mt-[2px]">
                  {order.createdAt}
                </p>
              </div>

              <div className="flex flex-col items-center">
                {progressStage >= 2 ? (
                  <span className="w-[20px] h-[20px] rounded-full bg-[#E40032] text-white flex items-center justify-center">
                    <Check className="w-[12px] h-[12px]" strokeWidth={3} />
                  </span>
                ) : (
                  <span className="w-[10px] h-[10px] mt-[5px] mb-[5px] rounded-full bg-[#9CA3AF]" />
                )}
                <p
                  className={`text-[11px] leading-[14px] mt-[6px] ${
                    progressStage >= 2
                      ? 'font-bold text-[#1A1A1A]'
                      : 'font-medium text-[#666666]'
                  }`}
                >
                  {isClickAndCollect ? 'Packed at store' : 'Out for delivery'}
                </p>
              </div>

              <div className="flex flex-col items-center">
                {progressStage === 3 ? (
                  <span className="w-[20px] h-[20px] rounded-full bg-[#E40032] text-white flex items-center justify-center">
                    <Check className="w-[12px] h-[12px]" strokeWidth={3} />
                  </span>
                ) : (
                  <span className="w-[10px] h-[10px] mt-[5px] mb-[5px] rounded-full bg-[#9CA3AF]" />
                )}
                <p
                  className={`text-[11px] leading-[14px] mt-[6px] ${
                    progressStage === 3
                      ? 'font-bold text-[#E40032]'
                      : 'font-medium text-[#666666]'
                  }`}
                >
                  {isCompleted
                    ? 'Completed'
                    : isClickAndCollect
                      ? 'Ready for pick-up'
                      : 'Expected delivery'}
                </p>
                <p className="text-[10px] leading-[14px] text-[#858585] mt-[2px]">
                  {order.deliverySlot ?? order.createdAt}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Order Items & Totals (100% Real Line Items Snapshot) */}
        <section className="bg-white rounded-[12px] p-[12px] space-y-[12px]">
          <h2 className="text-[14px] leading-[20px] font-bold text-[#1A1A1A]">
            {order.title}
          </h2>

          <div className="divide-y divide-[#F5F5F5]">
            {order.lineItems.map((li) => (
              <div key={li.key} className="py-[10px] first:pt-0 last:pb-0 space-y-[8px]">
                <div
                  onClick={() => navigate('pdp', li.productId)}
                  className="flex items-start gap-[10px] cursor-pointer active:opacity-85"
                >
                  <div className="w-[56px] h-[56px] rounded-[6px] border border-[#F2F2F2] p-1 flex items-center justify-center shrink-0 bg-white">
                    <img
                      src={li.image}
                      alt={li.name}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-[6px]">
                      <p className="text-[13px] leading-[18px] font-medium text-[#1A1A1A]">
                        {li.name}
                      </p>
                      {li.refundStatus && li.refundStatus !== 'none' && (
                        <span
                          className={`shrink-0 px-[6px] py-[1px] rounded-[4px] text-[10px] font-semibold ${
                            li.refundStatus === 'refunded'
                              ? 'bg-[#EAF7EF] text-[#178A4A]'
                              : 'bg-[#FFF6F5] text-[#E40032]'
                          }`}
                        >
                          {li.refundStatus === 'refunded' ? 'Refunded' : 'Refunding'}
                        </span>
                      )}
                    </div>
                    {li.shortSpec && (
                      <p className="text-[11px] text-[#858585] mt-[2px]">{li.shortSpec}</p>
                    )}
                    <div className="mt-[4px] flex items-center justify-between text-[12px]">
                      <span className="text-[#3D3D3D] tabular-nums">
                        &#36;{li.unitPrice.toFixed(2)} × {li.qty}
                      </span>
                      <span className="font-semibold text-[#1A1A1A] tabular-nums">
                        &#36;{(li.unitPrice * li.qty).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>

                {li.giftItem && (
                  <div className="pl-[66px] flex items-center gap-[8px]">
                    <div className="w-[32px] h-[32px] rounded-[4px] border border-[#F2F2F2] p-0.5 flex items-center justify-center shrink-0 bg-white">
                      <img
                        src={li.giftItem.image}
                        alt={li.giftItem.name}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <span className="border border-[#E40032] text-[#E40032] text-[10px] leading-[12px] px-[4px] py-[1px] rounded-[3px] shrink-0">
                      Gift
                    </span>
                    <span className="text-[11px] text-[#666666] truncate flex-1">
                      {li.giftItem.name}
                    </span>
                    <span className="text-[11px] text-[#3D3D3D] shrink-0">
                      ×{li.giftItem.qty}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex justify-center">
            <span className="px-[12px] py-[3px] rounded-full bg-[#F2F2F2] text-[11px] text-[#666666]">
              Total {order.itemCount} {order.itemCount === 1 ? 'piece' : 'pieces'} ({order.lineItems.length} {order.lineItems.length === 1 ? 'product' : 'products'})
            </span>
          </div>

          <div className="pt-[8px] border-t border-[#F2F2F2] space-y-[8px] text-[13px]">
            <div className="flex items-center justify-between">
              <span className="text-[#3D3D3D]">Items total</span>
              <span className="font-medium text-[#1A1A1A] tabular-nums">
                &#36;{computedSubtotal.toFixed(2)}
              </span>
            </div>
            {deliveryFee > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-[#3D3D3D]">
                  {isClickAndCollect ? 'Pick-up fee' : 'Delivery fee'}
                </span>
                <span className="font-medium text-[#1A1A1A] tabular-nums">
                  +&#36;{deliveryFee.toFixed(2)}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-[4px] text-[#3D3D3D]">
                {isClickAndCollect ? 'Pick-up packaging' : 'Handling & packaging fee'}{' '}
                <Info className="w-[13px] h-[13px] text-[#858585]" />
              </span>
              <span className="font-medium text-[#1A1A1A] tabular-nums">
                {packagingFee > 0 ? `+$${packagingFee.toFixed(2)}` : '$0.00'}
              </span>
            </div>
            {discountTotal > 0 && (
              <div className="flex items-center justify-between text-[#E40032]">
                <span>Discounts &amp; Promos</span>
                <span className="font-semibold tabular-nums">
                  -&#36;{discountTotal.toFixed(2)}
                </span>
              </div>
            )}
            <div className="flex items-center justify-end gap-[4px] pt-[6px] border-t border-[#F2F2F2]">
              <span className="text-[12px] text-[#3D3D3D]">Total Paid:</span>
              <span className="text-[16px] font-bold text-[#1A1A1A] tabular-nums">
                &#36;{order.total.toFixed(2)}
              </span>
            </div>
          </div>
        </section>

        {/* 5. Order Information */}
        <section className="bg-white rounded-[12px] p-[12px] space-y-[10px] text-[12px]">
          <h2 className="text-[14px] leading-[20px] font-bold text-[#1A1A1A]">
            Order Information
          </h2>

          <div className="flex items-center justify-between">
            <span className="text-[#666666]">Order Number</span>
            <div className="inline-flex items-center gap-[8px]">
              <span className="font-medium text-[#1A1A1A] tabular-nums">{order.id}</span>
              <button
                type="button"
                onClick={handleCopyOrderNo}
                className="inline-flex items-center gap-[3px] text-[#666666] active:text-[#1A1A1A]"
              >
                <Copy className="w-[13px] h-[13px]" />
                Copy
              </button>
            </div>
          </div>

          {!isClickAndCollect && !isInStore && (
            <div className="flex items-center justify-between">
              <span className="text-[#666666]">Check signature</span>
              <button
                type="button"
                onClick={() => showToast('Delivery signature available upon completion')}
                className="inline-flex items-center gap-[4px] text-[#666666]"
              >
                <Eye className="w-[14px] h-[14px]" />
                View
              </button>
            </div>
          )}

          <div className="flex items-center justify-between">
            <span className="text-[#666666]">E-Receipt</span>
            <button
              type="button"
              onClick={() => showToast(`E-Receipt #${order.id} opened`)}
              className="inline-flex items-center gap-[4px] text-[#666666]"
            >
              <Eye className="w-[14px] h-[14px]" />
              View
            </button>
          </div>

          {showAllInfo && (
            <div className="pt-[8px] border-t border-[#F2F2F2] space-y-[6px] text-[#666666]">
              <div className="flex justify-between gap-4">
                <span className="shrink-0">Order Time</span>
                <span className="text-[#1A1A1A] text-right">{order.createdAt}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="shrink-0">Payment Method</span>
                <span className="text-[#1A1A1A] text-right">
                  {order.paymentMethod ?? 'Hang Seng enJoy Card **** 8821'}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="shrink-0">
                  {isInStore ? 'Store' : isClickAndCollect ? 'Pick-up Store' : 'Delivery Address'}
                </span>
                <span className="text-[#1A1A1A] text-right">{order.destination}</span>
              </div>
              {order.deliverySlot && (
                <div className="flex justify-between gap-4">
                  <span className="shrink-0">
                    {isClickAndCollect ? 'Pick-up Window' : 'Delivery Slot'}
                  </span>
                  <span className="text-[#1A1A1A] text-right">{order.deliverySlot}</span>
                </div>
              )}
              {order.remarks && (
                <div className="flex justify-between gap-4">
                  <span className="shrink-0">Remarks</span>
                  <span className="text-[#1A1A1A] text-right">{order.remarks}</span>
                </div>
              )}
            </div>
          )}

          <div className="pt-[4px] flex justify-center">
            <button
              type="button"
              onClick={() => setShowAllInfo((v) => !v)}
              className="px-[14px] py-[4px] rounded-full bg-[#F2F2F2] text-[11px] text-[#666666]"
            >
              {showAllInfo ? 'Hide order information' : 'View all order information'}
            </button>
          </div>
        </section>

        {/* 6. Rewards Earned */}
        <section className="bg-white rounded-[12px] p-[12px] space-y-[10px] text-[13px]">
          <h2 className="text-[14px] leading-[20px] font-bold text-[#1A1A1A]">Rewards Earned</h2>
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-[8px] text-[#1A1A1A]">
              <img src={ASSETS.yuuCoin} alt="yuu" className="w-[18px] h-[18px] object-contain" />
              yuu Points
            </span>
            <span className="font-semibold text-[#1A1A1A] tabular-nums">
              +{order.yuuPoints ?? Math.round(order.total / 10)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-[8px] text-[#1A1A1A]">
              <img
                src={ICONS.promoOutline}
                alt=""
                className="w-[18px] h-[18px] object-contain invert-0 bg-[#E40032] rounded-full p-0.5"
              />
              Tourister CLEVA Collection Stamps
            </span>
            <span className="font-semibold text-[#1A1A1A] tabular-nums">
              +{order.stamps ?? Math.floor(order.total / 100)}
            </span>
          </div>
        </section>

        {/* 7. You May Like — 2-Column Adaptive Waterfall */}
        <section className="pt-[4px]">
          <h2 className="text-[16px] leading-[24px] font-bold text-[#1A1A1A] px-[4px] mb-[8px]">
            You May Like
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
    </div>
  );
};
