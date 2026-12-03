import React, { useEffect, useRef, useState } from 'react';
import {
  BadgePercent,
  CheckCircle2,
  CreditCard,
  Info,
  ShoppingCart,
  Ticket,
} from 'lucide-react';
import {
  ASSETS,
  DELIVERY_ADDRESSES,
  PICKUP_STORES,
  PRODUCTS,
  getEffectiveItemMeta,
} from '../../data/catalog';
import { computePricingSummary, useAppStore } from '../../store/useAppStore';
import { getThemeTokens } from '../../theme/themeConfig';
import { tc, useI18n } from '../../i18n/mpTc';
import type { CartItem, OrderRecord } from '../../types';
import { BottomSheetDrawer } from '../../components/shared/BottomSheetDrawer';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { DeliveryTickerButton } from '../../components/shared/DeliveryTickerButton';
import { PriceBlock } from '../../components/shared/PriceBlock';
import { ProductAddControl } from '../../components/shared/ProductAddControl';
import { ProductCard } from '../../components/shared/ProductCard';
import { PromoTag } from '../../components/shared/PromoTag';
import { QuantityStepper } from '../../components/shared/QuantityStepper';
import { ThresholdProgressBar } from '../../components/shared/ThresholdProgressBar';

export const CartPage: React.FC = () => {
  const goBack = useAppStore((s) => s.goBack);
  const navigate = useAppStore((s) => s.navigate);
  const appTheme = useAppStore((s) => s.appTheme);
  const t = getThemeTokens(appTheme);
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
  const appliedPromoCode = useAppStore((s) => s.appliedPromoCode);
  const promoCodeDiscount = useAppStore((s) => s.promoCodeDiscount);
  const applyPromoCode = useAppStore((s) => s.applyPromoCode);
  const removePromoCode = useAppStore((s) => s.removePromoCode);
  const redeemVisible = useAppStore((s) => s.redeemVisible);
  const setRedeemVisible = useAppStore((s) => s.setRedeemVisible);
  const submitMockOrder = useAppStore((s) => s.submitMockOrder);

  const [isEditMode, setIsEditMode] = useState(false);
  const [promoInput, setPromoInput] = useState('');
  const [recTab, setRecTab] = useState<'like' | 'usuals'>('like');

  const [leadTimeDrawerOpen, setLeadTimeDrawerOpen] = useState(false);
  const [breakdownOpen, setBreakdownOpen] = useState(false);
  const [checkoutDrawerOpen, setCheckoutDrawerOpen] = useState(false);
  const [minOrderWarnOpen, setMinOrderWarnOpen] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [activeBasket, setActiveBasket] = useState<'main' | 'preorder' | null>('main');

  const mainBasketRef = useRef<HTMLElement | null>(null);
  const preorderBasketRef = useRef<HTMLElement | null>(null);

  const mainItems = cartItems.filter((i) => i.section === 'main');
  const preorderItems = cartItems.filter((i) => i.section === 'preorder');

  const mainPricing = computePricingSummary(mainItems, fulfillmentMode, promoCodeDiscount);
  const preorderPricing = computePricingSummary(preorderItems, fulfillmentMode, 0);
  const pricing = activeBasket === 'preorder' ? preorderPricing : mainPricing;
  const isDelivery = fulfillmentMode === 'delivery';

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

      const mainVisible = !!mainRect && mainRect.bottom > headerBottom + 40 && mainRect.top < vh - 120;
      const preVisible = !!preRect && preRect.bottom > headerBottom + 40 && preRect.top < vh - 120;

      // Switch to Pre-order once its top enters upper half of viewport or Main basket has scrolled off
      if (preVisible && (!mainVisible || (preRect && preRect.top <= vh * 0.45))) {
        setActiveBasket('preorder');
      } else if (mainVisible) {
        setActiveBasket('main');
      } else {
        setActiveBasket(null);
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

  const extraLeadTimeItems = cartItems.filter((i) => {
    const meta = getEffectiveItemMeta(i.productId, i.variantId);
    return i.selected && meta.isExtraLeadTime;
  });

  const recProducts =
    recTab === 'like'
      ? PRODUCTS.filter((p) =>
          [
            'belena-shiraz',
            'bin-180-wine',
            'nissin-bowl',
            'jumbo-blueberry',
            'zespri-kiwi',
            'us-beef-blade',
            'fuji-apple',
            'emina-cheese',
          ].includes(p.id)
        )
      : PRODUCTS.filter((p) =>
          [
            'fuji-apple',
            'zespri-kiwi',
            'us-beef-blade',
            'emina-cheese',
            'ferrarini-ham',
            'nissin-bowl',
            'belena-shiraz',
            'jumbo-blueberry',
          ].includes(p.id)
        );

  const handleCheckoutPress = () => {
    if (pricing.totalUnits === 0) return;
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

  const renderPromoHeader = (promoId: string | undefined, items: CartItem[]) => {
    if (!promoId || items.length === 0) return null;
    const totalQty = items.reduce((sum, i) => sum + i.qty, 0);
    const totalAmount = items.reduce((sum, i) => {
      const m = getEffectiveItemMeta(i.productId, i.variantId);
      return sum + m.price * i.qty;
    }, 0);

    if (promoId === '10-off') {
      return (
        <div className="flex items-center justify-between gap-[8px] mb-[8px]">
          <div className="flex items-center gap-[8px] min-w-0">
            <PromoTag label="10% off" applied />
            <span className="text-[12px] leading-[16px] text-[#3D3D3D] truncate">
              {isTc
                ? `已享優惠，慳 $${(totalAmount * 0.1).toFixed(2)}`
                : `Offer applied, Saved: $${(totalAmount * 0.1).toFixed(2)}`}
            </span>
          </div>
          <BrandIcon name="chevron-right" size={16} color="#666666" />
        </div>
      );
    }
    if (promoId === 'buy2-30') {
      const firstMeta = getEffectiveItemMeta(items[0].productId, items[0].variantId);
      const saved = Math.max(4, Math.floor(totalQty / 2) * Math.max(0, firstMeta.price * 2 - 30));
      return (
        <div className="flex items-center justify-between gap-[8px] mb-[8px]">
          <div className="flex items-center gap-[8px] min-w-0">
            <PromoTag label="Buy 2 for $30" applied={totalQty >= 2} />
            <span className="text-[12px] leading-[16px] text-[#3D3D3D] truncate">
              {totalQty >= 2
                ? isTc
                  ? `已享優惠，慳 $${saved.toFixed(2)}`
                  : `Offer applied, Saved: $${saved.toFixed(2)}`
                : isTc
                  ? '再買 1 件即享 2 件 $30'
                  : 'Add 1 more to get 2 for $30'}
            </span>
          </div>
          <BrandIcon name="chevron-right" size={16} color="#666666" />
        </div>
      );
    }
    if (promoId === '2-for-20-off') {
      return (
        <div className="flex items-center justify-between gap-[8px] mb-[8px]">
          <div className="flex items-center gap-[8px] min-w-0">
            <PromoTag label="2 for 20% off" applied={totalQty >= 2} />
            <span className="text-[12px] leading-[16px] text-[#3D3D3D] truncate">
              {totalQty >= 2
                ? isTc
                  ? `已享優惠，慳 $${(totalAmount * 0.2).toFixed(2)}`
                  : `Offer applied, Saved: $${(totalAmount * 0.2).toFixed(2)}`
                : isTc
                  ? '再買 1 件即享 8 折'
                  : 'Add 1 more item to get 20% off'}
            </span>
          </div>
          <BrandIcon name="chevron-right" size={16} color="#666666" />
        </div>
      );
    }
    return null;
  };

  const renderCartRowInner = (item: CartItem) => {
    const meta = getEffectiveItemMeta(item.productId, item.variantId);

    return (
      <div key={item.key}>
        <div className="flex items-center gap-[8px] py-[8px]">
          <button
            type="button"
            aria-label={item.selected ? 'Deselect item' : 'Select item'}
            onClick={() => toggleItemSelected(item.key)}
            className="w-[24px] h-[24px] flex items-center justify-center shrink-0"
          >
            <BrandIcon
              name={item.selected ? 'radio-checked' : 'radio-blank'}
              size={22}
              color={item.selected ? 'var(--color-brand-primary)' : '#858585'}
            />
          </button>

          <button
            type="button"
            onClick={() => navigate('pdp', item.productId)}
            className="w-[76px] h-[76px] rounded-sm-token bg-white flex items-center justify-center shrink-0 overflow-hidden"
          >
            <img src={meta.image} alt={meta.title} className="w-full h-full object-contain" />
          </button>

          <div className="flex-1 min-w-0 min-h-[76px] flex flex-col justify-between">
            <div>
              <button
                type="button"
                onClick={() => navigate('pdp', item.productId)}
                className="text-left block w-full"
              >
                <p className="text-[14px] leading-[20px] font-normal text-[#1A1A1A] line-clamp-2">
                  {tc(meta.title, isTc)}
                </p>
              </button>

              {meta.product.shortSpec && (
                <p className="text-[12px] leading-[16px] text-[#666666] mt-[2px]">
                  {tc(meta.product.shortSpec, isTc)}
                </p>
              )}
              {meta.isExtraLeadTime && (
                <div className="mt-[4px]">
                  <PromoTag label="Extra lead time" variant="leadtime" />
                </div>
              )}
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

        {meta.product.giftItem && (
          <div className="mt-2 pl-9 flex items-center gap-2 text-[11px] text-[#666666]">
            <img
              src={meta.product.giftItem.image}
              alt=""
              className="w-6 h-6 rounded-sm-token object-contain border border-subtle"
            />
            <PromoTag label="Gift" variant="gift" />
            <span className="truncate flex-1">{tc(meta.product.giftItem.name, isTc)}</span>
            <span className="shrink-0">x{meta.product.giftItem.qty}</span>
          </div>
        )}
      </div>
    );
  };

  // Group items by shared promoGroupId (merged into one card for same promo, independent white cards otherwise)
  const renderBasketCards = (items: CartItem[]) => {
    const groups: { key: string; promoId?: string; items: CartItem[] }[] = [];
    const promoMap = new Map<string, { key: string; promoId?: string; items: CartItem[] }>();

    for (const item of items) {
      const meta = getEffectiveItemMeta(item.productId, item.variantId);
      const promoId = meta.product.promoGroupId;
      if (promoId) {
        let existing = promoMap.get(promoId);
        if (!existing) {
          existing = { key: `promo-${promoId}`, promoId, items: [] };
          promoMap.set(promoId, existing);
          groups.push(existing);
        }
        existing.items.push(item);
      } else {
        groups.push({ key: item.key, items: [item] });
      }
    }

    return (
      <div className="space-y-[8px]">
        {groups.map((grp) => (
          <div
            key={grp.key}
            className={`bg-white px-[12px] py-[10px] ${
              t.isMp ? '' : 'rounded-[12px]'
            }`}
          >
            {renderPromoHeader(grp.promoId, grp.items)}
            <div className={t.isMp ? 'divide-y divide-[#F0EFEA]' : 'divide-y divide-[#F2F2F2]'}>
              {grp.items.map((it) => (
                <div key={it.key} className="py-[2px] first:pt-0 last:pb-0">
                  {renderCartRowInner(it)}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div
      className="min-h-dvh pb-[196px]"
      style={{ backgroundColor: t.isMp ? t.canvasBg : '#F7F7F7' }}
    >
      {/* Sticky Top NavigationBar */}
      <header className="sticky top-0 z-30 bg-card border-b border-subtle pt-[env(safe-area-inset-top)]">
        <div className="h-[48px] px-[12px] flex items-center justify-between gap-[8px]">
          <button
            type="button"
            onClick={goBack}
            aria-label={i18n('Back')}
            className="w-[36px] h-[36px] flex items-center justify-center shrink-0"
          >
            <BrandIcon name="chevron-left" size={28} color="#1A1A1A" />
          </button>

          <div className="flex-1 min-w-0 flex items-center justify-start">
            <DeliveryTickerButton
              onClick={openFulfillmentSheet}
              isDelivery={isDelivery}
              iconName={isDelivery ? 'truck' : 'cnc-bag'}
              iconColor={t.isMpOpt1 ? '#28443C' : '#1A1A1A'}
              modeLabel={isDelivery ? tc('Delivery', isTc) : tc('Click & Collect', isTc)}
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

          <button
            type="button"
            onClick={() => setIsEditMode((e) => !e)}
            aria-label={isEditMode ? i18n('Done') : i18n('Edit')}
            className="w-[36px] h-[36px] flex items-center justify-center shrink-0"
          >
            {isEditMode ? (
              <BrandIcon name="check" size={20} color="#1A1A1A" />
            ) : (
              <BrandIcon name="edit" size={22} color="#1A1A1A" />
            )}
          </button>
        </div>
      </header>

      <div className="mp-edge-stack px-[8px] pt-[8px] flex flex-col gap-[8px]">
        {/* Promo Notice Strip */}
        <div
          className="p-[12px] flex items-center gap-[8px] rounded-lg-token border-2 border-white"
          style={{
            background: 'linear-gradient(180deg, var(--color-brand-tint) 0%, #FFFFFF 100%)',
          }}
        >
          <span className="w-[24px] h-[24px] rounded-full bg-brand flex items-center justify-center shrink-0">
            <BrandIcon name="promo-outline" size={14} color="#FFFFFF" />
          </span>
          <p className="text-[12px] leading-[16px] text-[#3D3D3D] font-normal truncate">
            {tc('Hang Seng enJoy Card Day, Spend over $600 get 8% off', isTc)}
          </p>
        </div>

        {/* Empty Cart State */}
        {cartItems.length === 0 ? (
          <section className="bg-card rounded-lg-token p-8 flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-full bg-brand-50 flex items-center justify-center text-brand mb-3">
              <ShoppingCart className="w-8 h-8" strokeWidth={1.8} />
            </div>
            <h2 className="text-[16px] font-bold text-[#1A1A1A]">{i18n('Your cart is empty')}</h2>
            <p className="text-[12px] text-[#666666] mt-1 max-w-[240px]">
              {i18n('Add items below to enjoy Delivery from $200 or Click & Collect from $50.')}
            </p>
            <div className="mt-4 flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => navigate('home')}
                className="h-[38px] px-5 rounded-btn bg-brand text-on-brand text-[13px] font-bold"
              >
                {i18n('Start Shopping')}
              </button>
              <button
                type="button"
                onClick={resetDemoCart}
                className="h-[38px] px-4 rounded-btn border border-default text-[#3D3D3D] text-[13px] font-semibold"
              >
                {i18n('Restore Demo')}
              </button>
            </div>
          </section>
        ) : (
          <>
            {/* Main Fulfillment Cart Section */}
            {mainItems.length > 0 && (
              <section ref={mainBasketRef}>
                <div
                  className="sticky top-[48px] z-20 px-[4px] pt-[8px] pb-[8px] space-y-[8px] bg-canvas"
                >
                  <div className="flex items-center justify-between gap-[4px] px-[4px]">
                    <button
                      type="button"
                      onClick={openFulfillmentSheet}
                      className="inline-flex items-center gap-[2px] text-[16px] leading-[24px] font-bold text-heading font-heading"
                    >
                      <span>{isDelivery ? tc('Home Delivery', isTc) : tc('Click & Collect', isTc)}</span>
                      <BrandIcon name="chevron-right" size={16} color="var(--color-brand-primary)" />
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

                  {/* Extra Lead Time Banner */}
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
                              不含原箱貨品最快 <strong className="font-bold">6月12日</strong> 送達
                            </>
                          ) : (
                            <>
                              Get it by <strong className="font-bold">12 Jun</strong> without case items
                            </>
                          )}
                        </span>
                      </span>
                      <BrandIcon name="chevron-right" size={16} color="#3D3D3D" />
                    </button>
                  )}
                </div>

                {renderBasketCards(mainItems)}
              </section>
            )}

            {/* Configurable Redeem Module */}
            {redeemVisible && (
              <section className="bg-card rounded-lg-token p-3">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-[14px] font-bold text-[#1A1A1A]">
                    {tc('Redeem with $49.9 Spend', isTc)}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setRedeemVisible(false)}
                    aria-label="Hide redeem module"
                    className="text-[#858585] p-0.5"
                  >
                    <BrandIcon name="close" size={16} color="#858585" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    PRODUCTS.find((p) => p.id === 'flash-apple')!,
                    PRODUCTS.find((p) => p.id === 'redeem-oil')!,
                  ].map((p) => (
                    <div
                      key={p.id}
                      className="rounded-card p-2 flex items-center gap-2 bg-subtle"
                    >
                      <img src={p.image} alt={p.name} className="w-10 h-10 object-contain shrink-0" />
                      <div className="flex-1 min-w-0 flex flex-col items-start">
                        {p.originalPrice && (
                          <span className="text-[11px] leading-[14px] text-[#858585] line-through">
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

            {/* Unavailable items */}
            <section className="bg-card rounded-lg-token p-[12px]">
              <h3 className="text-[14px] leading-[20px] font-bold text-[#1A1A1A] mb-[12px]">
                {tc('Unavailable items', isTc)}
              </h3>
              <div className="flex items-center gap-[8px]">
                <div className="relative w-[76px] h-[76px] bg-white flex items-center justify-center shrink-0 overflow-hidden">
                  <img src={ASSETS.fujiApple} alt="" className="w-full h-full object-contain opacity-65" />
                  <span className="absolute inset-x-1 top-1/2 -translate-y-1/2 bg-black/55 text-white text-[10px] leading-[16px] text-center py-[2px] rounded-full">
                    {tc('Out of stock', isTc)}
                  </span>
                </div>
                <div className="flex-1 min-w-0 rounded-card p-[8px] bg-subtle">
                  <div className="flex items-center justify-between text-[12px] leading-[16px] text-[#3D3D3D] mb-[8px]">
                    <span className="font-medium">{tc('Related Products', isTc)}</span>
                    <BrandIcon name="chevron-right" size={16} color="#666666" />
                  </div>
                  <div className="flex items-center gap-[8px]">
                    {['jumbo-blueberry', 'zespri-kiwi', 'fuji-apple'].map((id) => {
                      const prod = PRODUCTS.find((p) => p.id === id)!;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => navigate('pdp', id)}
                          className="w-[56px] h-[56px] rounded-sm-token bg-white flex items-center justify-center shrink-0 overflow-hidden"
                        >
                          <img src={prod.image} alt="" className="w-full h-full object-contain" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>

            {/* Promo code */}
            <section className="bg-card rounded-lg-token p-[12px]">
              <div className="flex items-center justify-between mb-[8px]">
                <h3 className="text-[16px] leading-[24px] font-bold text-heading font-heading">
                  {tc('Promo code', isTc)}
                </h3>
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
                  <div className="flex items-center gap-[4px]">
                    <CheckCircle2 className="w-[16px] h-[16px] text-[#2C8232] shrink-0" strokeWidth={2.2} />
                    <span className="text-[12px] leading-[16px] text-[#2C8232]">
                      {isTc
                        ? `已享優惠，慳 $${promoCodeDiscount.toFixed(0)}`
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
                      className="w-[16px] h-[16px] rounded-full bg-[#858585] text-white text-[11px] leading-none flex items-center justify-center shrink-0 active:opacity-80"
                    >
                      ×
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (applyPromoCode(promoInput || 'WELLCOME10')) setPromoInput('');
                    }}
                    className={`text-[12px] leading-[16px] font-medium shrink-0 transition-colors ${
                      promoInput.trim() ? 'text-brand' : 'text-[#A8A8A8]'
                    }`}
                  >
                    {tc('Apply', isTc)}
                  </button>
                </div>
              )}
            </section>

            {/* Pre-order section */}
            {preorderItems.length > 0 && (
              <section ref={preorderBasketRef}>
                <div className="sticky top-[48px] z-20 px-[8px] pt-[8px] pb-[8px] flex items-center justify-between bg-canvas">
                  <span className="inline-flex items-center gap-[2px] text-[16px] leading-[24px] font-bold text-heading font-heading">
                    <span>{tc('Pre-order', isTc)}</span>
                    <BrandIcon name="chevron-right" size={16} color="var(--color-brand-primary)" />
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
                {renderBasketCards(preorderItems)}
              </section>
            )}
          </>
        )}

        {/* You May Like / Your Usuals */}
        <section className="bg-card rounded-lg-token py-[12px] overflow-hidden">
          <div className="grid grid-cols-2 border-b border-subtle mb-[12px] px-[12px]">
            <button
              type="button"
              onClick={() => setRecTab('like')}
              className={`py-[8px] text-[14px] leading-[20px] border-b-2 transition-colors font-heading ${
                recTab === 'like'
                  ? 'border-brand text-brand font-bold'
                  : 'border-transparent text-[#666666] font-medium'
              }`}
            >
              {tc('You May Like', isTc)}
            </button>
            <button
              type="button"
              onClick={() => setRecTab('usuals')}
              className={`py-[8px] text-[14px] leading-[20px] border-b-2 transition-colors font-heading ${
                recTab === 'usuals'
                  ? 'border-brand text-brand font-bold'
                  : 'border-transparent text-[#666666] font-medium'
              }`}
            >
              {tc('Your Usuals', isTc)}
            </button>
          </div>

          <div className="flex gap-[8px] overflow-x-auto no-scrollbar px-[12px]">
            {recProducts.map((item) => (
              <ProductCard
                key={`cart-rec-${recTab}-${item.id}`}
                product={item}
                variant="compact"
                className={`w-[136px] shrink-0 ${t.isMp ? 'border border-[#EFECE6]' : 'border border-[#F2F2F2]'}`}
              />
            ))}
          </div>
        </section>
      </div>

      {/* Sticky Bottom Checkout Bar */}
      <footer
        className={`app-fixed-bar bottom-0 z-30 bg-card shadow-[0_-2px_10px_rgba(0,0,0,0.08)] transition-transform duration-200 ${
          activeBasket === null && !isEditMode
            ? 'translate-y-full pointer-events-none'
            : 'translate-y-0'
        }`}
      >
        <ThresholdProgressBar
          variant="compact"
          onClick={() => navigate('smart-tips')}
        />

        {isEditMode ? (
          <div className="px-[12px] pt-[12px] pb-[max(14px,env(safe-area-inset-bottom))] flex items-center justify-between">
            <button
              type="button"
              onClick={handleToggleBasketAll}
              className="inline-flex items-center gap-[4px] text-[14px] leading-[20px] text-[#3D3D3D]"
            >
              <BrandIcon
                name={allSelected ? 'radio-checked' : 'radio-blank'}
                size={22}
                color={allSelected ? 'var(--color-brand-primary)' : '#858585'}
              />
              <span>{i18n('All')}</span>
            </button>
            <button
              type="button"
              disabled={pricing.selectedCount === 0}
              onClick={() => {
                removeSelectedItems();
                setIsEditMode(false);
              }}
              className="h-[40px] px-7 rounded-btn bg-brand text-on-brand text-[14px] font-bold disabled:opacity-40"
            >
              {i18n('Delete')} ({pricing.selectedCount})
            </button>
          </div>
        ) : (
          <div className="px-[12px] pt-[10px] pb-[max(14px,env(safe-area-inset-bottom))] space-y-[10px]">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={handleToggleBasketAll}
                className="inline-flex items-center gap-[4px] text-[14px] leading-[20px] text-[#3D3D3D]"
              >
                <BrandIcon
                  name={allSelected ? 'radio-checked' : 'radio-blank'}
                  size={22}
                  color={allSelected ? 'var(--color-brand-primary)' : '#858585'}
                />
                <span>{tc('All', isTc)}</span>
              </button>

              <button
                type="button"
                onClick={() => setBreakdownOpen(true)}
                className="text-right"
              >
                <div className="inline-flex items-center gap-1.5">
                  <span className="text-[14px] font-bold text-[#1A1A1A]">{tc('Total:', isTc)}</span>
                  <PriceBlock
                    price={pricing.finalTotal}
                    savedText={
                      pricing.totalSaved > 0
                        ? `Saved: $${pricing.totalSaved.toFixed(2)}`
                        : undefined
                    }
                    size="md"
                  />
                  <BrandIcon name="chevron-down" size={16} color="#666666" />
                </div>
                {pricing.subtotalAfterPromo > 0 && (() => {
                  const toMin = Math.max(0, Math.ceil(pricing.config.minOrder - pricing.subtotalAfterPromo));
                  const toFree = Math.max(0, Math.ceil(pricing.config.freeFeeAt - pricing.subtotalAfterPromo));
                  const toMax = Math.max(0, Math.ceil(pricing.config.bonusRewardAt - pricing.subtotalAfterPromo));
                  let feeNote = '';
                  if (isTc) {
                    if (!pricing.meetsMinimum) {
                      feeNote = `滿 $${pricing.config.minOrder} ${isDelivery ? '起送' : '起取'}，差 $${toMin}`;
                    } else if (!pricing.hasFreeDelivery) {
                      feeNote = `含${isDelivery ? '運費' : '自取費'} $${pricing.deliveryFee}，再買 $${toFree} 免運費`;
                    } else if (!pricing.hasMaxReward) {
                      feeNote = `已享免運費，再買 $${toMax} 享 88 折`;
                    } else {
                      feeNote = '已享免運費及額外 88 折優惠';
                    }
                  } else {
                    if (!pricing.meetsMinimum) {
                      feeNote = `Min. order $${pricing.config.minOrder} · Add $${toMin} more`;
                    } else if (!pricing.hasFreeDelivery) {
                      feeNote = `Includes ${isDelivery ? 'delivery' : 'pick-up'} fee $${pricing.deliveryFee} · Add $${toFree} for free`;
                    } else if (!pricing.hasMaxReward) {
                      feeNote = `Free ${isDelivery ? 'delivery' : 'pick-up'} unlocked · Add $${toMax} for 12% off`;
                    } else {
                      feeNote = `Free ${isDelivery ? 'delivery' : 'pick-up'} & 12% savings unlocked`;
                    }
                  }
                  return <p className="text-[11px] text-[#666666]">{feeNote}</p>;
                })()}
              </button>
            </div>

            <button
              type="button"
              disabled={pricing.totalUnits === 0}
              onClick={handleCheckoutPress}
              className="w-full h-[46px] rounded-btn bg-brand text-on-brand text-[15px] font-bold active:opacity-90 disabled:opacity-40 transition-opacity"
            >
              {`${tc('Check out', isTc)} (${pricing.totalUnits})`}
            </button>
          </div>
        )}
      </footer>

      {/* Drawer 1: Extra lead time items */}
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
            className="w-full h-[46px] rounded-btn bg-brand text-on-brand text-[15px] font-bold"
          >
            {i18n('Get Earlier Delivery')}
          </button>
        }
      >
        <div className="p-4 space-y-3">
          <p className="text-[13px] text-[#3D3D3D] leading-[19px]">
            {isTc ? (
              <>
                取消選取以下較長備貨期貨品，送貨時間即可提早至 <strong>6月12日</strong>。
              </>
            ) : (
              <>
                Deselect the following items, and the delivery time can be advanced to{' '}
                <strong>12 Jun</strong>.
              </>
            )}
          </p>
          {extraLeadTimeItems.map((item) => {
            const meta = getEffectiveItemMeta(item.productId, item.variantId);
            return (
              <div
                key={item.key}
                className="flex items-center gap-3 py-2 border-b border-subtle last:border-b-0"
              >
                <img
                  src={meta.image}
                  alt={meta.title}
                  className="w-14 h-14 rounded-card object-contain border border-subtle p-1"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold text-[#1A1A1A] line-clamp-2">
                    {tc(meta.title, isTc)}
                  </p>
                  <div className="mt-1">
                    <PromoTag label="Extra lead time" variant="leadtime" />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between">
                    <PriceBlock price={meta.price} size="sm" />
                    <span className="text-[12px] text-[#666666]">
                      {isTc ? `數量：${item.qty}` : `Qty: ${item.qty}`}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </BottomSheetDrawer>

      {/* Drawer 2: Price Breakdown */}
      <BottomSheetDrawer
        open={breakdownOpen}
        onClose={() => setBreakdownOpen(false)}
        title={i18n('Price Breakdown')}
      >
        <div className="p-4 space-y-3 text-[13px]">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1 text-[#3D3D3D]">
              {i18n('Items Subtotal')} <Info className="w-3.5 h-3.5 text-[#858585]" />
            </span>
            <span className="font-semibold text-[#1A1A1A]">
              &#36;{pricing.rawSubtotal.toFixed(2)}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1 text-[#3D3D3D]">
              {isDelivery ? i18n('Delivery Fee') : i18n('Pick-up Fee')}{' '}
              <Info className="w-3.5 h-3.5 text-[#858585]" />
            </span>
            <span className="font-semibold text-[#1A1A1A]">
              {pricing.deliveryFee === 0 ? i18n('FREE') : `$${pricing.deliveryFee.toFixed(2)}`}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1 text-[#3D3D3D]">
              {i18n('Packaging Handling Fee')} <Info className="w-3.5 h-3.5 text-[#858585]" />
            </span>
            <span className="font-semibold text-[#1A1A1A]">
              &#36;{pricing.packagingFee.toFixed(2)}
            </span>
          </div>

          {pricing.promoDiscount > 0 && (
            <div className="flex items-center justify-between text-brand">
              <span>{i18n('Promotion Savings')}</span>
              <span className="font-semibold">-&#36;{pricing.promoDiscount.toFixed(2)}</span>
            </div>
          )}

          {pricing.tier12Discount > 0 && (
            <div className="flex items-center justify-between text-brand">
              <span>{i18n('12% Order Reward ($800+)')}</span>
              <span className="font-semibold">-&#36;{pricing.tier12Discount.toFixed(2)}</span>
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-subtle">
            <span className="inline-flex items-center gap-1.5 text-[#1A1A1A] font-medium">
              <Ticket className="w-4 h-4 text-brand" />
              {i18n('Coupon')}
            </span>
            <span className="font-semibold text-brand">
              -&#36;{pricing.couponDiscount.toFixed(2)}
            </span>
          </div>

          <div className="flex items-center justify-between pt-2.5 border-t border-default text-[16px] font-bold text-[#1A1A1A]">
            <span>{i18n('Total')}</span>
            <span>&#36;{pricing.finalTotal.toFixed(2)}</span>
          </div>

          <div className="pt-3 border-t border-subtle space-y-2">
            <p className="text-[12px] text-[#666666] font-medium">{i18n('Estimated reward')}</p>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-[#1A1A1A]">
                <img src={ASSETS.yuuCoin} alt="yuu" className="w-4 h-4 object-contain" />
                {i18n('yuu Points')}
              </span>
              <span className="font-semibold text-[#1A1A1A]">+{pricing.yuuPoints}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-[#1A1A1A]">
                <BadgePercent className="w-4 h-4 text-brand" />
                {i18n('Tourister CLEVA Collection Stamps')}
              </span>
              <span className="font-semibold text-[#1A1A1A]">+{pricing.stamps}</span>
            </div>
          </div>
        </div>
      </BottomSheetDrawer>

      {/* Drawer 3: Minimum Order Warning */}
      <BottomSheetDrawer
        open={minOrderWarnOpen}
        onClose={() => setMinOrderWarnOpen(false)}
        title={i18n('Minimum Order Not Reached')}
        footer={
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => {
                setMinOrderWarnOpen(false);
                navigate('smart-tips');
              }}
              className="w-full h-[44px] rounded-btn bg-brand text-on-brand text-[14px] font-bold"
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
                className="w-full h-[40px] rounded-btn bg-brand-tint text-brand text-[13px] font-bold"
              >
                {i18n('Or switch to Click & Collect ($50 min)')}
              </button>
            )}
          </div>
        }
      >
        <div className="p-4 text-[13px] text-[#3D3D3D] leading-[20px]">
          {isTc ? (
            <>
              訂單金額尚未達到門檻，請再加購貨品以達到最低消費小計 <strong>&#36;{pricing.config.minOrder}</strong>。
            </>
          ) : (
            <>
              Your order is not enough. Please add more items to your cart to reach the minimum
              subtotal of <strong>&#36;{pricing.config.minOrder}</strong>.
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
              className="w-full h-[46px] rounded-btn bg-brand text-on-brand text-[15px] font-bold"
            >
              {i18n('Continue Shopping')}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleConfirmPay}
              className="w-full h-[46px] rounded-btn bg-brand text-on-brand text-[15px] font-bold"
            >
              {isTc
                ? `確認並支付 $${pricing.finalTotal.toFixed(2)}`
                : `Confirm & Pay $${pricing.finalTotal.toFixed(2)}`}
            </button>
          )
        }
      >
        {confirmedOrder ? (
          <div className="p-6 flex flex-col items-center text-center space-y-2.5">
            <CheckCircle2 className="w-14 h-14 text-[#2C8232]" strokeWidth={1.8} />
            <h3 className="text-[18px] font-bold text-[#1A1A1A]">{i18n('Payment Successful!')}</h3>
            <p className="text-[12px] text-[#666666]">
              {i18n(`Order #${confirmedOrder.id}`)} · {confirmedOrder.createdAt}
            </p>
            <div className="w-full bg-subtle rounded-lg-token p-3.5 text-left text-[12px] space-y-1.5 mt-2">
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
                <span className="font-semibold text-[#1A1A1A]">{i18n(confirmedOrder.destination)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#666666]">{i18n('Items')}</span>
                <span className="font-semibold text-[#1A1A1A]">{confirmedOrder.itemCount}</span>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-default text-[14px] font-bold">
                <span>{i18n('Paid')}</span>
                <span className="text-price">&#36;{confirmedOrder.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-4 space-y-3 text-[13px]">
            <div className="bg-subtle rounded-card p-3 space-y-1">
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

            <div className="bg-subtle rounded-card p-3 flex items-center justify-between">
              <span className="inline-flex items-center gap-2 font-medium text-[#1A1A1A]">
                <CreditCard className="w-4 h-4 text-[#2C8232]" />
                Hang Seng enJoy Visa •••• 8829
              </span>
              <span className="text-[11px] text-[#2C8232] font-semibold">{i18n('Default')}</span>
            </div>

            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between text-[#666666]">
                <span>
                  {isTc ? `已選貨品 (${pricing.totalUnits})` : `Selected Items (${pricing.totalUnits})`}
                </span>
                <span>&#36;{pricing.subtotalAfterPromo.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#666666]">
                <span>{isDelivery ? i18n('Delivery Fee') : i18n('Pick-up Fee')}</span>
                <span>
                  {pricing.deliveryFee === 0 ? i18n('FREE') : `$${pricing.deliveryFee.toFixed(2)}`}
                </span>
              </div>
              {pricing.totalSaved > 0 && (
                <div className="flex justify-between text-brand">
                  <span>{i18n('Total Savings')}</span>
                  <span>-&#36;{pricing.totalSaved.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-default text-[16px] font-bold text-[#1A1A1A]">
                <span>{i18n('Total to Pay')}</span>
                <span className="text-price">&#36;{pricing.finalTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>
        )}
      </BottomSheetDrawer>
    </div>
  );
};
