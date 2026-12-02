import React, { useEffect, useState } from 'react';
import { Check, Copy, Eye, Info, MapPin, QrCode } from 'lucide-react';
import { ASSETS, ICONS, PRODUCTS } from '../../data/catalog';
import { useAppStore } from '../../store/useAppStore';
import { ProductCard } from '../../components/shared/ProductCard';

export const OrderDetailPage: React.FC = () => {
  const goBack = useAppStore((s) => s.goBack);
  const showToast = useAppStore((s) => s.showToast);
  const activeOrderContext = useAppStore((s) => s.activeOrderContext);

  const [showAllInfo, setShowAllInfo] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 96);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isClickAndCollect = activeOrderContext?.fulfillment === 'click_and_collect';
  const orderNumber = activeOrderContext?.id ?? '10008099984271';
  const orderStatusTitle = isClickAndCollect ? 'Ready for Pick-up' : 'Preparing your Order';
  const orderStatusDesc = isClickAndCollect
    ? 'Your order is packed and ready at Wellcome · Lok Ma Chau MTR. Please collect before 21:00 today.'
    : 'We are preparing your order with food safety or freshness procedures.';

  const youMayLike = PRODUCTS.filter((p) =>
    ['belena-shiraz', 'bin-180-wine', 'nissin-bowl', 'jumbo-blueberry'].includes(p.id)
  );

  const handleCopyOrderNo = () => {
    navigator.clipboard?.writeText(orderNumber).catch(() => {});
    showToast('Order number copied');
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
          alt={isClickAndCollect ? 'Pick-up Store Map' : 'Delivery Map'}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-x-0 bottom-0 h-[48px] bg-gradient-to-t from-white to-transparent" />

        {/* Map Pin Callout — differs between Home Delivery (Picking/Delivery) & Click & Collect (Store Ready) */}
        <div
          className={`absolute ${
            isClickAndCollect ? 'left-[52%]' : 'left-[26%]'
          } top-[48%] -translate-y-1/2 flex flex-col items-center`}
        >
          <span className="px-[10px] py-[2px] rounded-full bg-white shadow-md text-[11px] font-semibold text-[#1A1A1A] mb-[4px] whitespace-nowrap">
            {isClickAndCollect ? 'Ready at Lok Ma Chau' : 'Picking'}
          </span>
          <span className="w-[34px] h-[34px] rounded-full bg-[#E40032] border-2 border-white shadow-md flex items-center justify-center">
            <img
              src={isClickAndCollect ? ICONS.store : ICONS.truck}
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
            src={isClickAndCollect ? ICONS.cncBag : ICONS.truckRed}
            alt=""
            className="w-[14px] h-[14px] object-contain"
          />
          {isClickAndCollect ? 'Click & Collect' : 'Home Delivery'}
        </span>
        <h1 className="text-[16px] leading-[22px] font-bold text-[#1A1A1A]">
          {orderStatusTitle}
        </h1>
        <p className="text-[12px] leading-[17px] text-[#666666]">{orderStatusDesc}</p>
        <div className="pt-[2px] flex items-center gap-[8px]">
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
              onClick={() => showToast('Directions to Wellcome Lok Ma Chau opened')}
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
        {isClickAndCollect && (
          <section className="bg-white rounded-[12px] p-[12px] flex items-center justify-between gap-[12px] border border-[#FFE4E7]">
            <div className="min-w-0 space-y-[4px]">
              <span className="text-[11px] leading-[14px] font-medium text-[#666666]">
                Pick-up Code · Lok Ma Chau MTR
              </span>
              <p className="text-[22px] leading-[26px] font-bold tracking-[0.08em] text-[#E40032] tabular-nums">
                482 916
              </p>
              <p className="text-[11px] leading-[14px] text-[#666666]">
                Counter Hours: Today 08:00 – 22:00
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
            {/* Connector Line */}
            <div className="absolute left-[14%] right-[14%] top-[9px] h-[2px] bg-[#E5E7EB]" />
            <div
              className={`absolute left-[14%] top-[9px] h-[2px] bg-[#E40032] ${
                isClickAndCollect ? 'right-[14%]' : 'w-[28%]'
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
                  26 Oct, 16:22
                </p>
              </div>

              <div className="flex flex-col items-center">
                {isClickAndCollect ? (
                  <span className="w-[20px] h-[20px] rounded-full bg-[#E40032] text-white flex items-center justify-center">
                    <Check className="w-[12px] h-[12px]" strokeWidth={3} />
                  </span>
                ) : (
                  <span className="w-[10px] h-[10px] mt-[5px] mb-[5px] rounded-full bg-[#9CA3AF]" />
                )}
                <p
                  className={`text-[11px] leading-[14px] mt-[6px] ${
                    isClickAndCollect
                      ? 'font-bold text-[#1A1A1A]'
                      : 'font-medium text-[#666666]'
                  }`}
                >
                  {isClickAndCollect ? 'Packed at store' : 'Preparing for shipment'}
                </p>
                {isClickAndCollect && (
                  <p className="text-[10px] leading-[14px] text-[#858585] mt-[2px]">
                    26 Oct, 17:05
                  </p>
                )}
              </div>

              <div className="flex flex-col items-center">
                {isClickAndCollect ? (
                  <span className="w-[20px] h-[20px] rounded-full bg-[#E40032] text-white flex items-center justify-center">
                    <Check className="w-[12px] h-[12px]" strokeWidth={3} />
                  </span>
                ) : (
                  <span className="w-[10px] h-[10px] mt-[5px] mb-[5px] rounded-full bg-[#9CA3AF]" />
                )}
                <p
                  className={`text-[11px] leading-[14px] mt-[6px] ${
                    isClickAndCollect
                      ? 'font-bold text-[#E40032]'
                      : 'font-medium text-[#666666]'
                  }`}
                >
                  {isClickAndCollect ? 'Ready for pick-up' : 'Expected delivery time'}
                </p>
                <p className="text-[10px] leading-[14px] text-[#858585] mt-[2px]">
                  {isClickAndCollect ? 'Today 14:00 - 21:00' : '15 Oct - 23 Oct 2024'}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Order Items & Totals */}
        <section className="bg-white rounded-[12px] p-[12px] space-y-[12px]">
          <h2 className="text-[14px] leading-[20px] font-bold text-[#1A1A1A]">
            {activeOrderContext?.title ?? 'Pre-order Fresh'}
          </h2>

          <div className="flex items-start gap-[10px]">
            <div className="w-[52px] h-[52px] rounded-[6px] border border-[#F2F2F2] p-1 flex items-center justify-center shrink-0">
              <img src={ASSETS.fujiApple} alt="" className="w-full h-full object-contain" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] leading-[18px] font-medium text-[#1A1A1A]">
                Tasmania Ruby Jumbo Cherry 28mm+ (Gross Weight: 2KG) 1CS
              </p>
              <p className="text-[11px] text-[#858585] mt-[2px]">2KG</p>
              <div className="mt-[4px] flex items-center justify-between text-[12px]">
                <span className="text-[#3D3D3D]">Qty: 2</span>
                <span className="font-semibold text-[#1A1A1A]">&#36;214.00</span>
              </div>
            </div>
          </div>

          <div className="flex justify-center">
            <span className="px-[12px] py-[3px] rounded-full bg-[#F2F2F2] text-[11px] text-[#666666]">
              Total {activeOrderContext?.itemCount ?? 2} pieces / 4.00Kg
            </span>
          </div>

          <div className="pt-[8px] border-t border-[#F2F2F2] space-y-[8px] text-[13px]">
            <div className="flex items-center justify-between">
              <span className="text-[#3D3D3D]">Items total</span>
              <span className="font-medium text-[#1A1A1A]">&#36;428.00</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-[4px] text-[#3D3D3D]">
                {isClickAndCollect ? 'Pick-up fee' : 'Handling fee'}{' '}
                <Info className="w-[13px] h-[13px] text-[#858585]" />
              </span>
              <span className="font-medium text-[#1A1A1A]">
                {isClickAndCollect ? '$0.00' : '+$2.00'}
              </span>
            </div>
            <div className="flex items-center justify-end gap-[4px] pt-[6px] border-t border-[#F2F2F2]">
              <span className="text-[12px] text-[#3D3D3D]">Total:</span>
              <span className="text-[16px] font-bold text-[#1A1A1A]">
                &#36;{isClickAndCollect ? '428.00' : '430.00'}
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
              <span className="font-medium text-[#1A1A1A]">{orderNumber}</span>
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

          {!isClickAndCollect && (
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
              onClick={() => showToast(`E-Receipt #${orderNumber} opened`)}
              className="inline-flex items-center gap-[4px] text-[#666666]"
            >
              <Eye className="w-[14px] h-[14px]" />
              View
            </button>
          </div>

          {showAllInfo && (
            <div className="pt-[8px] border-t border-[#F2F2F2] space-y-[6px] text-[#666666]">
              <div className="flex justify-between">
                <span>Payment Method</span>
                <span className="text-[#1A1A1A]">Hang Seng enJoy Card **** 8821</span>
              </div>
              <div className="flex justify-between">
                <span>{isClickAndCollect ? 'Pick-up Store' : 'Delivery Address'}</span>
                <span className="text-[#1A1A1A]">
                  {isClickAndCollect
                    ? 'Wellcome · Lok Ma Chau MTR'
                    : 'Laguna Verde Tower 3 18/F'}
                </span>
              </div>
              {isClickAndCollect && (
                <div className="flex justify-between">
                  <span>Pick-up Window</span>
                  <span className="text-[#1A1A1A]">Today 14:00 – 21:00</span>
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
            <span className="font-semibold text-[#1A1A1A]">+20</span>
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
            <span className="font-semibold text-[#1A1A1A]">+2</span>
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
