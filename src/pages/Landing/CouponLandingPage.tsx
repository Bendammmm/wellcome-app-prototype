import React, { useMemo } from 'react';
import { HOME_COUPONS, PRODUCTS } from '../../data/catalog';
import { useI18n } from '../../i18n/mpTc';
import { getTotalCartCount, useAppStore } from '../../store/useAppStore';
import { CHECKOUT_ASSETS } from '../Checkout/checkoutAssets';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { CartCountBadge } from '../../components/shared/CartCountBadge';
import { ProductCard } from '../../components/shared/ProductCard';
import { ThresholdProgressBar } from '../../components/shared/ThresholdProgressBar';

export const CouponLandingPage: React.FC = () => {
  const goBack = useAppStore((s) => s.goBack);
  const navigate = useAppStore((s) => s.navigate);
  const activeLandingCouponId = useAppStore((s) => s.activeLandingCouponId);
  const coupons = useAppStore((s) => s.coupons);
  const cartItems = useAppStore((s) => s.cartItems);
  const { isMp, isTc, t } = useI18n();

  const cartCount = getTotalCartCount(cartItems);

  const coupon = useMemo(() => {
    const fromHome = HOME_COUPONS.find((c) => c.id === activeLandingCouponId);
    const fromStore = coupons.find((c) => c.id === activeLandingCouponId);
    if (fromHome && fromStore) {
      return { ...fromStore, brandLabel: fromHome.brandLabel ?? fromStore.brandLabel };
    }
    if (fromStore) return fromStore;
    if (fromHome) return fromHome;
    return HOME_COUPONS[0];
  }, [activeLandingCouponId, coupons]);

  const eligibleProducts = useMemo(() => {
    const preferredIds = [
      'belena-shiraz',
      'wagyu-ribeye-200g',
      'atlantic-salmon',
      'amaou-strawberries',
      'shine-muscat-grapes',
      'ferrarini-ham',
      'emina-cheese',
      'zespri-kiwi',
      'jumbo-blueberry',
      'fuji-apple',
      'meadows-full-cream-milk',
      'golden-elephant-rice-8kg',
    ];
    return preferredIds
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter((p): p is (typeof PRODUCTS)[number] => Boolean(p));
  }, []);

  const leftItems = eligibleProducts.filter((_, idx) => idx % 2 === 0);
  const rightItems = eligibleProducts.filter((_, idx) => idx % 2 === 1);

  const isGenericTitle =
    !coupon.title || coupon.title.trim().toLowerCase() === 'ecoupon';
  const hasSpecificBrand =
    Boolean(coupon.brandLabel) && coupon.brandLabel !== 'Wellcome';

  const couponTitle = isTc
    ? hasSpecificBrand && isGenericTitle
      ? `${coupon.brandLabel} 專屬優惠券`
      : coupon.titleTc ?? (coupon.brandLabel ? `${coupon.brandLabel} 專屬優惠券` : '專屬優惠券')
    : hasSpecificBrand && isGenericTitle
      ? `${coupon.brandLabel} Coupon`
      : coupon.title ?? (coupon.brandLabel ? `${coupon.brandLabel} Coupon` : 'Exclusive Coupon');

  const couponConditionText = isTc
    ? `滿 $${coupon.minSpend} 適用`
    : `off on $${coupon.minSpend}`;

  return (
    <div className="min-h-dvh bg-canvas pb-[84px]">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 bg-card border-b border-subtle pt-[env(safe-area-inset-top)]">
        <div className="h-[48px] px-[12px] flex items-center gap-[8px]">
          <button
            type="button"
            onClick={goBack}
            aria-label={t('Back')}
            className="w-[36px] h-[36px] -ml-[4px] flex items-center justify-center shrink-0 active:opacity-70"
          >
            <BrandIcon name="chevron-left" size={24} color="#1A1A1A" />
          </button>

          <h1 className="flex-1 text-center text-[16px] leading-[24px] font-bold app-nav-title text-heading truncate">
            {isTc ? '優惠券適用商品' : 'Coupon Eligible Items'}
          </h1>

          <button
            type="button"
            onClick={() => navigate('cart')}
            aria-label={t('Cart')}
            data-cart-target="true"
            className="relative w-[36px] h-[36px] flex items-center justify-center shrink-0 active:opacity-75"
          >
            <BrandIcon name="tab-cart" size={24} color="#1A1A1A" />
            <CartCountBadge
              count={cartCount}
              className="absolute -top-[1px] -right-[1px]"
            />
          </button>
        </div>
      </header>

      {/* Top Horizontal Notched Coupon Ticket (WE: PaymentSuccess SVG; MP: strict 0px sharp notched card) */}
      <section className="px-[16px] pt-[12px] pb-[8px]">
        <div
          className="relative w-full h-[106px] flex items-center"
          style={
            isMp
              ? {
                  filter:
                    'drop-shadow(0 2px 8px rgba(0, 0, 0, 0.07)) drop-shadow(0 0 0.75px rgba(0, 0, 0, 0.08))',
                }
              : undefined
          }
        >
          {isMp ? (
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-white pointer-events-none"
              style={{
                WebkitMaskImage:
                  'radial-gradient(circle 6px at 115px 0px, transparent 5.6px, #000 6px), radial-gradient(circle 6px at 115px 100%, transparent 5.6px, #000 6px)',
                WebkitMaskComposite: 'source-in',
                maskImage:
                  'radial-gradient(circle 6px at 115px 0px, transparent 5.6px, #000 6px), radial-gradient(circle 6px at 115px 100%, transparent 5.6px, #000 6px)',
                maskComposite: 'intersect',
              }}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="-rotate-90 w-[106px] h-[361px] relative shrink-0">
                <div className="absolute inset-[-2.32%_-11.29%_-4.64%_-11.29%]">
                  <img
                    src={CHECKOUT_ASSETS.couponTicketBg}
                    alt=""
                    className="block w-full h-full max-w-none"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="relative z-10 w-[115px] shrink-0 flex flex-col items-center justify-center text-center px-2">
            <span
              className="text-[28px] leading-[36px] font-bold font-price tabular-nums"
              style={{ color: 'var(--color-price-current)' }}
            >
              &#36;{coupon.amount}
            </span>
            <span className="text-[12px] leading-[16px] font-normal text-[#3D3D3D] whitespace-nowrap">
              {couponConditionText}
            </span>
          </div>

          <div className="relative z-10 h-[84px] w-[1px] border-l border-dashed border-default shrink-0" />

          <div className="relative z-10 flex-1 min-w-0 px-[14px] flex flex-col gap-[3px]">
            <p className="text-[15px] leading-[22px] font-bold text-[#1A1A1A] truncate pr-[62px]">
              {couponTitle}
            </p>
            <p className="text-[12px] leading-[16px] font-normal text-[#3D3D3D] line-clamp-1">
              {t(coupon.condition)}
            </p>
            <p className="text-[11px] leading-[14px] text-[#858585] truncate">
              {isTc
                ? coupon.validPeriodTc ?? '有效至 2026年12月31日'
                : coupon.validPeriod ?? 'Valid until 31 Dec 26'}
            </p>
          </div>

          <div
            className={`absolute top-0 right-0 z-10 px-[8px] py-[4px] bg-[#FFFCF4] text-[#806800] ${
              isMp ? 'rounded-none' : 'rounded-bl-[12px] rounded-tr-[12px]'
            }`}
          >
            <span className="text-[11px] leading-[14px] font-medium whitespace-nowrap">
              {isTc ? '立即適用' : 'Ready to use'}
            </span>
          </div>
        </div>
      </section>

      {/* Eligible Products Waterfall List */}
      <section className="px-[8px] pt-[6px]">
        <div className="px-[4px] pb-[8px] flex items-center justify-between">
          <h2 className="text-[15px] leading-[22px] font-bold font-heading text-heading">
            {isTc ? '適用商品' : 'Applicable Products'}
          </h2>
          <span className="text-[12px] leading-[16px] text-[#666666]">
            {isTc
              ? `買滿 $${coupon.minSpend} 即減 $${coupon.amount}`
              : `Spend $${coupon.minSpend} to save $${coupon.amount}`}
          </span>
        </div>

        <div className="flex gap-[8px] items-start">
          <div className="flex-1 min-w-0 flex flex-col gap-[8px]">
            {leftItems.map((p, idx) => (
              <ProductCard
                key={`cp-l-${p.id}-${idx}`}
                product={p}
                variant="waterfall"
              />
            ))}
          </div>
          <div className="flex-1 min-w-0 flex flex-col gap-[8px]">
            {rightItems.map((p, idx) => (
              <ProductCard
                key={`cp-r-${p.id}-${idx}`}
                product={p}
                variant="waterfall"
              />
            ))}
          </div>
        </div>
      </section>

      {/* Bottom Compact Threshold Bar */}
      <div className="app-fixed-bar bottom-0 z-30 shadow-[0_-2px_8px_rgba(0,0,0,0.08)]">
        <ThresholdProgressBar
          variant="compact"
          onClick={() => navigate('smart-tips')}
        />
      </div>
    </div>
  );
};
