import React, { useEffect, useState } from 'react';
import { Copy, Eye, Info, MapPin, QrCode } from 'lucide-react';
import { ASSETS, PRODUCTS } from '../../data/catalog';
import { useAppStore } from '../../store/useAppStore';
import { ProductCard } from '../../components/shared/ProductCard';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { useI18n } from '../../i18n';

export const OrderDetailPage: React.FC = () => {
  const { isTc, isMp, brandName, t } = useI18n();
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
      <div className="min-h-dvh bg-canvas flex flex-col">
        <header className="sticky top-0 z-30 bg-card pt-[env(safe-area-inset-top)] border-b border-[#EFEFEF]">
          <div className="h-[48px] px-[12px] flex items-center justify-between">
            <button
              type="button"
              onClick={goBack}
              aria-label="Back"
              className="w-[32px] h-[32px] flex items-center justify-center"
            >
              <BrandIcon name="chevron-left" size={24} color="#1A1A1A" />
            </button>
            <h1 className="text-[16px] font-bold font-heading text-heading">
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

  const isInStore = order.channel === 'instore';
  const isClickAndCollect = !isInStore && order.fulfillmentMode === 'click_and_collect';
  const isCompleted = order.status === 'Completed';
  const isReadyToPickUp = order.status === 'Ready to pick up';
  const hasRefundCases = Boolean(order.refundCaseIds && order.refundCaseIds.length > 0);
  const hasRefundableItems = order.lineItems.some((li) => li.qty > (li.refundedQty ?? 0));

  const orderStatusTitle = t(
    isCompleted
      ? 'Order Completed'
      : isReadyToPickUp
        ? 'Ready for Pick-up'
        : order.status === 'To Pay'
          ? 'Awaiting Payment'
          : 'Preparing your Order'
  );

  const destinationLabel = t(order.destination);

  const orderStatusDesc = isCompleted
    ? isTc
      ? `已於 ${order.createdAt} 送達並完成，感謝你選購 ${brandName}。`
      : `Delivered & completed on ${order.createdAt}. Thank you for shopping with ${brandName}.`
    : isReadyToPickUp
      ? isTc
        ? `你的訂單已於 ${destinationLabel} 備妥，請於 21:00 前到店自取。`
        : `Your order is packed and ready at ${order.destination}. Please collect before 21:00.`
      : t('We are preparing your order with food safety and freshness procedures.');

  const brandedTitle = isMp
    ? order.title.replace(/^Wellcome\b/i, 'Market Place')
    : order.title;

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
    showToast(t('Order number copied'));
  };

  const handleBuyAgain = () => {
    order.lineItems.forEach((li) =>
      addToCart(li.productId, li.qty, li.variantId, true)
    );
    showToast(
      isTc
        ? `已將 ${order.itemCount} 件貨品重新加入購物車`
        : `${order.itemCount} item${order.itemCount > 1 ? 's' : ''} added back to cart`
    );
    navigate('cart');
  };

  return (
    <div className="min-h-dvh bg-canvas pb-[28px]">
      {/* Sticky Top Action Bar */}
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
          aria-label="Back"
          className={`w-[36px] h-[36px] rounded-full flex items-center justify-center shrink-0 active:scale-95 transition-all ${
            scrolled ? 'bg-transparent' : 'bg-white/95 shadow-sm'
          }`}
        >
          <BrandIcon name="chevron-left" size={22} color="#1A1A1A" />
        </button>

        <span
          className={`flex-1 text-center text-[15px] leading-[20px] font-bold font-heading text-heading truncate transition-opacity duration-200 ${
            scrolled ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          {orderStatusTitle}
        </span>

        <button
          type="button"
          onClick={() => showToast(t('Support chat opened'))}
          aria-label="Support"
          className={`w-[36px] h-[36px] rounded-full flex items-center justify-center shrink-0 active:scale-95 transition-all ${
            scrolled ? 'bg-transparent' : 'bg-white/95 shadow-sm'
          }`}
        >
          <BrandIcon name="help-agent" size={20} color="#1A1A1A" />
        </button>
      </header>

      {/* 1. Top Map Hero (Figma 5981:291913) */}
      <section className="relative h-[180px] w-full overflow-hidden bg-[#ECE8E0]">
        <img
          src={ASSETS.mapImage}
          alt={isClickAndCollect || isInStore ? 'Store Map' : 'Delivery Map'}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-x-0 bottom-0 h-[48px] bg-gradient-to-t from-[var(--color-bg-card)] to-transparent" />

        <div
          className={`absolute ${
            isClickAndCollect || isInStore ? 'left-[52%]' : 'left-[26%]'
          } top-[48%] -translate-y-1/2 flex flex-col items-center`}
        >
          <span className="px-[10px] py-[2px] rounded-full bg-white shadow-md text-[11px] font-semibold text-[#1A1A1A] mb-[4px] whitespace-nowrap">
            {isCompleted
              ? t('Completed')
              : isClickAndCollect
                ? isTc
                  ? `已於 ${destinationLabel} 備妥`
                  : `Ready at ${order.destination}`
                : t('Picking')}
          </span>
          <span className="w-[34px] h-[34px] rounded-full bg-brand border-2 border-white shadow-md flex items-center justify-center">
            <BrandIcon
              name={isClickAndCollect || isInStore ? 'store' : 'truck'}
              size={18}
              color="#FFFFFF"
            />
          </span>
        </div>
      </section>

      {/* 2. Status Summary Header */}
      <section className="bg-card px-[14px] pt-[4px] pb-[14px] space-y-[8px]">
        <span className="inline-flex items-center gap-[4px] bg-subtle px-[8px] py-[3px] rounded-xs-token text-[11px] leading-[14px] text-[#1A1A1A]">
          <BrandIcon
            name={isClickAndCollect || isInStore ? 'cnc-bag' : 'truck'}
            size={14}
            color="var(--color-brand-primary)"
          />
          {t(isInStore ? 'In-Store' : isClickAndCollect ? 'Click & Collect' : 'Home Delivery')}
        </span>
        <h1 className="text-[16px] leading-[22px] font-bold font-heading text-heading">
          {orderStatusTitle}
        </h1>
        <p className="text-[12px] leading-[17px] text-[#666666]">{orderStatusDesc}</p>
        <div className="pt-[4px] flex items-center gap-[8px] flex-wrap">
          <button
            type="button"
            onClick={handleBuyAgain}
            className="h-[32px] px-[12px] rounded-btn bg-brand text-[12px] font-semibold text-on-brand active:opacity-90"
          >
            {t('Buy Again')}
          </button>

          {hasRefundableItems && (
            <button
              type="button"
              onClick={() => openRefundForOrder(order.id)}
              className="h-[32px] px-[12px] rounded-sm-token border border-[#E0E0E0] text-[12px] font-medium text-[#1A1A1A] active:bg-subtle"
            >
              {t('Request Refund')}
            </button>
          )}

          {hasRefundCases && (
            <button
              type="button"
              onClick={() => {
                const latestCase = order.refundCaseIds![order.refundCaseIds!.length - 1];
                openRefundDetail(latestCase);
              }}
              className="h-[32px] px-[12px] rounded-sm-token border border-brand/30 bg-brand-50 text-[12px] font-semibold text-brand active:opacity-90"
            >
              {t('View Refund')}
            </button>
          )}

          {!order.reviewed ? (
            <button
              type="button"
              onClick={() => openFeedbackForOrder(order.id)}
              className="h-[32px] px-[12px] rounded-sm-token border border-[#E0E0E0] text-[12px] font-medium text-[#1A1A1A] active:bg-subtle"
            >
              {t('Review (+50 pts)')}
            </button>
          ) : (
            <span className="h-[32px] px-[10px] rounded-sm-token bg-[#EAF7EF] text-[12px] font-semibold text-[#178A4A] inline-flex items-center">
              {t('Reviewed ✓')}
            </span>
          )}

          <button
            type="button"
            onClick={() =>
              showToast(
                isTc
                  ? `正在連接 ${brandName} 客戶服務…`
                  : `Connecting to ${brandName} Support...`
              )
            }
            className="h-[32px] px-[12px] rounded-sm-token border border-[#E0E0E0] text-[12px] font-medium text-[#1A1A1A] active:bg-subtle"
          >
            {t('Contact Us')}
          </button>

          {isClickAndCollect && (
            <button
              type="button"
              onClick={() =>
                showToast(
                  isTc
                    ? `已開啟前往 ${destinationLabel} 的路線`
                    : `Directions to ${order.destination} opened`
                )
              }
              className="h-[32px] px-[12px] rounded-sm-token border border-[#E0E0E0] text-[12px] font-medium text-[#1A1A1A] inline-flex items-center gap-[4px] active:bg-subtle"
            >
              <MapPin className="w-[13px] h-[13px] text-brand" />
              {t('Store Directions')}
            </button>
          )}
        </div>
      </section>

      <div className="px-[8px] pt-[8px] space-y-[8px]">
        {/* Click & Collect Dedicated Pick-up Code & Store Info Card */}
        {isClickAndCollect && !isCompleted && (
          <section className="bg-card rounded-lg-token p-[12px] flex items-center justify-between gap-[12px] border border-brand/20">
            <div className="min-w-0 space-y-[4px]">
              <span className="text-[11px] leading-[14px] font-medium text-[#666666]">
                {t('Pick-up Code')} · {destinationLabel}
              </span>
              <p className="text-[22px] leading-[26px] font-bold font-price tracking-[0.08em] text-brand tabular-nums">
                482 916
              </p>
              <p className="text-[11px] leading-[14px] text-[#666666]">
                {t('Counter Hours:')} {t(order.deliverySlot ?? 'Today 08:00 – 22:00')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => showToast(t('Pick-up QR Code displayed for counter scan'))}
              className="w-[68px] h-[68px] rounded-card bg-brand-50 border border-brand/25 flex flex-col items-center justify-center gap-[4px] shrink-0 active:scale-95 transition-transform"
            >
              <QrCode className="w-[26px] h-[26px] text-brand" strokeWidth={1.8} />
              <span className="text-[10px] leading-[12px] font-semibold text-brand">
                {t('Show QR')}
              </span>
            </button>
          </section>
        )}

        {/* 3. Order Node Progress Card */}
        <section className="bg-card rounded-lg-token p-[12px] space-y-[14px]">
          <h2 className="text-[14px] leading-[20px] font-bold font-heading text-heading">
            {t('Order node')}
          </h2>

          <div className="relative">
            <div className="absolute left-[14%] right-[14%] top-[9px] h-[2px] bg-[#E5E7EB]" />
            <div
              className={`absolute left-[14%] top-[9px] h-[2px] bg-brand ${
                progressStage === 3 ? 'right-[14%]' : 'w-[28%]'
              }`}
            />

            <div className="grid grid-cols-3 gap-[4px] relative z-10 text-center">
              <div className="flex flex-col items-center">
                <span className="w-[20px] h-[20px] rounded-full bg-brand text-white flex items-center justify-center">
                  <BrandIcon name="check" size={12} color="#FFFFFF" />
                </span>
                <p className="text-[11px] leading-[14px] font-bold text-[#1A1A1A] mt-[6px]">
                  {t(isClickAndCollect ? 'Order confirmed' : 'Preparing your order')}
                </p>
                <p className="text-[10px] leading-[14px] text-[#858585] mt-[2px]">
                  {order.createdAt}
                </p>
              </div>

              <div className="flex flex-col items-center">
                {progressStage >= 2 ? (
                  <span className="w-[20px] h-[20px] rounded-full bg-brand text-white flex items-center justify-center">
                    <BrandIcon name="check" size={12} color="#FFFFFF" />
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
                  {t(isClickAndCollect ? 'Packed at store' : 'Out for delivery')}
                </p>
              </div>

              <div className="flex flex-col items-center">
                {progressStage === 3 ? (
                  <span className="w-[20px] h-[20px] rounded-full bg-brand text-white flex items-center justify-center">
                    <BrandIcon name="check" size={12} color="#FFFFFF" />
                  </span>
                ) : (
                  <span className="w-[10px] h-[10px] mt-[5px] mb-[5px] rounded-full bg-[#9CA3AF]" />
                )}
                <p
                  className={`text-[11px] leading-[14px] mt-[6px] ${
                    progressStage === 3
                      ? 'font-bold text-brand'
                      : 'font-medium text-[#666666]'
                  }`}
                >
                  {t(
                    isCompleted
                      ? 'Completed'
                      : isClickAndCollect
                        ? 'Ready for pick-up'
                        : 'Expected delivery'
                  )}
                </p>
                <p className="text-[10px] leading-[14px] text-[#858585] mt-[2px]">
                  {t(order.deliverySlot ?? order.createdAt)}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Order Items & Totals */}
        <section className="bg-card rounded-lg-token p-[12px] space-y-[12px]">
          <h2 className="text-[14px] leading-[20px] font-bold font-heading text-heading">
            {t(brandedTitle)}
          </h2>

          <div className="divide-y divide-[#F5F5F5]">
            {order.lineItems.map((li) => (
              <div key={li.key} className="py-[10px] first:pt-0 last:pb-0 space-y-[8px]">
                <div
                  onClick={() => navigate('pdp', li.productId)}
                  className="flex items-start gap-[10px] cursor-pointer active:opacity-85"
                >
                  <div className="w-[56px] h-[56px] rounded-sm-token border border-[#F2F2F2] p-1 flex items-center justify-center shrink-0 bg-white">
                    <img
                      src={li.image}
                      alt={t(li.name)}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-[6px]">
                      <p className="text-[13px] leading-[18px] font-medium text-[#1A1A1A]">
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
                          {t(li.refundStatus === 'refunded' ? 'Refunded' : 'Refunding')}
                        </span>
                      )}
                    </div>
                    {li.shortSpec && (
                      <p className="text-[11px] text-[#858585] mt-[2px]">{t(li.shortSpec)}</p>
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
                    <div className="w-[32px] h-[32px] rounded-xs-token border border-[#F2F2F2] p-0.5 flex items-center justify-center shrink-0 bg-white">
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
            ))}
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
            {deliveryFee > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-[#3D3D3D]">
                  {t(isClickAndCollect ? 'Pick-up fee' : 'Delivery fee')}
                </span>
                <span className="font-medium text-[#1A1A1A] tabular-nums">
                  +&#36;{deliveryFee.toFixed(2)}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-[4px] text-[#3D3D3D]">
                {t(isClickAndCollect ? 'Pick-up packaging' : 'Handling & packaging fee')}{' '}
                <Info className="w-[13px] h-[13px] text-[#858585]" />
              </span>
              <span className="font-medium text-[#1A1A1A] tabular-nums">
                {packagingFee > 0 ? `+$${packagingFee.toFixed(2)}` : '$0.00'}
              </span>
            </div>
            {discountTotal > 0 && (
              <div className="flex items-center justify-between text-brand">
                <span>{t('Discounts & Promos')}</span>
                <span className="font-semibold tabular-nums">
                  -&#36;{discountTotal.toFixed(2)}
                </span>
              </div>
            )}
            <div className="flex items-center justify-end gap-[4px] pt-[6px] border-t border-[#F2F2F2]">
              <span className="text-[12px] text-[#3D3D3D]">{t('Total Paid:')}</span>
              <span className="text-[16px] font-bold font-price text-heading tabular-nums">
                &#36;{order.total.toFixed(2)}
              </span>
            </div>
          </div>
        </section>

        {/* 5. Order Information */}
        <section className="bg-card rounded-lg-token p-[12px] space-y-[10px] text-[12px]">
          <h2 className="text-[14px] leading-[20px] font-bold font-heading text-heading">
            {t('Order Information')}
          </h2>

          <div className="flex items-center justify-between">
            <span className="text-[#666666]">{t('Order Number')}</span>
            <div className="inline-flex items-center gap-[8px]">
              <span className="font-medium text-[#1A1A1A] tabular-nums">{order.id}</span>
              <button
                type="button"
                onClick={handleCopyOrderNo}
                className="inline-flex items-center gap-[3px] text-[#666666] active:text-[#1A1A1A]"
              >
                <Copy className="w-[13px] h-[13px]" />
                {t('Copy')}
              </button>
            </div>
          </div>

          {!isClickAndCollect && !isInStore && (
            <div className="flex items-center justify-between">
              <span className="text-[#666666]">{t('Check signature')}</span>
              <button
                type="button"
                onClick={() => showToast(t('Delivery signature available upon completion'))}
                className="inline-flex items-center gap-[4px] text-[#666666]"
              >
                <Eye className="w-[14px] h-[14px]" />
                {t('View')}
              </button>
            </div>
          )}

          <div className="flex items-center justify-between">
            <span className="text-[#666666]">{t('E-Receipt')}</span>
            <button
              type="button"
              onClick={() =>
                showToast(
                  isTc
                    ? `已開啟電子收據 #${order.id}`
                    : `E-Receipt #${order.id} opened`
                )
              }
              className="inline-flex items-center gap-[4px] text-[#666666]"
            >
              <Eye className="w-[14px] h-[14px]" />
              {t('View')}
            </button>
          </div>

          {showAllInfo && (
            <div className="pt-[8px] border-t border-[#F2F2F2] space-y-[6px] text-[#666666]">
              <div className="flex justify-between gap-4">
                <span className="shrink-0">{t('Order Time')}</span>
                <span className="text-[#1A1A1A] text-right">{order.createdAt}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="shrink-0">{t('Payment Method')}</span>
                <span className="text-[#1A1A1A] text-right">
                  {order.paymentMethod ?? 'Hang Seng enJoy Card **** 8821'}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="shrink-0">
                  {t(isInStore ? 'Store' : isClickAndCollect ? 'Pick-up Store' : 'Delivery Address')}
                </span>
                <span className="text-[#1A1A1A] text-right">{destinationLabel}</span>
              </div>
              {order.deliverySlot && (
                <div className="flex justify-between gap-4">
                  <span className="shrink-0">
                    {t(isClickAndCollect ? 'Pick-up Window' : 'Delivery Slot')}
                  </span>
                  <span className="text-[#1A1A1A] text-right">{t(order.deliverySlot)}</span>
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
              {t(showAllInfo ? 'Hide order information' : 'View all order information')}
            </button>
          </div>
        </section>

        {/* 6. Rewards Earned */}
        <section className="bg-card rounded-lg-token p-[12px] space-y-[10px] text-[13px]">
          <h2 className="text-[14px] leading-[20px] font-bold font-heading text-heading">
            {t('Rewards Earned')}
          </h2>
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-[8px] text-[#1A1A1A]">
              <img src={ASSETS.yuuCoin} alt="yuu" className="w-[18px] h-[18px] object-contain" />
              {t('yuu Points')}
            </span>
            <span className="font-semibold text-[#1A1A1A] tabular-nums">
              +{order.yuuPoints ?? Math.round(order.total / 10)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-[8px] text-[#1A1A1A]">
              <span className="w-[18px] h-[18px] rounded-full bg-brand inline-flex items-center justify-center shrink-0">
                <BrandIcon name="promo-outline" size={11} color="#FFFFFF" />
              </span>
              {t('Tourister CLEVA Collection Stamps')}
            </span>
            <span className="font-semibold text-[#1A1A1A] tabular-nums">
              +{order.stamps ?? Math.floor(order.total / 100)}
            </span>
          </div>
        </section>

        {/* 7. You May Like — 2-Column Adaptive Waterfall */}
        <section className="pt-[4px]">
          <h2 className="text-[16px] leading-[24px] font-bold font-heading text-heading px-[4px] mb-[8px]">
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
    </div>
  );
};
