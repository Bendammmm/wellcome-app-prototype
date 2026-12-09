import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  DELIVERY_ADDRESSES,
  PICKUP_STORES,
  PRODUCTS,
  getEffectiveItemMeta,
} from '../../data/catalog';
import {
  PROMO_RULES,
  getParticipatingProducts,
  getPromoRule,
} from '../../data/promotions';
import { computePricingSummary, useAppStore } from '../../store/useAppStore';
import { useEffectiveTheme } from '../../theme/themeConfig';
import { tc, useI18n } from '../../i18n/mpTc';
import type { CartItem, OrderRecord, PromoGroupId } from '../../types';
import { AppTabBar } from '../../components/shared/AppTabBar';
import { BottomSheetDrawer } from '../../components/shared/BottomSheetDrawer';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { DeliveryTickerButton } from '../../components/shared/DeliveryTickerButton';
import { FilterPill } from '../../components/shared/FilterPill';
import { Module } from '../../components/shared/Module';
import { PriceBlock } from '../../components/shared/PriceBlock';
import { ProductAddControl } from '../../components/shared/ProductAddControl';
import { ProductCard } from '../../components/shared/ProductCard';
import { PromoTag } from '../../components/shared/PromoTag';
import { QuantityStepper } from '../../components/shared/QuantityStepper';
import { ThresholdProgressBar } from '../../components/shared/ThresholdProgressBar';
import {
  CartLineRow,
  CartTierGiftRow,
  CartUnavailableSection,
  INITIAL_UNAVAILABLE_ITEMS,
  type UnavailableDemoItem,
} from './CartItemRows';
import { CartPriceBreakdownPopover } from './CartPriceBreakdownPopover';

type RecTabId = '2-for-20-off' | 'buy2-30' | 'like' | 'usuals';

const YOU_MAY_LIKE_IDS = [
  'belena-shiraz',
  'us-beef-blade',
  'emina-cheese',
  'jumbo-blueberry',
  'zespri-kiwi',
  'bin-180-wine',
  'fuji-apple',
  'nissin-bowl',
];

const YOUR_USUALS_IDS = [
  'fuji-apple',
  'zespri-kiwi',
  'meadows-full-cream-milk',
  'us-beef-blade',
  'ferrarini-ham',
  'emina-cheese',
  'nissin-bowl',
  'atlantic-salmon',
];

