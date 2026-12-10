import React, { useMemo, useState } from 'react';
import { BrandIcon } from '../../components/shared/BrandIcon';
import {
  DELIVERY_ADDRESSES,
  PICKUP_STORES,
  getEffectiveItemMeta,
} from '../../data/catalog';
import { useI18n } from '../../i18n/mpTc';
import { computePricingSummary, useAppStore } from '../../store/useAppStore';
import {
  CHECKOUT_ASSETS,
  CHECKOUT_CASH_VOUCHERS,
  CHECKOUT_COUPONS,
  CHECKOUT_VOUCHERS,
  OUT_OF_STOCK_OPTIONS,
  PAYMENT_METHODS,
  WORRY_FREE_GUARANTEES,
  type DiscountChoice,
  type PaymentMethodOption,
} from './checkoutAssets';
import {
  DiscountPickerDrawer,
  OrderItemsDrawer,
  OutOfStockDrawer,
  PaymentMethodDrawer,
  RemarksDrawer,
  TimeSlotDrawer,
} from './CheckoutDrawers';
import {
  DeliveryAddressDrawer,
  PickupStoreDrawer,
} from './DeliveryAddressDrawer';

export const CheckoutPage: React.FC = () => {
  const goBack = useAppStore((s) => s.goBack);
  const navigate = useAppStore((s) => s.navigate);
  const fulfillmentMode = useAppStore((s) => s.fulfillmentMode);
  const selectedAddressId = useAppStore((s) => s.selectedAddressId);
  const selectedStoreId = useAppStore((s) => s.selectedStoreId);
  const setFulfillment = useAppStore((s) => s.setFulfillment);
  const cartItems = useAppStore((s) => s.cartItems);
  const promoCodeDiscount = useAppStore((s) => s.promoCodeDiscount);
  const applyPromoCode = useAppStore((s) => s.applyPromoCode);
  const submitMockOrder = useAppStore((s) => s.submitMockOrder);
  const showToast = useAppStore((s) => s.showToast);
  const { isMp, isTc, t: i18n } = useI18n();

  const [addresses, setAddresses] = useState(DELIVERY_ADDRESSES);
  const isDelivery = fulfillmentMode === 'delivery';
  const currentAddr =
    addresses.find((a) => a.id === selectedAddressId) ?? addresses[0];
  const currentStore =
    PICKUP_STORES.find((s) => s.id === selectedStoreId) ?? PICKUP_STORES[0];

  const selectedItems = useMemo(
    () => cartItems.filter((item) => item.selected && item.qty > 0),
    [cartItems]
  );

  const pricing = computePricingSummary(cartItems, fulfillmentMode, promoCodeDiscount);

  // Delivery/Pick-up time slot state
  const [slotMode, setSlotMode] = useState<'recommended' | 'custom'>('recommended');
  const [customDateId, setCustomDateId] = useState('tue-10');
  const [customSlotId, setCustomSlotId] = useState('slot-2');
  const [customSlotLabel, setCustomSlotLabel] = useState<string | null>(null);

  // Payment method & payment promo code state
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodOption>(PAYMENT_METHODS[0]);
  const [paymentPromoInput, setPaymentPromoInput] = useState('');

  // Discount rows state (matching Figma Coupon -$10, Voucher -$10, Cash Voucher choose, Payment discount -$40)
  const [selectedCoupon, setSelectedCoupon] = useState<DiscountChoice>(CHECKOUT_COUPONS[0]);
  const [selectedVoucher, setSelectedVoucher] = useState<DiscountChoice>(CHECKOUT_VOUCHERS[0]);
  const [selectedCashVoucher, setSelectedCashVoucher] = useState<DiscountChoice>(
    CHECKOUT_CASH_VOUCHERS[0]
  );

  // Remarks & Out of Stock state
  const [allowPhone, setAllowPhone] = useState(true);
  const [allowKnock, setAllowKnock] = useState(true);
  const [remarksNote, setRemarksNote] = useState('');
  const [outOfStockId, setOutOfStockId] = useState('replace');

  // Drawer open flags
  const [addressDrawerOpen, setAddressDrawerOpen] = useState(false);
  const [timeDrawerOpen, setTimeDrawerOpen] = useState(false);
  const [itemsDrawerOpen, setItemsDrawerOpen] = useState(false);
  const [paymentDrawerOpen, setPaymentDrawerOpen] = useState(false);
  const [remarksDrawerOpen, setRemarksDrawerOpen] = useState(false);
  const [outOfStockDrawerOpen, setOutOfStockDrawerOpen] = useState(false);
  const [discountDrawerKind, setDiscountDrawerKind] = useState<
    null | 'coupon' | 'voucher' | 'cash'
  >(null);

  const recommendedLabel = 'Today 18:00-21:00';
  const activeDeliverySlot =
    slotMode === 'custom' && customSlotLabel ? customSlotLabel : recommendedLabel;

  const couponAmount =
    pricing.couponDiscount > 0 ? pricing.couponDiscount : selectedCoupon.amount;
  const voucherAmount = selectedVoucher.amount;
  const cashVoucherAmount = selectedCashVoucher.amount;
  const paymentDiscountAmount = paymentMethod.discountAmount;

  const extraCheckoutDiscount =
    (pricing.couponDiscount > 0 ? 0 : couponAmount) +
    voucherAmount +
    cashVoucherAmount +
    paymentDiscountAmount;

  const payableTotal = Math.max(
    0,
    Number(
      (pricing.finalTotal + pricing.packagingFee - extraCheckoutDiscount).toFixed(2)
    )
  );

  const remarksSummary = useMemo(() => {
    const parts: string[] = [];
    if (allowPhone) parts.push(i18n('Allow phone notification'));
    if (allowKnock) parts.push(i18n('Allow knocking'));
    if (remarksNote) parts.push(remarksNote);
    return parts.length > 0
      ? parts.join(isTc ? '；' : '; ')
      : i18n('No special instructions');
  }, [allowPhone, allowKnock, remarksNote, isTc]);

  const outOfStockLabel = i18n(
    OUT_OF_STOCK_OPTIONS.find((o) => o.id === outOfStockId)?.label ?? 'Suggest replacement'
  );

  const handleApplyPaymentPromo = () => {
    const trimmed = paymentPromoInput.trim();
    if (!trimmed) return;
    applyPromoCode(trimmed);
    setPaymentPromoInput('');
  };

  const handlePay = () => {
    submitMockOrder({
      deliverySlot: activeDeliverySlot,
      paymentMethod: paymentMethod.last4
        ? `${paymentMethod.name} ${paymentMethod.last4}`
        : paymentMethod.name,
      remarks: remarksSummary,
      outOfStockPreference: outOfStockLabel,
      extraDiscount: extraCheckoutDiscount,
    });
    navigate('payment-success');
  };

  return (
    <div className="min-h-dvh bg-canvas pb-[96px]">
      {/* Sticky Top Header (`Checkout` stays #1A1A1A across WE & MP) */}
      <header className="sticky top-0 z-30 bg-canvas pt-[env(safe-area-inset-top)]">
        <div className="h-[48px] flex items-center justify-between px-[16px]">
          <button
            type="button"
            onClick={goBack}
            aria-label={i18n('Back')}
            className="w-[32px] h-[32px] flex items-center justify-center shrink-0"
          >
            <BrandIcon name="chevron-left" size={24} color="#1A1A1A" />
          </button>
          <h1
            className="flex-1 text-center text-[16px] leading-[24px] font-bold font-sans truncate"
            style={{ color: '#1A1A1A' }}
          >
            {i18n('Checkout')}
          </h1>
          <div className="w-[32px] h-[32px] shrink-0" />
        </div>
      </header>

      {/* Main Content Stack */}
      <div className="mp-edge-stack px-[8px] pt-[4px] flex flex-col gap-[8px]">
        {/* 1. Address / Store Recipient Card */}
        <section className="bg-card rounded-card overflow-hidden text-left">
          <div className="p-[12px] flex flex-col gap-[12px]">
            <button
              type="button"
              onClick={() => setAddressDrawerOpen(true)}
              className="flex flex-col gap-[10px] text-left w-full active:opacity-80 transition-opacity"
            >
              <div className="inline-flex items-center gap-[4px] px-[8px] py-[3px] bg-subtle rounded-xs-token text-[11px] leading-[15px] font-medium text-[#1A1A1A] self-start">
                <BrandIcon
                  name={isDelivery ? 'truck' : 'cnc-bag'}
                  size={13}
                  color="var(--color-brand-primary)"
                />
                <span>
                  {isDelivery ? i18n('Home Delivery') : i18n('Click & collect')}
                </span>
              </div>

              {isDelivery ? (
                <div className="flex flex-col gap-[2px]">
                  <div className="flex items-center gap-[6px] min-w-0">
                    <span className="h-[16px] px-[4px] rounded-sm-token border border-brand bg-card text-[10px] leading-[14px] text-brand inline-flex items-center justify-center shrink-0">
                      {(() => {
                        const tag = currentAddr.tag || 'Home';
                        if (!isTc) return tag;
                        if (tag === 'Home') return '住宅';
                        if (tag === 'Office') return '公司';
                        return i18n(tag);
                      })()}
                    </span>
                    <p
                      className={`text-[16px] leading-[24px] font-bold text-[#1A1A1A] truncate ${
                        isMp ? 'font-heading' : ''
                      }`}
                    >
                      {i18n(currentAddr.title)}
                    </p>
                  </div>
                  <p className="text-[12px] leading-[16px] font-normal text-[#3D3D3D]">
                    {i18n(currentAddr.address)}
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-[4px]">
                  <p
                    className={`text-[16px] leading-[24px] font-bold text-[#1A1A1A] uppercase ${
                      isMp ? 'font-heading' : ''
                    }`}
                  >
                    {i18n(currentStore.name)}
                  </p>
                  <p className="text-[12px] leading-[16px] font-normal text-[#3D3D3D]">
                    {i18n(currentStore.address)}
                  </p>
                </div>
              )}
            </button>

            <button
              type="button"
              onClick={() => setAddressDrawerOpen(true)}
              className="flex items-center justify-between gap-[16px] h-[16px] w-full text-left"
            >
              <div className="flex items-center gap-[16px] text-[12px] leading-[16px] text-[#666666]">
                <span>{currentAddr.recipient}</span>
                <span>{currentAddr.phone}</span>
              </div>
              <BrandIcon name="chevron-right" size={16} color="#858585" />
            </button>
          </div>
        </section>

        {/* 2. Delivery / Estimated Arrival Time + Order Items Preview Card */}
        <section className="bg-card rounded-card p-[12px] flex flex-col gap-[12px]">
          <div className="border-b border-default pb-[12px] flex flex-col gap-[8px]">
            <p className="text-[14px] leading-[20px] font-normal text-[#3D3D3D]">
              {isDelivery
                ? i18n('Deliver time:')
                : i18n('Estimated arrival time:')}
            </p>
            <div className="grid grid-cols-2 gap-[8px]">
              <button
                type="button"
                onClick={() => setSlotMode('recommended')}
                className={`rounded-card p-[8px] flex flex-col gap-[4px] text-left border transition-colors ${
                  slotMode === 'recommended'
                    ? 'bg-brand-50 border-brand'
                    : 'bg-card border-default'
                }`}
              >
                <span className="text-[12px] leading-[16px] font-normal text-[#3D3D3D]">
                  {i18n('Recommended')}
                </span>
                <span
                  className={`text-[16px] leading-[24px] font-bold text-[#1A1A1A] ${
                    isMp ? 'font-heading' : ''
                  }`}
                >
                  {i18n(recommendedLabel)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setTimeDrawerOpen(true)}
                className={`rounded-card p-[8px] flex flex-col gap-[4px] text-left border transition-colors ${
                  slotMode === 'custom' && customSlotLabel
                    ? 'bg-brand-50 border-brand'
                    : 'bg-card border-default'
                }`}
              >
                <div className="flex items-center justify-between gap-[4px] w-full">
                  <span className="text-[12px] leading-[16px] font-normal text-[#3D3D3D]">
                    {i18n('More Options')}
                  </span>
                  <BrandIcon name="chevron-right" size={16} color="#858585" />
                </div>
                <span
                  className={`font-bold truncate w-full ${
                    isMp ? 'font-heading' : ''
                  } ${
                    slotMode === 'custom' && customSlotLabel
                      ? 'text-[14px] leading-[24px] text-[#1A1A1A]'
                      : 'text-[16px] leading-[24px] text-[#858585]'
                  }`}
                >
                  {slotMode === 'custom' && customSlotLabel
                    ? customSlotLabel
                    : i18n('Please select')}
                </span>
              </button>
            </div>
          </div>

          <div className="w-full flex items-center text-left relative">
            <div className="flex-1 min-w-0 flex items-center gap-[8px] overflow-x-auto no-scrollbar pr-[8px]">
              {selectedItems.length > 0 ? (
                selectedItems.map((item) => {
                  const meta = getEffectiveItemMeta(item.productId, item.variantId);
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setItemsDrawerOpen(true)}
                      className="w-[64px] h-[64px] rounded-sm-token bg-white border border-subtle p-1 flex items-center justify-center shrink-0 active:opacity-80"
                    >
                      <img
                        src={meta.image}
                        alt={meta.title}
                        className="w-full h-full object-contain"
                      />
                    </button>
                  );
                })
              ) : (
                <span className="text-[12px] text-[#858585] py-4">
                  {i18n('No items selected')}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setItemsDrawerOpen(true)}
              className="h-[64px] pl-[12px] pr-[2px] flex flex-col items-center justify-center bg-card relative shrink-0 shadow-[-10px_0_12px_-6px_rgba(0,0,0,0.08)]"
            >
              <BrandIcon name="chevron-right" size={16} color="#666666" />
              <span className="text-[10px] leading-[14px] font-medium text-[#666666] whitespace-nowrap">
                {isTc
                  ? `${pricing.totalUnits} 件貨品`
                  : `${pricing.totalUnits} ${pricing.totalUnits === 1 ? 'item' : 'items'}`}
              </span>
            </button>
          </div>
        </section>

        {/* 3. Payment Method Card */}
        <section className="bg-card rounded-card p-[12px] flex flex-col gap-[12px]">
          <button
            type="button"
            onClick={() => setPaymentDrawerOpen(true)}
            className="w-full flex items-center justify-between gap-[12px] text-left"
          >
            <div className="flex-1 flex flex-col gap-[8px] min-w-0">
              <span className="text-[14px] leading-[20px] font-normal text-[#3D3D3D]">
                {i18n('Payment Method:')}
              </span>
              <div className="flex items-center gap-[8px]">
                {paymentMethod.icon ? (
                  <div className="w-[24px] h-[24px] flex items-center justify-center shrink-0">
                    <img
                      src={paymentMethod.icon}
                      alt={paymentMethod.name}
                      className="w-[20px] h-[20px] object-contain"
                    />
                  </div>
                ) : (
                  <span className="w-[24px] h-[24px] rounded-sm-token bg-[#1A1A1A] text-white text-[8px] font-bold flex items-center justify-center shrink-0">
                    {paymentMethod.badgeText}
                  </span>
                )}
                <div className="flex items-baseline gap-[4px] truncate">
                  <span
                    className={`text-[16px] leading-[24px] font-bold text-[#1A1A1A] ${
                      isMp ? 'font-heading' : ''
                    }`}
                  >
                    {paymentMethod.name}
                  </span>
                  {paymentMethod.last4 && (
                    <span className="text-[14px] leading-[20px] font-normal text-[#1A1A1A]">
                      {paymentMethod.last4}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <BrandIcon name="chevron-right" size={16} color="#858585" />
          </button>

          <div className="h-[40px] rounded-input border border-default focus-within:border-brand bg-card px-[12px] flex items-center justify-between gap-[8px] transition-colors">
            <input
              type="text"
              value={paymentPromoInput}
              onChange={(e) => setPaymentPromoInput(e.target.value)}
              placeholder={i18n('Enter payment promo code')}
              className="flex-1 text-[12px] leading-[16px] text-[#1A1A1A] placeholder:text-[#666666] outline-none bg-transparent"
            />
            <button
              type="button"
              disabled={!paymentPromoInput.trim()}
              onClick={handleApplyPaymentPromo}
              className={`text-[11px] leading-[14px] font-medium shrink-0 transition-colors ${
                paymentPromoInput.trim() ? 'text-brand font-bold' : 'text-[#C4C4C4]'
              }`}
            >
              {i18n('Apply')}
            </button>
          </div>
        </section>

        {/* 4. Order Summary Card */}
        <section className="bg-card rounded-card px-[12px] py-[16px] flex flex-col gap-[12px]">
          <div className="flex flex-col gap-[12px]">
            <div className="flex items-center justify-between text-[14px] leading-[20px]">
              <button
                type="button"
                onClick={() =>
                  showToast(i18n('Subtotal before delivery fees and vouchers'))
                }
                className="inline-flex items-center gap-[2px] text-[#3D3D3D]"
              >
                <span>{i18n('Items Subtotal')}</span>
                <img
                  src={CHECKOUT_ASSETS.infoOutlineSm}
                  alt=""
                  className="w-[14px] h-[14px] shrink-0"
                />
              </button>
              <span className="text-[#1A1A1A]">
                &#36;{pricing.rawSubtotal.toFixed(2)}
              </span>
            </div>

            <div className="flex items-center justify-between text-[14px] leading-[20px]">
              <button
                type="button"
                onClick={() =>
                  showToast(
                    isDelivery
                      ? i18n('Free Home Delivery on orders $500+')
                      : i18n('Free Click & Collect on orders $200+')
                  )
                }
                className="inline-flex items-center gap-[2px] text-[#3D3D3D]"
              >
                <span>{i18n('Delivery Fee')}</span>
                <img
                  src={CHECKOUT_ASSETS.infoOutlineSm}
                  alt=""
                  className="w-[14px] h-[14px] shrink-0"
                />
              </button>
              <span className="inline-flex items-center gap-[4px] text-[#1A1A1A]">
                {pricing.deliveryFee === 0 ? (
                  <>
                    <span className="text-[#858585] line-through">
                      &#36;{isDelivery ? '50.00' : '20.00'}
                    </span>
                    <span className="text-[#1A1A1A]">&#36;0.00</span>
                  </>
                ) : (
                  `$${pricing.deliveryFee.toFixed(2)}`
                )}
              </span>
            </div>

            <div className="flex items-center justify-between text-[14px] leading-[20px]">
              <button
                type="button"
                onClick={() =>
                  showToast(
                    i18n('Standard plastic bag & chilled packaging handling fee')
                  )
                }
                className="inline-flex items-center gap-[2px] text-[#3D3D3D]"
              >
                <span>{i18n('Packaging Handling Fee')}</span>
                <img
                  src={CHECKOUT_ASSETS.infoOutlineSm}
                  alt=""
                  className="w-[14px] h-[14px] shrink-0"
                />
              </button>
              <span className="text-[#1A1A1A]">
                &#36;{pricing.packagingFee.toFixed(2)}
              </span>
            </div>

            {pricing.promoDiscount > 0 && (
              <div className="flex items-center justify-between text-[14px] leading-[20px]">
                <span className="text-[#3D3D3D]">{i18n('Promotion Savings')}</span>
                <span className="text-brand">
                  -&#36;{pricing.promoDiscount.toFixed(2)}
                </span>
              </div>
            )}

            {pricing.tier12Discount > 0 && (
              <div className="flex items-center justify-between text-[14px] leading-[20px]">
                <span className="text-[#3D3D3D]">
                  {i18n('12% Order Reward ($800+)')}
                </span>
                <span className="text-brand">
                  -&#36;{pricing.tier12Discount.toFixed(2)}
                </span>
              </div>
            )}

            <div className="h-[1px] bg-[#EFEFEF] w-full" />

            {/* Dark-gray linear discount icons from CHECKOUT_ASSETS */}
            <button
              type="button"
              onClick={() => setDiscountDrawerKind('coupon')}
              className="w-full flex items-center justify-between text-[14px] leading-[20px]"
            >
              <span className="inline-flex items-center gap-[8px] text-[#3D3D3D]">
                <img
                  src={CHECKOUT_ASSETS.couponIcon}
                  alt=""
                  className="w-[20px] h-[20px] object-contain shrink-0"
                />
                <span>{i18n('Coupon')}</span>
              </span>
              <span className="inline-flex items-center gap-[4px]">
                {couponAmount > 0 ? (
                  <span className="text-brand">-&#36;{couponAmount.toFixed(2)}</span>
                ) : (
                  <span className="text-[#858585]">{i18n('choose')}</span>
                )}
                <BrandIcon name="chevron-right" size={16} color="#858585" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setDiscountDrawerKind('voucher')}
              className="w-full flex items-center justify-between text-[14px] leading-[20px]"
            >
              <span className="inline-flex items-center gap-[8px] text-[#3D3D3D]">
                <img
                  src={CHECKOUT_ASSETS.voucherIcon}
                  alt=""
                  className="w-[20px] h-[20px] object-contain shrink-0"
                />
                <span>{i18n('Voucher')}</span>
              </span>
              <span className="inline-flex items-center gap-[4px]">
                {voucherAmount > 0 ? (
                  <span className="text-brand">
                    -&#36;{voucherAmount.toFixed(2)}
                  </span>
                ) : (
                  <span className="text-[#858585]">{i18n('choose')}</span>
                )}
                <BrandIcon name="chevron-right" size={16} color="#858585" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setDiscountDrawerKind('cash')}
              className="w-full flex items-center justify-between text-[14px] leading-[20px]"
            >
              <span className="inline-flex items-center gap-[8px] text-[#3D3D3D]">
                <span className="w-[20px] h-[20px] flex items-center justify-center shrink-0">
                  <img
                    src={CHECKOUT_ASSETS.yuuInnerLine}
                    alt="yuu"
                    className="w-[20px] h-[14px] object-contain"
                  />
                </span>
                <span>{i18n('Cash Voucher')}</span>
              </span>
              <span className="inline-flex items-center gap-[4px]">
                {cashVoucherAmount > 0 ? (
                  <span className="text-brand">
                    -&#36;{cashVoucherAmount.toFixed(2)}
                  </span>
                ) : (
                  <span className="text-[#858585]">{i18n('choose')}</span>
                )}
                <BrandIcon name="chevron-right" size={16} color="#858585" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setPaymentDrawerOpen(true)}
              className="w-full flex items-center justify-between text-[14px] leading-[20px]"
            >
              <span className="inline-flex items-center gap-[8px] text-[#3D3D3D]">
                <img
                  src={CHECKOUT_ASSETS.paymentDiscountIcon}
                  alt=""
                  className="w-[20px] h-[20px] object-contain shrink-0"
                />
                <span>{i18n('Payment discount')}</span>
              </span>
              <span className="inline-flex items-center gap-[4px]">
                {paymentDiscountAmount > 0 ? (
                  <span className="text-brand">
                    -&#36;{paymentDiscountAmount.toFixed(2)}
                  </span>
                ) : (
                  <span className="text-[#858585]">{i18n('choose')}</span>
                )}
                <BrandIcon name="chevron-right" size={16} color="#858585" />
              </span>
            </button>

            <div className="h-[1px] bg-[#EFEFEF] w-full" />
          </div>

          <div className="flex items-center justify-end text-[16px] leading-[24px] font-bold text-[#1A1A1A] font-price">
            <span>
              {i18n('Total:')} &#36;{payableTotal.toFixed(2)}
            </span>
          </div>
        </section>

        {/* 5. Will Be Rewarded Card */}
        <section className="bg-card rounded-card px-[12px] py-[16px] flex flex-col gap-[12px]">
          <p className="text-[14px] leading-[20px] font-normal text-[#3D3D3D]">
            {i18n('Will Be Rewarded')}
          </p>
          <div className="flex flex-col gap-[12px]">
            <div className="flex items-center justify-between gap-[12px]">
              <span className="inline-flex items-center gap-[8px] text-[14px] leading-[20px] text-[#3D3D3D]">
                <span className="w-[24px] h-[24px] flex items-center justify-center shrink-0">
                  <img
                    src={CHECKOUT_ASSETS.yuuCoin}
                    alt="yuu"
                    className="w-[20px] h-[20px] object-contain"
                  />
                </span>
                <span>{i18n('yuu Points')}</span>
              </span>
              <span className="text-[14px] leading-[20px] text-[#1A1A1A] tabular-nums">
                +{pricing.yuuPoints}
              </span>
            </div>

            <div className="flex items-center justify-between gap-[12px]">
              <span className="inline-flex items-center gap-[8px] text-[14px] leading-[20px] text-[#3D3D3D]">
                <span className="w-[24px] h-[24px] flex items-center justify-center shrink-0">
                  <img
                    src={CHECKOUT_ASSETS.stampsIcon}
                    alt=""
                    className="w-[20px] h-[20px] object-contain"
                  />
                </span>
                <span>{i18n('Tourister CLEVA Collection Stamps')}</span>
              </span>
              <span className="text-[14px] leading-[20px] text-[#1A1A1A] tabular-nums">
                +{pricing.stamps}
              </span>
            </div>
          </div>
        </section>

        {/* 6. Remarks Row Card */}
        <button
          type="button"
          onClick={() => setRemarksDrawerOpen(true)}
          className="bg-card rounded-card p-[12px] flex items-center gap-[4px] w-full text-left active:bg-[#FAFAFA]"
        >
          <span className="text-[14px] leading-[20px] font-normal text-[#3D3D3D] shrink-0">
            {i18n('Remarks')}
          </span>
          <span className="flex-1 text-[14px] leading-[20px] font-normal text-[#1A1A1A] text-right truncate">
            {remarksSummary}
          </span>
          <BrandIcon name="chevron-right" size={16} color="#1A1A1A" />
        </button>

        {/* 7. If Out of Stock Row Card */}
        <button
          type="button"
          onClick={() => setOutOfStockDrawerOpen(true)}
          className="bg-card rounded-card p-[12px] flex items-center gap-[4px] w-full text-left active:bg-[#FAFAFA]"
        >
          <span className="text-[14px] leading-[20px] font-normal text-[#3D3D3D] shrink-0">
            {i18n('If Out of Stock')}
          </span>
          <span className="flex-1 text-[14px] leading-[20px] font-normal text-[#1A1A1A] text-right truncate">
            {outOfStockLabel}
          </span>
          <BrandIcon name="chevron-right" size={16} color="#1A1A1A" />
        </button>

        {/* 8. Worry-Free Shopping Card (`#1A1A1A` heading + unified green outline checkmark circle) */}
        <section className="bg-card rounded-card p-[12px] flex flex-col gap-[12px]">
          <h2
            className="text-[16px] leading-[24px] font-bold font-heading"
            style={{ color: '#1A1A1A' }}
          >
            {i18n('Worry-Free Shopping')}
          </h2>
          {WORRY_FREE_GUARANTEES.map((item) => {
            const desc = isMp
              ? item.description.replace('Wellcome', 'Market Place')
              : item.description;
            return (
              <div key={item.title} className="flex items-center gap-[8px]">
                <img
                  src={CHECKOUT_ASSETS.checkGreenOutline}
                  alt=""
                  className="w-[22px] h-[22px] shrink-0 object-contain"
                />
                <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
                  <div className="flex items-center gap-[2px]">
                    <span className="text-[14px] leading-[20px] font-semibold text-[#1A1A1A]">
                      {i18n(item.title)}
                    </span>
                    <img
                      src={CHECKOUT_ASSETS.infoOutlineMd}
                      alt=""
                      className="w-[16px] h-[16px] shrink-0"
                    />
                  </div>
                  <p className="text-[12px] leading-[16px] font-normal text-[#3D3D3D]">
                    {i18n(desc)}
                  </p>
                </div>
              </div>
            );
          })}
        </section>
      </div>

      {/* Sticky Footer */}
      <footer className="app-fixed-bar bottom-0 z-30 bg-card shadow-[0_-2px_6px_rgba(0,0,0,0.08)] px-[12px] pt-[12px] pb-[max(14px,env(safe-area-inset-bottom))]">
        <button
          type="button"
          disabled={selectedItems.length === 0}
          onClick={handlePay}
          className="w-full h-[48px] rounded-btn bg-brand text-on-brand text-[16px] leading-[24px] font-bold active:opacity-90 disabled:opacity-40 transition-opacity"
        >
          {isTc
            ? `立即付款 $${payableTotal.toFixed(2)}`
            : `Pay $${payableTotal.toFixed(2)}`}
        </button>
      </footer>

      {/* Interactive Drawers */}
      {isDelivery ? (
        <DeliveryAddressDrawer
          open={addressDrawerOpen}
          onClose={() => setAddressDrawerOpen(false)}
          addresses={addresses}
          onAddressesChange={setAddresses}
          selectedAddressId={currentAddr.id}
          onConfirm={(addressId) =>
            setFulfillment('delivery', addressId, selectedStoreId)
          }
        />
      ) : (
        <PickupStoreDrawer
          open={addressDrawerOpen}
          onClose={() => setAddressDrawerOpen(false)}
          selectedStoreId={selectedStoreId}
          onConfirm={(storeId) =>
            setFulfillment('click_and_collect', selectedAddressId, storeId)
          }
        />
      )}

      <TimeSlotDrawer
        open={timeDrawerOpen}
        onClose={() => setTimeDrawerOpen(false)}
        fulfillmentMode={fulfillmentMode}
        selectedDateId={customDateId}
        selectedSlotId={customSlotId}
        onConfirm={(dateId, slotId, label) => {
          setCustomDateId(dateId);
          setCustomSlotId(slotId);
          setCustomSlotLabel(label);
          setSlotMode('custom');
        }}
      />

      <OrderItemsDrawer
        open={itemsDrawerOpen}
        onClose={() => setItemsDrawerOpen(false)}
        items={selectedItems}
      />

      <RemarksDrawer
        open={remarksDrawerOpen}
        onClose={() => setRemarksDrawerOpen(false)}
        allowPhone={allowPhone}
        allowKnock={allowKnock}
        note={remarksNote}
        onConfirm={({ allowPhone: p, allowKnock: k, note: n }) => {
          setAllowPhone(p);
          setAllowKnock(k);
          setRemarksNote(n);
        }}
      />

      <PaymentMethodDrawer
        open={paymentDrawerOpen}
        onClose={() => setPaymentDrawerOpen(false)}
        selectedId={paymentMethod.id}
        onSelect={(pm) => setPaymentMethod(pm)}
      />

      <OutOfStockDrawer
        open={outOfStockDrawerOpen}
        onClose={() => setOutOfStockDrawerOpen(false)}
        selectedId={outOfStockId}
        onSelect={(id) => setOutOfStockId(id)}
      />

      <DiscountPickerDrawer
        open={discountDrawerKind === 'coupon'}
        onClose={() => setDiscountDrawerKind(null)}
        title={i18n('Select Coupon')}
        choices={CHECKOUT_COUPONS}
        selectedId={selectedCoupon.id}
        onSelect={(c) => setSelectedCoupon(c)}
      />

      <DiscountPickerDrawer
        open={discountDrawerKind === 'voucher'}
        onClose={() => setDiscountDrawerKind(null)}
        title={i18n('Select Voucher')}
        choices={CHECKOUT_VOUCHERS}
        selectedId={selectedVoucher.id}
        onSelect={(c) => setSelectedVoucher(c)}
      />

      <DiscountPickerDrawer
        open={discountDrawerKind === 'cash'}
        onClose={() => setDiscountDrawerKind(null)}
        title={i18n('Select yuu Cash Voucher')}
        choices={CHECKOUT_CASH_VOUCHERS}
        selectedId={selectedCashVoucher.id}
        onSelect={(c) => setSelectedCashVoucher(c)}
      />
    </div>
  );
};