export const CartPage: React.FC = () => {
  const goBack = useAppStore((s) => s.goBack);
  const navigate = useAppStore((s) => s.navigate);
  const openSmartTipsForPromo = useAppStore((s) => s.openSmartTipsForPromo);
  const t = useEffectiveTheme();
  const { isTc, t: i18n } = useI18n();

  const fulfillmentMode = useAppStore((s) => s.fulfillmentMode);
  const selectedAddressId = useAppStore((s) => s.selectedAddressId);
  const selectedStoreId = useAppStore((s) => s.selectedStoreId);
  const openFulfillmentSheet = useAppStore((s) => s.openFulfillmentSheet);

  const cartItems = useAppStore((s) => s.cartItems);
  const setCartItemQty = useAppStore((s) => s.setCartItemQty);
  const toggleItemSelected = useAppStore((s) => s.toggleItemSelected);
  const toggleSelectAll = useAppStore((s) => s.toggleSelectAll);
  const removeSelectedItems = useAppStore((s) => s.removeSelectedItems);
  const deselectExtraLeadTimeItems = useAppStore((s) => s.deselectExtraLeadTimeItems);
  const resetDemoCart = useAppStore((s) => s.resetDemoCart);

  const coupons = useAppStore((s) => s.coupons);
  const claimCoupon = useAppStore((s) => s.claimCoupon);
  const appliedPromoCode = useAppStore((s) => s.appliedPromoCode);
  const promoCodeDiscount = useAppStore((s) => s.promoCodeDiscount);
  const applyPromoCode = useAppStore((s) => s.applyPromoCode);
  const removePromoCode = useAppStore((s) => s.removePromoCode);
  const showToast = useAppStore((s) => s.showToast);

  const redeemVisible = useAppStore((s) => s.redeemVisible);
  const setRedeemVisible = useAppStore((s) => s.setRedeemVisible);
  const submitMockOrder = useAppStore((s) => s.submitMockOrder);

  const [isEditMode, setIsEditMode] = useState(false);
  const [promoInput, setPromoInput] = useState('');
  const [userRecTab, setUserRecTab] = useState<RecTabId | null>(null);
  const [unavailableItems, setUnavailableItems] = useState<UnavailableDemoItem[]>(
    INITIAL_UNAVAILABLE_ITEMS
  );

  const [leadTimeDrawerOpen, setLeadTimeDrawerOpen] = useState(false);
  const [breakdownOpen, setBreakdownOpen] = useState(false);
  const [couponDrawerOpen, setCouponDrawerOpen] = useState(false);
  const [checkoutDrawerOpen, setCheckoutDrawerOpen] = useState(false);
  const [minOrderWarnOpen, setMinOrderWarnOpen] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [activeBasket, setActiveBasket] = useState<'main' | 'preorder' | null>('main');
  const [checkoutBarHeight, setCheckoutBarHeight] = useState<number>(114);

  const mainBasketRef = useRef<HTMLElement | null>(null);
  const preorderBasketRef = useRef<HTMLElement | null>(null);
  const checkoutBarRef = useRef<HTMLDivElement | null>(null);

  const isEmptyCart = cartItems.length === 0;
  const mainItems = useMemo(
    () => cartItems.filter((i) => i.section === 'main'),
    [cartItems]
  );
  const preorderItems = useMemo(
    () => cartItems.filter((i) => i.section === 'preorder'),
    [cartItems]
  );

  const mainPricing = useMemo(
    () => computePricingSummary(mainItems, fulfillmentMode, promoCodeDiscount),
    [mainItems, fulfillmentMode, promoCodeDiscount]
  );
  const preorderPricing = useMemo(
    () => computePricingSummary(preorderItems, fulfillmentMode, 0),
    [preorderItems, fulfillmentMode]
  );
  const pricing = activeBasket === 'preorder' ? preorderPricing : mainPricing;
  const isDelivery = fulfillmentMode === 'delivery';

  // Reset transient edit/popover states if cart becomes empty
  useEffect(() => {
    if (isEmptyCart) {
      setIsEditMode(false);
      setBreakdownOpen(false);
      setLeadTimeDrawerOpen(false);
    }
  }, [isEmptyCart]);

  // Measure sticky Cart button height so the phone-scoped scrim stops flush at its top edge
  useEffect(() => {
    const el = checkoutBarRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const updateHeight = () => {
      const h = el.getBoundingClientRect().height;
      if (h > 0) setCheckoutBarHeight(Math.round(h));
    };
    updateHeight();
    const ro = new ResizeObserver(updateHeight);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isEmptyCart, isEditMode, pricing.subtotalAfterPromo]);

  // Track active basket (Main vs Pre-order) while scrolling
  useEffect(() => {
    const updateActiveBasket = () => {
      if (cartItems.length === 0) {
        setActiveBasket(null);
        return;
      }
      const headerBottom = 56;
      const vh = window.innerHeight;
      const mainRect = mainBasketRef.current?.getBoundingClientRect();
      const preRect = preorderBasketRef.current?.getBoundingClientRect();

      const mainVisible =
        !!mainRect && mainRect.bottom > headerBottom + 40 && mainRect.top < vh - 120;
      const preVisible =
        !!preRect && preRect.bottom > headerBottom + 40 && preRect.top < vh - 120;

      if (preVisible && (!mainVisible || (preRect && preRect.top <= vh * 0.45))) {
        setActiveBasket('preorder');
      } else if (mainVisible) {
        setActiveBasket('main');
      } else {
        setActiveBasket(mainItems.length > 0 ? 'main' : preorderItems.length > 0 ? 'preorder' : null);
      }
    };
    updateActiveBasket();
    window.addEventListener('scroll', updateActiveBasket, { passive: true });
    window.addEventListener('resize', updateActiveBasket);
    return () => {
      window.removeEventListener('scroll', updateActiveBasket);
      window.removeEventListener('resize', updateActiveBasket);
    };
  }, [cartItems.length, mainItems.length, preorderItems.length]);

  const currentAddr =
    DELIVERY_ADDRESSES.find((a) => a.id === selectedAddressId) ?? DELIVERY_ADDRESSES[0];
  const currentStore =
    PICKUP_STORES.find((s) => s.id === selectedStoreId) ?? PICKUP_STORES[0];

  const navLocation = isDelivery
    ? `to ${currentAddr.shortNavLabel}`
    : `· ${currentStore.shortNavLabel}`;

  const activeBasketItems = activeBasket === 'preorder' ? preorderItems : mainItems;
  const allSelected =
    activeBasketItems.length > 0 && activeBasketItems.every((i) => i.selected);

  const handleToggleBasketAll = () => {
    if (activeBasket === 'preorder') {
      const allPreSelected = preorderItems.every((i) => i.selected);
      preorderItems.forEach((i) => {
        if (i.selected === allPreSelected) toggleItemSelected(i.key);
      });
    } else if (activeBasket === 'main') {
      const allMainSelected = mainItems.every((i) => i.selected);
      mainItems.forEach((i) => {
        if (i.selected === allMainSelected) toggleItemSelected(i.key);
      });
    } else {
      toggleSelectAll();
    }
  };

  const extraLeadTimeItems = useMemo(
    () =>
      cartItems.filter((i) => {
        const meta = getEffectiveItemMeta(i.productId, i.variantId);
        return i.selected && meta.isExtraLeadTime;
      }),
    [cartItems]
  );

  useEffect(() => {
    if (leadTimeDrawerOpen && extraLeadTimeItems.length === 0) {
      setLeadTimeDrawerOpen(false);
    }
  }, [leadTimeDrawerOpen, extraLeadTimeItems.length]);

  // Eligible unclaimed coupon for in-place `[Get Coupon]` on ThresholdProgressBar
  const bestEligibleUnclaimedCoupon = useMemo(() => {
    if (pricing.subtotalAfterPromo <= 0) return undefined;
    const eligible = coupons.filter(
      (c) => !c.claimed && pricing.subtotalAfterPromo >= c.minSpend
    );
    if (eligible.length === 0) return undefined;
    return [...eligible].sort((a, b) => b.amount - a.amount)[0];
  }, [coupons, pricing.subtotalAfterPromo]);

  const availableCouponsCount = useMemo(
    () =>
      coupons.filter(
        (c) => pricing.subtotalAfterPromo >= c.minSpend || c.claimed
      ).length,
    [coupons, pricing.subtotalAfterPromo]
  );

  const handleInPlaceGetCoupon = (couponId?: string) => {
    const target =
      (couponId ? coupons.find((c) => c.id === couponId) : undefined) ??
      bestEligibleUnclaimedCoupon ??
      coupons.find((c) => !c.claimed);

    if (target) {
      claimCoupon(target.id);
      const code = target.amount >= 30 ? 'WELLCOME30' : `COUPON${target.amount}`;
      applyPromoCode(code);
      showToast(
        isTc
          ? `已領取並即時扣減 $30 優惠券！`
          : `Coupon claimed & -$${target.amount >= 30 ? '30.00' : '24.00'} applied to cart!`
      );
    } else {
      applyPromoCode('WELLCOME30');
    }
  };

  // Recommended products tab: Empty cart highlights "2 for 20% off" deals first; Non-empty highlights "You May Like"
  const effectiveRecTab: RecTabId =
    userRecTab ?? (isEmptyCart ? '2-for-20-off' : 'like');

  const recProducts = useMemo(() => {
    if (effectiveRecTab === '2-for-20-off') {
      return getParticipatingProducts('2-for-20-off').slice(0, 8);
    }
    if (effectiveRecTab === 'buy2-30') {
      return getParticipatingProducts('buy2-30').slice(0, 8);
    }
    if (effectiveRecTab === 'usuals') {
      return YOUR_USUALS_IDS.map((id) => PRODUCTS.find((p) => p.id === id)).filter(
        (p): p is NonNullable<typeof p> => Boolean(p)
      );
    }
    return YOU_MAY_LIKE_IDS.map((id) => PRODUCTS.find((p) => p.id === id)).filter(
      (p): p is NonNullable<typeof p> => Boolean(p)
    );
  }, [effectiveRecTab]);

  const handleClearUnavailable = () => {
    const snapshot = unavailableItems;
    setUnavailableItems([]);
    showToast(
      isTc ? '已清空失效商品' : 'Cleared unavailable items',
      isTc ? '復原' : 'Undo',
      () => setUnavailableItems(snapshot)
    );
  };

  const handleCheckoutPress = () => {
    if (pricing.totalUnits === 0) return;
    setBreakdownOpen(false);
    if (!pricing.meetsMinimum) {
      setMinOrderWarnOpen(true);
    } else {
      navigate('checkout');
    }
  };

  const handleConfirmPay = () => {
    const order = submitMockOrder();
    setConfirmedOrder(order);
  };

  // Concise Component Library fee subtitle ("Delivery $50 + Packaging $2" / "Free Delivery saved $50, Packaging $2")
  const renderFooterFeeSubtitle = () => {
    if (pricing.subtotalAfterPromo <= 0) return null;
    const modeWordEn = isDelivery ? 'Delivery' : 'Pick-up';
    const modeWordTc = isDelivery ? '運費' : '自取費';

    const feeNote = pricing.hasFreeDelivery
      ? isTc
        ? `免${modeWordTc}已省 $${pricing.config.baseFee}，包裝費 $${pricing.packagingFee}`
        : `Free ${modeWordEn} saved $${pricing.config.baseFee}, Packaging $${pricing.packagingFee}`
      : isTc
        ? `${modeWordTc} $${pricing.deliveryFee} + 包裝費 $${pricing.packagingFee}`
        : `${modeWordEn} $${pricing.deliveryFee} + Packaging $${pricing.packagingFee}`;

    return (
      <p className="text-[11px] leading-[15px] text-[#666666] mt-[2px] tabular-nums">
        {feeNote}
      </p>
    );
  };

  /**
   * Renders active basket items grouped by `evaluateCartPromotions` (`_Cart Promo Bar` + line items).
   */
  const renderEvaluatedBasketCards = (
    items: CartItem[],
    sectionPricing: ReturnType<typeof computePricingSummary>
  ) => {
    const evaluation = sectionPricing.promoEvaluation;
    const groups = evaluation?.groups ?? [];
    const lineSavingsByKey = evaluation?.lineSavingsByKey ?? {};

    return (
      <div className={t.isMp ? 'space-y-[12px]' : 'space-y-[8px]'}>
        {groups.map((grp) => {
          const rule = getPromoRule(grp.promoGroupId);
          const promoGroupId = grp.promoGroupId;
          const isBundleRule = promoGroupId === 'bundle-wagyu-wine';

          return (
            <div
              key={grp.key}
              className={`bg-card ${
                t.isMp
                  ? 'px-[16px] py-[12px] rounded-none'
                  : 'px-[12px] py-[10px] rounded-[12px]'
              }`}
            >
              {/* _Cart Promo Bar (live unmet vs met feedback) */}
              {promoGroupId && rule && (
                <div className="flex items-center justify-between gap-[8px] pb-[8px] mb-[4px] border-b border-[var(--color-border-subtle)]">
                  <div className="flex items-center gap-[8px] min-w-0 flex-1">
                    <PromoTag
                      label={
                        isTc
                          ? grp.tagLabelTc ?? rule.tagLabelTc
                          : grp.tagLabel ?? rule.tagLabel
                      }
                      applied={grp.met}
                    />
                    <span
                      className={`text-[12px] leading-[16px] truncate ${
                        grp.met ? 'font-medium text-[#1A1A1A]' : 'text-[#3D3D3D]'
                      }`}
                    >
                      {isTc ? grp.statusTextTc : grp.statusTextEn}
                    </span>
                  </div>

                  {!grp.met && !isBundleRule ? (
                    <button
                      type="button"
                      onClick={() => openSmartTipsForPromo(promoGroupId)}
                      className="inline-flex items-center gap-[2px] text-[12px] leading-[16px] font-semibold whitespace-nowrap shrink-0 active:opacity-75"
                      style={{ color: 'var(--color-brand-primary)' }}
                    >
                      <span>{isTc ? '去湊單' : 'Add'}</span>
                      <BrandIcon
                        name="chevron-right"
                        size={14}
                        color="var(--color-brand-primary)"
                      />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        isBundleRule
                          ? navigate('pdp', grp.items[0]?.productId)
                          : openSmartTipsForPromo(promoGroupId)
                      }
                      className="inline-flex items-center gap-[2px] text-[12px] leading-[16px] font-medium text-[#666666] whitespace-nowrap shrink-0 active:opacity-75"
                    >
                      <span>{isTc ? '再逛逛' : 'Add more'}</span>
                      <BrandIcon name="chevron-right" size={14} color="#666666" />
                    </button>
                  )}
                </div>
              )}

              <div
                className={
                  t.isMp ? 'divide-y divide-[#F0EFEA]' : 'divide-y divide-[#F2F2F2]'
                }
              >
                {grp.items.map((it) => (
                  <div key={it.key} className="first:pt-0 last:pb-0">
                    <CartLineRow
                      item={it}
                      lineSaving={lineSavingsByKey[it.key] ?? 0}
                      isTc={isTc}
                      onOpenLeadTime={() => setLeadTimeDrawerOpen(true)}
                    />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const activePromoRuleHint =
    effectiveRecTab === '2-for-20-off' || effectiveRecTab === 'buy2-30'
      ? PROMO_RULES[effectiveRecTab as PromoGroupId]
      : null;

  return (
    <div
      className={`min-h-dvh ${isEmptyCart ? 'pb-[96px]' : 'pb-[212px]'}`}
      style={{ backgroundColor: t.isMp ? t.canvasBg : '#F7F7F7' }}
    >
      {/* Sticky Top NavigationBar */}
      <header className="sticky top-0 z-30 bg-card border-b border-subtle pt-[env(safe-area-inset-top)]">
        <div
          className={`h-[48px] ${
            t.isMp ? 'px-[16px]' : 'px-[12px]'
          } flex items-center justify-between gap-[8px]`}
        >
          <button
            type="button"
            onClick={goBack}
            aria-label={i18n('Back')}
            className="w-[36px] h-[36px] -ml-[6px] flex items-center justify-center shrink-0"
          >
            <BrandIcon name="chevron-left" size={28} color="#1A1A1A" />
          </button>

          <div className="flex-1 min-w-0 flex items-center justify-start">
            <DeliveryTickerButton
              onClick={openFulfillmentSheet}
              isDelivery={isDelivery}
              iconName={isDelivery ? 'truck' : 'cnc-bag'}
              iconColor={t.isMpOpt1 ? '#28443C' : '#1A1A1A'}
              modeLabel={
                isDelivery ? tc('Delivery', isTc) : tc('Click & Collect', isTc)
              }
              locationLabel={tc(navLocation, isTc)}
              earliestPrefix={isTc ? '最快' : 'Earliest'}
              earliestVerb={
                isTc
                  ? isDelivery
                    ? '送貨時間'
                    : '取貨時間'
                  : isDelivery
                    ? 'delivery time'
                    : 'pick-up time'
              }
              earliestTime={tc(mainPricing.earliestDateLabel, isTc)}
            />
          </div>

          {!isEmptyCart ? (
            <button
              type="button"
              onClick={() => {
                setBreakdownOpen(false);
                setIsEditMode((e) => !e);
              }}
              aria-label={isEditMode ? i18n('Done') : i18n('Edit')}
              className="w-[36px] h-[36px] -mr-[4px] flex items-center justify-center shrink-0"
            >
              {isEditMode ? (
                <BrandIcon name="check" size={20} color="#1A1A1A" />
              ) : (
                <BrandIcon name="edit" size={22} color="#1A1A1A" />
              )}
            </button>
          ) : (
            <div className="w-[32px] h-[36px] shrink-0" aria-hidden="true" />
          )}
        </div>
      </header>

      <div
        className={`mp-edge-stack ${
          t.isMp ? 'px-0 pt-0' : 'px-[8px] pt-[8px]'
        } flex flex-col gap-[8px]`}
      >
        {/* Hang Seng Promo Notice Strip (MP Proposal: #28443C circle + #DDB97D gold icon + 16px horizontal padding) */}
        <div
          className={`flex items-center gap-[8px] ${
            t.isMp
              ? 'px-[16px] py-[12px] rounded-none border-b border-[#EFECE6]'
              : 'p-[12px] rounded-lg-token border-2 border-white'
          }`}
          style={{
            background:
              'linear-gradient(180deg, var(--color-brand-tint) 0%, #FFFFFF 100%)',
          }}
        >
          <span className="w-[24px] h-[24px] rounded-full bg-brand flex items-center justify-center shrink-0">
            <BrandIcon
              name="promo-outline"
              size={14}
              color={t.isMpOpt1 ? '#DDB97D' : '#FFFFFF'}
            />
          </span>
          <p className="text-[12px] leading-[16px] text-[#3D3D3D] font-normal truncate">
            {tc('Hang Seng enJoy Card Day, Spend over $600 get 8% off', isTc)}
          </p>
        </div>

        {/* ================================================================
            EMPTY CART EXPERIENCE (`cartItems.length === 0`)
            ================================================================ */}
        {isEmptyCart ? (
          <section
            className={`bg-card flex flex-col items-center text-center ${
              t.isMp
                ? 'px-[16px] py-[28px] rounded-none'
                : 'px-[20px] py-[28px] rounded-[12px]'
            }`}
          >
            <div className="relative w-[64px] h-[64px] rounded-full bg-brand-50 border border-brand-tint flex items-center justify-center mb-[12px]">
              <BrandIcon
                name="tab-cart"
                size={30}
                color="var(--color-brand-primary)"
              />
              <span
                className="absolute -right-[2px] -bottom-[2px] w-[22px] h-[22px] rounded-full bg-brand flex items-center justify-center border-2 border-white"
                aria-hidden="true"
              >
                <BrandIcon
                  name="plus"
                  size={12}
                  color={t.isMpOpt1 ? '#DDB97D' : '#FFFFFF'}
                />
              </span>
            </div>

            <h2 className="text-[16px] leading-[24px] font-bold font-heading text-heading">
              {isTc ? '購物車暫無商品' : 'Your cart is empty'}
            </h2>
            <p className="text-[12px] leading-[18px] text-[#666666] mt-[4px] max-w-[264px]">
              {isTc
                ? '快去選購商品，或從下方任選 2 件享 8 折優惠'
                : 'Add items or mix & match 2 for 20% off deals below'}
            </p>

            <div className="mt-[16px] flex items-center justify-center gap-[10px] flex-wrap">
              <button
                type="button"
                onClick={() => navigate('home')}
                className="h-[40px] px-[20px] rounded-btn bg-brand text-on-brand text-[14px] leading-[20px] font-bold active:opacity-90 transition-opacity"
              >
                {isTc ? '去逛逛' : 'Browse Products'}
              </button>
              <button
                type="button"
                onClick={resetDemoCart}
                className="h-[40px] px-[16px] rounded-btn border border-default bg-card text-[#3D3D3D] text-[13px] leading-[20px] font-medium active:bg-subtle transition-colors"
              >
                {isTc ? '載入示範商品' : 'Load Demo Cart'}
              </button>
            </div>
          </section>
        ) : (
          /* ================================================================
             ACTIVE CART EXPERIENCE (`cartItems.length > 0`)
             ================================================================ */
          <>
            {/* Main Fulfillment Cart Section */}
            {mainItems.length > 0 && (
              <section ref={mainBasketRef}>
                <div
                  className={`sticky top-[48px] z-20 bg-canvas ${
                    t.isMp
                      ? 'px-[16px] pt-[10px] pb-[8px]'
                      : 'px-[4px] pt-[8px] pb-[8px]'
                  } space-y-[8px]`}
                >
                  <div className="flex items-center justify-between gap-[4px]">
                    <button
                      type="button"
                      onClick={openFulfillmentSheet}
                      className="inline-flex items-center gap-[2px] text-[16px] leading-[24px] font-bold text-heading font-heading"
                    >
                      <span>
                        {isDelivery
                          ? tc('Home Delivery', isTc)
                          : tc('Click & Collect', isTc)}
                      </span>
                      <BrandIcon
                        name="chevron-right"
                        size={16}
                        color="var(--color-brand-primary)"
                      />
                    </button>
                    <div className="inline-flex items-center gap-[4px] shrink-0">
                      <span className="px-[6px] py-[2px] rounded-sm-token bg-card text-[10px] leading-[14px] text-[#3D3D3D] font-normal">
                        {tc('Earliest', isTc)}
                      </span>
                      <span className="text-[12px] leading-[16px] font-normal text-[#3D3D3D]">
                        {tc(mainPricing.earliestDateLabel, isTc)}
                      </span>
                    </div>
                  </div>

                  {/* Extra Lead Time Yellow Notice Banner */}
                  {mainPricing.hasExtraLeadTimeSelected && (
                    <button
                      type="button"
                      onClick={() => setLeadTimeDrawerOpen(true)}
                      className="w-full h-[32px] bg-[#FFF5CC] px-[12px] py-[4px] rounded-card flex items-center justify-between gap-[4px] text-left active:opacity-90"
                    >
                      <span className="inline-flex items-center gap-[4px] text-[12px] leading-[16px] text-[#3D3D3D] min-w-0">
                        <BrandIcon name="time-outline" size={16} color="#3D3D3D" />
                        <span className="truncate">
                          {isTc ? (
                            <>
                              不含原箱貨品最快{' '}
                              <strong className="font-bold">6月12日</strong> 送達
                            </>
                          ) : (
                            <>
                              Get it by <strong className="font-bold">12 Jun</strong>{' '}
                              without case items
                            </>
                          )}
                        </span>
                      </span>
                      <BrandIcon name="chevron-right" size={16} color="#3D3D3D" />
                    </button>
                  )}
                </div>

                {renderEvaluatedBasketCards(mainItems, mainPricing)}

                {/* Unlocked 40x40 Free Gift / Tier Reward Row */}
                {mainPricing.meetsMinimum && (
                  <div className={t.isMp ? 'mt-[12px]' : 'mt-[8px]'}>
                    <CartTierGiftRow
                      hasFreeDelivery={mainPricing.hasFreeDelivery}
                      hasMaxReward={mainPricing.hasMaxReward}
                      isMp={t.isMp}
                      isTc={isTc}
                    />
                  </div>
                )}
              </section>
            )}

            {/* Configurable Redeem Module */}
            {redeemVisible && (
              <section
                className={`bg-card ${
                  t.isMp ? 'px-[16px] py-[12px] rounded-none' : 'p-[12px] rounded-[12px]'
                }`}
              >
                <div className="flex items-center justify-between mb-[8px]">
                  <h3 className="text-[14px] leading-[20px] font-bold text-[#1A1A1A]">
                    {tc('Redeem with $49.9 Spend', isTc)}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setRedeemVisible(false)}
                    aria-label="Hide redeem module"
                    className="text-[#858585] p-[2px]"
                  >
                    <BrandIcon name="close" size={16} color="#858585" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-[8px]">
                  {[
                    PRODUCTS.find((p) => p.id === 'flash-apple')!,
                    PRODUCTS.find((p) => p.id === 'redeem-oil')!,
                  ].map((p) => (
                    <div
                      key={p.id}
                      className="rounded-card p-[8px] flex items-center gap-[8px] bg-subtle"
                    >
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-[40px] h-[40px] object-contain shrink-0"
                      />
                      <div className="flex-1 min-w-0 flex flex-col items-start">
                        {p.originalPrice && (
                          <span className="text-[11px] leading-[14px] text-[#858585] line-through tabular-nums">
                            &#36;{p.originalPrice.toFixed(2)}
                          </span>
                        )}
                        <PriceBlock price={p.price} size="xs" />
                      </div>
                      <ProductAddControl productId={p.id} size="sm" />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Unavailable items (24x24 disabled checkbox + 76x76 image + Similar pill + Clear action) */}
            <CartUnavailableSection
              items={unavailableItems}
              onClear={handleClearUnavailable}
              isMp={t.isMp}
              isTc={isTc}
            />

            {/* Promo code card */}
            <section
              className={`bg-card ${
                t.isMp ? 'px-[16px] py-[12px] rounded-none' : 'p-[12px] rounded-[12px]'
              }`}
            >
              <div className="flex items-center justify-between mb-[8px]">
                <h3 className="text-[16px] leading-[24px] font-bold text-heading font-heading">
                  {tc('Promo code', isTc)}
                </h3>
                <button
                  type="button"
                  onClick={() => setCouponDrawerOpen(true)}
                  className="inline-flex items-center gap-[2px] text-[12px] leading-[16px] font-medium"
                  style={{ color: 'var(--color-brand-primary)' }}
                >
                  <span>
                    {isTc
                      ? `我的優惠券 (${coupons.filter((c) => c.claimed).length})`
                      : `My Coupons (${coupons.filter((c) => c.claimed).length})`}
                  </span>
                  <BrandIcon
                    name="chevron-right"
                    size={14}
                    color="var(--color-brand-primary)"
                  />
                </button>
              </div>

              {appliedPromoCode ? (
                <div className="space-y-[8px]">
                  <div className="h-[40px] rounded-input bg-card border border-default px-[12px] flex items-center justify-between gap-[8px]">
                    <span className="flex-1 min-w-0 text-[14px] leading-[20px] text-[#1A1A1A] truncate">
                      {appliedPromoCode}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        removePromoCode();
                        setPromoInput('');
                      }}
                      className="text-[12px] leading-[16px] font-medium text-brand shrink-0 active:opacity-75 transition-opacity"
                    >
                      {i18n('Remove')}
                    </button>
                  </div>
                  <div className="flex items-center gap-[6px]">
                    <span className="w-[16px] h-[16px] rounded-full bg-[#2C8232] inline-flex items-center justify-center shrink-0">
                      <BrandIcon name="check" size={10} color="#FFFFFF" />
                    </span>
                    <span className="text-[12px] leading-[16px] text-[#2C8232]">
                      {isTc
                        ? `已享優惠，已省 $${promoCodeDiscount.toFixed(0)}`
                        : `You’ve enjoyed discount and saved $${promoCodeDiscount.toFixed(0)}`}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="h-[40px] rounded-input bg-card border border-default px-[12px] flex items-center justify-between gap-[8px] focus-within:border-brand transition-colors">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder={tc('Enter payment promo code', isTc)}
                    className="flex-1 min-w-0 text-[14px] leading-[20px] text-[#1A1A1A] placeholder:text-[#858585] bg-transparent outline-none"
                  />
                  {promoInput.length > 0 && (
                    <button
                      type="button"
                      aria-label="Clear promo code"
                      onClick={() => setPromoInput('')}
                      className="w-[18px] h-[18px] rounded-full bg-[#E5E5E5] flex items-center justify-center shrink-0 active:opacity-80"
                    >
                      <BrandIcon name="close" size={11} color="#3D3D3D" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (applyPromoCode(promoInput || 'WELLCOME30')) {
                        setPromoInput('');
                      }
                    }}
                    className={`text-[12px] leading-[16px] font-medium shrink-0 transition-colors ${
                      promoInput.trim() ? 'text-brand' : 'text-[#666666]'
                    }`}
                  >
                    {tc('Apply', isTc)}
                  </button>
                </div>
              )}
            </section>

            {/* Pre-order basket section */}
            {preorderItems.length > 0 && (
              <section ref={preorderBasketRef}>
                <div
                  className={`sticky top-[48px] z-20 bg-canvas ${
                    t.isMp
                      ? 'px-[16px] pt-[10px] pb-[8px]'
                      : 'px-[4px] pt-[8px] pb-[8px]'
                  } flex items-center justify-between`}
                >
                  <span className="inline-flex items-center gap-[2px] text-[16px] leading-[24px] font-bold text-heading font-heading">
                    <span>{tc('Pre-order', isTc)}</span>
                    <BrandIcon
                      name="chevron-right"
                      size={16}
                      color="var(--color-brand-primary)"
                    />
                  </span>
                  <div className="inline-flex items-center gap-[4px] shrink-0">
                    <span className="px-[6px] py-[2px] rounded-sm-token bg-card text-[10px] leading-[14px] text-[#3D3D3D] font-normal">
                      {tc('Earliest', isTc)}
                    </span>
                    <span className="text-[12px] leading-[16px] font-normal text-[#3D3D3D]">
                      {tc('15 Jun 18:00', isTc)}
                    </span>
                  </div>
                </div>
                {renderEvaluatedBasketCards(preorderItems, preorderPricing)}
              </section>
            )}
          </>
        )}

        {/* ================================================================
            RECOMMENDED PRODUCTS & MULTI-BUY DEALS (<Module /> + <FilterPill />)
            ================================================================ */}
        <Module
          noInset
          title={isTc ? '推薦商品' : 'Recommended products'}
          onSeeAll={() =>
            openSmartTipsForPromo(
              effectiveRecTab === '2-for-20-off' || effectiveRecTab === 'buy2-30'
                ? effectiveRecTab
                : null
            )
          }
        >
          {/* FilterPill tabs */}
          <div className="flex items-center gap-[8px] overflow-x-auto no-scrollbar">
            {isEmptyCart ? (
              <>
                <FilterPill
                  selected={effectiveRecTab === '2-for-20-off'}
                  onClick={() => setUserRecTab('2-for-20-off')}
                >
                  {isTc ? '買 2 件 8 折' : '2 for 20% off Deals'}
                </FilterPill>
                <FilterPill
                  selected={effectiveRecTab === 'buy2-30'}
                  onClick={() => setUserRecTab('buy2-30')}
                >
                  {isTc ? '任選 2 件 $30' : 'Buy 2 for $30'}
                </FilterPill>
                <FilterPill
                  selected={effectiveRecTab === 'like'}
                  onClick={() => setUserRecTab('like')}
                >
                  {tc('You May Like', isTc)}
                </FilterPill>
                <FilterPill
                  selected={effectiveRecTab === 'usuals'}
                  onClick={() => setUserRecTab('usuals')}
                >
                  {tc('Your Usuals', isTc)}
                </FilterPill>
              </>
            ) : (
              <>
                <FilterPill
                  selected={effectiveRecTab === 'like'}
                  onClick={() => setUserRecTab('like')}
                >
                  {tc('You May Like', isTc)}
                </FilterPill>
                <FilterPill
                  selected={effectiveRecTab === 'usuals'}
                  onClick={() => setUserRecTab('usuals')}
                >
                  {tc('Your Usuals', isTc)}
                </FilterPill>
                <FilterPill
                  selected={effectiveRecTab === '2-for-20-off'}
                  onClick={() => setUserRecTab('2-for-20-off')}
                >
                  {isTc ? '買 2 件 8 折' : '2 for 20% off'}
                </FilterPill>
                <FilterPill
                  selected={effectiveRecTab === 'buy2-30'}
                  onClick={() => setUserRecTab('buy2-30')}
                >
                  {isTc ? '任選 2 件 $30' : 'Buy 2 for $30'}
                </FilterPill>
              </>
            )}
          </div>

          {/* Contextual Multi-Buy Mechanic Hint Strip */}
          {activePromoRuleHint && (
            <div className="rounded-card bg-[var(--color-surface-subtle)] px-[10px] py-[8px] flex items-center justify-between gap-[8px]">
              <div className="flex items-center gap-[6px] min-w-0">
                <PromoTag
                  label={
                    isTc
                      ? activePromoRuleHint.tagLabelTc
                      : activePromoRuleHint.tagLabel
                  }
                />
                <span className="text-[12px] leading-[16px] text-[#3D3D3D] truncate">
                  {isTc
                    ? activePromoRuleHint.shortRuleTc
                    : activePromoRuleHint.shortRuleEn}
                </span>
              </div>
              <button
                type="button"
                onClick={() => openSmartTipsForPromo(activePromoRuleHint.id)}
                className="inline-flex items-center gap-[2px] text-[11px] leading-[15px] font-semibold shrink-0"
                style={{ color: 'var(--color-brand-primary)' }}
              >
                <span>{isTc ? '專區' : 'Pool'}</span>
                <BrandIcon
                  name="chevron-right"
                  size={13}
                  color="var(--color-brand-primary)"
                />
              </button>
            </div>
          )}

          {/* 2-Column Product Grid */}
          <div className="grid grid-cols-2 gap-[8px]">
            {recProducts.map((item) => (
              <ProductCard
                key={`cart-rec-${effectiveRecTab}-${item.id}`}
                product={item}
                variant="grid"
                className={
                  t.isMp
                    ? 'border border-[#EFECE6]'
                    : 'border border-[#F2F2F2]'
                }
              />
            ))}
          </div>
        </Module>
      </div>

      {/* ================================================================
          BOTTOM BAR:
          - Empty Cart: keeps main <AppTabBar /> (hides Cart button checkout bar)
          - Active Cart: renders phone-scoped backdrop (when breakdownOpen) +
            Sticky Checkout Footer with anchored Price Breakdown Popover above it
          ================================================================ */}
      {isEmptyCart ? (
        <div className="app-fixed-bar bottom-0 z-30">
          <AppTabBar />
        </div>
      ) : (
        <>
          {/* Phone-scoped backdrop ONLY above the sticky Cart button bar */}
          {breakdownOpen && !isEditMode && (
            <div
              onClick={() => setBreakdownOpen(false)}
              style={{ bottom: checkoutBarHeight }}
              className="app-fixed-bar top-0 z-30 bg-black/45 animate-scrim-in"
            />
          )}

          <footer className="app-fixed-bar bottom-0 z-40 bg-card shadow-[0_-2px_10px_rgba(0,0,0,0.08)]">
            {/* ThresholdProgressBar with in-place [Get Coupon] support (hidden while Price Breakdown popover is expanded above Cart button) */}
            {!breakdownOpen && (
              <ThresholdProgressBar
                variant="compact"
                actionMode={
                  bestEligibleUnclaimedCoupon ? 'get-coupon' : 'add-more'
                }
                couponId={bestEligibleUnclaimedCoupon?.id}
                onGetCoupon={handleInPlaceGetCoupon}
                onClick={() => openSmartTipsForPromo(null)}
              />
            )}

            {/* Cart button container (`checkoutBarRef`) — Anchored Price Breakdown Popover mounts directly at `bottom-full` */}
            <div ref={checkoutBarRef} className="relative bg-card">
              <CartPriceBreakdownPopover
                open={breakdownOpen && !isEditMode}
                pricing={pricing}
                isDelivery={isDelivery}
                isMp={t.isMp}
                isMpOpt1={t.isMpOpt1}
                isTc={isTc}
                appliedPromoCode={appliedPromoCode}
                availableCouponsCount={availableCouponsCount}
                onOpenCouponDrawer={() => {
                  setBreakdownOpen(false);
                  setCouponDrawerOpen(true);
                }}
              />

              {isEditMode ? (
                <div
                  className={`${
                    t.isMp ? 'px-[16px]' : 'px-[12px]'
                  } pt-[12px] pb-[max(14px,env(safe-area-inset-bottom))] flex items-center justify-between gap-[12px]`}
                >
                  <button
                    type="button"
                    onClick={handleToggleBasketAll}
                    className="inline-flex items-center gap-[6px] text-[14px] leading-[20px] text-[#3D3D3D]"
                  >
                    <BrandIcon
                      name={allSelected ? 'checkbox-checked' : 'checkbox-blank'}
                      size={24}
                      color={
                        allSelected ? 'var(--color-brand-primary)' : '#858585'
                      }
                    />
                    <span>{tc('All', isTc)}</span>
                  </button>
                  <button
                    type="button"
                    disabled={pricing.selectedCount === 0}
                    onClick={() => {
                      removeSelectedItems();
                      setIsEditMode(false);
                    }}
                    className="h-[48px] px-[28px] rounded-btn bg-brand text-on-brand text-[16px] leading-[24px] font-bold disabled:opacity-40 transition-opacity"
                  >
                    {isTc ? '刪除' : 'Delete'}
                  </button>
                </div>
              ) : (
                <div
                  className={`${
                    t.isMp ? 'px-[16px]' : 'px-[12px]'
                  } pt-[10px] pb-[max(14px,env(safe-area-inset-bottom))] space-y-[10px]`}
                >
                  <div className="flex items-center justify-between gap-[8px]">
                    <button
                      type="button"
                      onClick={handleToggleBasketAll}
                      className="inline-flex items-center gap-[6px] text-[14px] leading-[20px] text-[#3D3D3D] shrink-0"
                    >
                      <BrandIcon
                        name={allSelected ? 'checkbox-checked' : 'checkbox-blank'}
                        size={24}
                        color={
                          allSelected ? 'var(--color-brand-primary)' : '#858585'
                        }
                      />
                      <span>{tc('All', isTc)}</span>
                    </button>

                    <button
                      type="button"
                      aria-expanded={breakdownOpen}
                      onClick={() => setBreakdownOpen((prev) => !prev)}
                      className="text-right min-w-0"
                    >
                      <div className="inline-flex items-center justify-end gap-[6px] flex-wrap">
                        <span
                          className={`${
                            t.isMp
                              ? 'text-[16px] leading-[24px] font-heading font-bold'
                              : 'text-[14px] leading-[20px] font-bold'
                          } text-[#1A1A1A]`}
                        >
                          {tc('Total:', isTc)}
                        </span>
                        <PriceBlock
                          price={pricing.finalTotal}
                          savedText={
                            pricing.totalSaved > 0
                              ? isTc
                                ? `已省 $${pricing.totalSaved.toFixed(2)}`
                                : `Saved: $${pricing.totalSaved.toFixed(2)}`
                              : undefined
                          }
                          size="md"
                        />
                        <BrandIcon
                          name={breakdownOpen ? 'chevron-down' : 'chevron-up'}
                          size={16}
                          color="#666666"
                        />
                      </div>
                      {renderFooterFeeSubtitle()}
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={pricing.totalUnits === 0}
                    onClick={handleCheckoutPress}
                    className="w-full h-[48px] rounded-btn bg-brand text-on-brand text-[16px] leading-[24px] font-bold active:opacity-90 disabled:opacity-40 transition-opacity"
                  >
                    {`${tc('Check out', isTc)} (${pricing.totalUnits})`}
                  </button>
                </div>
              )}
            </div>
          </footer>
        </>
      )}

      {/* Drawer 1: Extra lead time items (`1331:733` — 76x76 borderless thumbnail + live QuantityStepper) */}
      <BottomSheetDrawer
        open={leadTimeDrawerOpen}
        onClose={() => setLeadTimeDrawerOpen(false)}
        title={i18n('Extra lead time items')}
        footer={
          <button
            type="button"
            onClick={() => {
              deselectExtraLeadTimeItems();
              setLeadTimeDrawerOpen(false);
            }}
            className="w-full h-[48px] rounded-btn bg-brand text-on-brand text-[16px] leading-[24px] font-bold"
          >
            {i18n('Get Earlier Delivery')}
          </button>
        }
      >
        <div className="p-[16px] space-y-[12px]">
          <p className="text-[13px] text-[#3D3D3D] leading-[19px]">
            {isTc ? (
              <>
                取消選取或調整以下較長備貨期貨品，最快送貨時間即可提早至{' '}
                <strong>6月12日</strong>。
              </>
            ) : (
              <>
                Deselect or adjust the following items, and the earliest delivery
                time can be advanced to <strong>12 Jun</strong>.
              </>
            )}
          </p>

          <div className="divide-y divide-[var(--color-border-subtle)]">
            {extraLeadTimeItems.map((item) => {
              const meta = getEffectiveItemMeta(item.productId, item.variantId);
              return (
                <div
                  key={item.key}
                  className="flex items-center gap-[12px] py-[10px] first:pt-0 last:pb-0"
                >
                  {/* 76x76 Borderless Product Image */}
                  <div className="w-[76px] h-[76px] rounded-sm-token bg-white flex items-center justify-center shrink-0 overflow-hidden">
                    <img
                      src={meta.image}
                      alt={meta.title}
                      className="w-full h-full object-contain"
                    />
                  </div>

                  <div className="flex-1 min-w-0 min-h-[76px] flex flex-col justify-between">
                    <div>
                      <p className="text-[14px] leading-[20px] font-product-name text-[#1A1A1A] line-clamp-2">
                        {tc(meta.title, isTc)}
                      </p>
                      <div className="mt-[4px]">
                        <PromoTag label="Extra lead time" variant="leadtime" />
                      </div>
                    </div>

                    <div className="mt-[8px] flex items-end justify-between gap-[8px]">
                      <PriceBlock
                        price={meta.price}
                        originalPrice={meta.originalPrice}
                        unitPriceText={meta.unitPriceText}
                        size="sm"
                      />
                      <QuantityStepper
                        value={item.qty}
                        onChange={(next) => setCartItemQty(item.key, next)}
                        min={0}
                        size="sm"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </BottomSheetDrawer>

      {/* Drawer 2: Coupon Wallet & Instant Claim/Apply Sheet */}
      <BottomSheetDrawer
        open={couponDrawerOpen}
        onClose={() => setCouponDrawerOpen(false)}
        title={isTc ? '優惠券及優惠碼' : 'Coupons & Promo Code'}
      >
        <div className="p-[16px] space-y-[10px]">
          {coupons.map((cp) => {
            const eligible = pricing.subtotalAfterPromo >= cp.minSpend;
            const codeForCoupon =
              cp.amount >= 30 ? 'WELLCOME30' : `COUPON${cp.amount}`;
            const isApplied =
              appliedPromoCode === codeForCoupon && pricing.couponDiscount > 0;

            return (
              <div
                key={cp.id}
                className="rounded-card border border-[var(--color-border-default)] bg-card p-[12px] flex items-center justify-between gap-[12px]"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-[6px]">
                    <span
                      className="text-[20px] leading-[24px] font-bold font-price tabular-nums"
                      style={{ color: 'var(--color-price-current)' }}
                    >
                      &#36;{cp.amount}
                    </span>
                    <span className="text-[12px] leading-[16px] text-[#3D3D3D] font-medium">
                      {isTc
                        ? `滿 $${cp.minSpend} 可用`
                        : `Min. spend $${cp.minSpend}`}
                    </span>
                  </div>
                  <p className="text-[12px] leading-[16px] text-[#666666] mt-[2px] truncate">
                    {cp.brandLabel ? `${cp.brandLabel} · ` : ''}
                    {tc(cp.condition, isTc)}
                  </p>
                </div>

                {isApplied ? (
                  <button
                    type="button"
                    onClick={() => removePromoCode()}
                    className="h-[32px] px-[12px] rounded-btn border border-brand text-brand text-[12px] font-semibold shrink-0"
                  >
                    {isTc ? '已套用' : 'Applied'}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!eligible && cp.claimed}
                    onClick={() => {
                      if (!cp.claimed) claimCoupon(cp.id);
                      if (eligible) {
                        applyPromoCode(codeForCoupon);
                        setCouponDrawerOpen(false);
                      }
                    }}
                    className="h-[32px] px-[12px] rounded-btn bg-brand text-on-brand text-[12px] font-semibold shrink-0 disabled:opacity-40"
                  >
                    {!cp.claimed
                      ? eligible
                        ? isTc
                          ? '領取並使用'
                          : 'Claim & Use'
                        : isTc
                          ? '領取'
                          : 'Get Coupon'
                      : eligible
                        ? isTc
                          ? '立即使用'
                          : 'Apply'
                        : isTc
                          ? `差 $${Math.ceil(cp.minSpend - pricing.subtotalAfterPromo)}`
                          : `Add $${Math.ceil(cp.minSpend - pricing.subtotalAfterPromo)}`}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </BottomSheetDrawer>

      {/* Drawer 3: Minimum Order Warning */}
      <BottomSheetDrawer
        open={minOrderWarnOpen}
        onClose={() => setMinOrderWarnOpen(false)}
        title={i18n('Minimum Order Not Reached')}
        footer={
          <div className="space-y-[8px]">
            <button
              type="button"
              onClick={() => {
                setMinOrderWarnOpen(false);
                openSmartTipsForPromo(null);
              }}
              className="w-full h-[46px] rounded-btn bg-brand text-on-brand text-[15px] font-bold"
            >
              {i18n('Add more items (Smart Tips)')}
            </button>
            {isDelivery && (
              <button
                type="button"
                onClick={() => {
                  setMinOrderWarnOpen(false);
                  openFulfillmentSheet();
                }}
                className="w-full h-[42px] rounded-btn bg-brand-tint text-brand text-[13px] font-bold"
              >
                {i18n('Or switch to Click & Collect ($50 min)')}
              </button>
            )}
          </div>
        }
      >
        <div className="p-[16px] text-[13px] text-[#3D3D3D] leading-[20px]">
          {isTc ? (
            <>
              訂單金額尚未達到門檻，請再加購貨品以達到最低消費小計{' '}
              <strong>&#36;{pricing.config.minOrder}</strong>。
            </>
          ) : (
            <>
              Your order is not enough. Please add more items to your cart to
              reach the minimum subtotal of{' '}
              <strong>&#36;{pricing.config.minOrder}</strong>.
            </>
          )}
        </div>
      </BottomSheetDrawer>

      {/* Drawer 4: Mock Checkout Confirmation & Payment Success */}
      <BottomSheetDrawer
        open={checkoutDrawerOpen}
        onClose={() => setCheckoutDrawerOpen(false)}
        title={confirmedOrder ? i18n('Order Confirmed') : i18n('Confirm Checkout')}
        footer={
          confirmedOrder ? (
            <button
              type="button"
              onClick={() => {
                setCheckoutDrawerOpen(false);
                navigate('home');
              }}
              className="w-full h-[48px] rounded-btn bg-brand text-on-brand text-[16px] font-bold"
            >
              {i18n('Continue Shopping')}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleConfirmPay}
              className="w-full h-[48px] rounded-btn bg-brand text-on-brand text-[16px] font-bold"
            >
              {isTc
                ? `確認並支付 $${pricing.finalTotal.toFixed(2)}`
                : `Confirm & Pay $${pricing.finalTotal.toFixed(2)}`}
            </button>
          )
        }
      >
        {confirmedOrder ? (
          <div className="p-[24px] flex flex-col items-center text-center space-y-[10px]">
            <span className="w-[56px] h-[56px] rounded-full bg-[#2C8232] inline-flex items-center justify-center">
              <BrandIcon name="check" size={28} color="#FFFFFF" />
            </span>
            <h3 className="text-[18px] font-bold text-[#1A1A1A]">
              {i18n('Payment Successful!')}
            </h3>
            <p className="text-[12px] text-[#666666]">
              {i18n(`Order #${confirmedOrder.id}`)} · {confirmedOrder.createdAt}
            </p>
            <div className="w-full bg-subtle rounded-lg-token p-[14px] text-left text-[12px] space-y-[6px] mt-[8px]">
              <div className="flex justify-between">
                <span className="text-[#666666]">{i18n('Method')}</span>
                <span className="font-semibold text-[#1A1A1A]">
                  {confirmedOrder.fulfillmentMode === 'delivery'
                    ? i18n('Home Delivery')
                    : i18n('Click & Collect')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#666666]">{i18n('Destination')}</span>
                <span className="font-semibold text-[#1A1A1A]">
                  {i18n(confirmedOrder.destination)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#666666]">{i18n('Items')}</span>
                <span className="font-semibold text-[#1A1A1A]">
                  {confirmedOrder.itemCount}
                </span>
              </div>
              <div className="flex justify-between pt-[6px] border-t border-default text-[14px] font-bold">
                <span>{i18n('Paid')}</span>
                <span className="text-price">
                  &#36;{confirmedOrder.total.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-[16px] space-y-[12px] text-[13px]">
            <div className="bg-subtle rounded-card p-[12px] space-y-[4px]">
              <p className="text-[11px] font-semibold text-[#858585] uppercase">
                {isDelivery ? i18n('Home Delivery') : i18n('Click & Collect')}
              </p>
              <p className="font-bold text-[#1A1A1A]">
                {isDelivery ? i18n(currentAddr.title) : i18n(currentStore.name)}
              </p>
              <p className="text-[12px] text-[#666666]">
                {isTc ? '最早時段：' : 'Earliest slot: '}
                {tc(pricing.earliestDateLabel, isTc)}
              </p>
            </div>

            <div className="bg-subtle rounded-card p-[12px] flex items-center justify-between">
              <span className="inline-flex items-center gap-[8px] font-medium text-[#1A1A1A]">
                <BrandIcon name="credit-card" size={16} color="#2C8232" />
                <span>Hang Seng enJoy Visa •••• 8829</span>
              </span>
              <span className="text-[11px] text-[#2C8232] font-semibold">
                {i18n('Default')}
              </span>
            </div>

            <div className="space-y-[6px] pt-[4px]">
              <div className="flex justify-between text-[#666666]">
                <span>
                  {isTc
                    ? `已選貨品 (${pricing.totalUnits})`
                    : `Selected Items (${pricing.totalUnits})`}
                </span>
                <span>&#36;{pricing.subtotalAfterPromo.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#666666]">
                <span>
                  {isDelivery ? i18n('Delivery Fee') : i18n('Pick-up Fee')}
                </span>
                <span>
                  {pricing.deliveryFee === 0
                    ? i18n('FREE')
                    : `$${pricing.deliveryFee.toFixed(2)}`}
                </span>
              </div>
              {pricing.totalSaved > 0 && (
                <div className="flex justify-between text-brand">
                  <span>{i18n('Total Savings')}</span>
                  <span>-&#36;{pricing.totalSaved.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between pt-[8px] border-t border-default text-[16px] font-bold text-[#1A1A1A]">
                <span>{i18n('Total to Pay')}</span>
                <span className="text-price">
                  &#36;{pricing.finalTotal.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        )}
      </BottomSheetDrawer>
    </div>
  );
};
