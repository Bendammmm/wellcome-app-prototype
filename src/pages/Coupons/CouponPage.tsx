import React, { useMemo, useState } from 'react';
import { BottomSheetDrawer } from '../../components/shared/BottomSheetDrawer';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { EXPIRED_COUPONS } from '../../data/catalog';
import { useI18n } from '../../i18n/mpTc';
import {
  computePricingSummary,
  evaluateCouponUsability,
  useAppStore,
} from '../../store/useAppStore';
import { useEffectiveTheme } from '../../theme/themeConfig';
import type { Coupon } from '../../types';
import {
  CouponTicketCard,
  type CouponCardMode,
  type CouponCardStatus,
} from './CouponTicketCard';

export interface CouponPageProps {
  mode: CouponCardMode; // 'account' | 'select' | 'expired'
}

/**
 * 1:1 Figma Secondary Coupon Pages (`qyeqWHWP73QRPYG6YQrR1d` -> Section `11413:175492`):
 * - `mode="account"` (`11413:176366` `Coupon-My account`): entered from `Me` -> `Coupon`.
 *   Renders `NavigationBar` (`Coupon` + `Usage Rules`), `Input / Promo Code` bar,
 *   active claimed coupons with `88x24` `Use` buttons, and `No more vouchers | View expired voucher`.
 * - `mode="select"` (`11413:176377` `Coupon-Checkout`): entered from BOTH `Cart -> Price Breakdown -> Coupon`
 *   AND `Checkout -> Coupon`. Renders `NavigationBar`, `Input / Promo Code` bar,
 *   usable coupons first (with `24x24` circular `Checkbox`), unusable coupons below (`Status=Unusable`
 *   with disabled checkbox + `#F7F7F7` `Unusable:` reason strip), and `View expired voucher`.
 * - `mode="expired"` (`11413:176388` `Coupon-My account- Expired`): entered from `View expired voucher`.
 *   Renders `NavigationBar` (`Expired`, no right button), no promo input bar, and expired coupons
 *   with top-right `opacity-30` `EXPIRED` circular watermark stamp.
 */
export const CouponPage: React.FC<CouponPageProps> = ({ mode }) => {
  const goBack = useAppStore((s) => s.goBack);
  const navigate = useAppStore((s) => s.navigate);
  const coupons = useAppStore((s) => s.coupons);
  const selectedCouponIds = useAppStore((s) => s.selectedCouponIds);
  const toggleSelectCoupon = useAppStore((s) => s.toggleSelectCoupon);
  const redeemPromoCouponCode = useAppStore((s) => s.redeemPromoCouponCode);
  const cartItems = useAppStore((s) => s.cartItems);
  const fulfillmentMode = useAppStore((s) => s.fulfillmentMode);
  const promoCodeDiscount = useAppStore((s) => s.promoCodeDiscount);
  const showToast = useAppStore((s) => s.showToast);

  const t = useEffectiveTheme();
  const { isTc, t: i18n } = useI18n();

  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [rulesDrawerOpen, setRulesDrawerOpen] = useState(false);

  const mainItems = useMemo(
    () => cartItems.filter((item) => item.section === 'main'),
    [cartItems]
  );

  const mainPricing = useMemo(
    () =>
      computePricingSummary(
        mainItems,
        fulfillmentMode,
        promoCodeDiscount,
        coupons,
        selectedCouponIds
      ),
    [mainItems, fulfillmentMode, promoCodeDiscount, coupons, selectedCouponIds]
  );

  const activeWalletCoupons = useMemo(
    () => coupons.filter((c) => c.claimed && !c.expired),
    [coupons]
  );

  const expiredCouponsList = useMemo(() => {
    const fromStore = coupons.filter((c) => c.expired);
    const seen = new Set(fromStore.map((c) => c.id));
    return [
      ...fromStore,
      ...EXPIRED_COUPONS.filter((c) => !seen.has(c.id)),
    ];
  }, [coupons]);

  const evaluatedSelectRows = useMemo(() => {
    const rows = activeWalletCoupons.map((coupon) => {
      const check = evaluateCouponUsability(
        coupon,
        mainPricing.subtotalAfterPromo,
        fulfillmentMode
      );
      const isSelected = check.usable && selectedCouponIds.includes(coupon.id);
      const status: CouponCardStatus = !check.usable
        ? 'unusable'
        : isSelected
          ? 'selected'
          : 'default';
      return {
        coupon,
        usable: check.usable,
        status,
        reason: isTc ? check.reasonTc : check.reasonEn,
      };
    });
    // Sort usable coupons above unusable coupons matching Figma `11413:176377`
    return [
      ...rows.filter((r) => r.usable),
      ...rows.filter((r) => !r.usable),
    ];
  }, [
    activeWalletCoupons,
    mainPricing.subtotalAfterPromo,
    fulfillmentMode,
    selectedCouponIds,
    isTc,
  ]);

  const handleScanPromo = () => {
    const demoScanCode = 'SAVE40';
    setPromoCodeInput(demoScanCode);
    showToast(
      isTc
        ? `已掃描優惠碼：${demoScanCode}（點擊套用即可兌換）`
        : `Scanned promo code: ${demoScanCode} (tap Apply to redeem)`
    );
  };

  const handleApplyCode = () => {
    const trimmed = promoCodeInput.trim();
    if (!trimmed) return;
    if (redeemPromoCouponCode(trimmed, mode === 'select')) {
      setPromoCodeInput('');
    }
  };

  const handleUseFromAccount = (coupon: Coupon) => {
    const channels =
      coupon.channels && coupon.channels.length > 0
        ? coupon.channels
        : ['online'];
    const isInstoreOnly = channels.length === 1 && channels[0] === 'instore';

    if (isInstoreOnly) {
      navigate('yuu-id');
      return;
    }

    const check = evaluateCouponUsability(
      coupon,
      mainPricing.subtotalAfterPromo,
      fulfillmentMode
    );

    if (check.usable) {
      if (!selectedCouponIds.includes(coupon.id)) {
        toggleSelectCoupon(coupon.id);
      }
      showToast(
        isTc
          ? `已選取 -$${coupon.amount} 優惠券，可於購物車結帳使用`
          : `-$${coupon.amount} eCoupon selected for your cart`
      );
      navigate('cart');
      return;
    }

    if (cartItems.length === 0) {
      showToast(
        isTc
          ? `買滿 $${coupon.minSpend} 即可使用 -$${coupon.amount} 電子優惠券`
          : `Shop $${coupon.minSpend}+ to enjoy -$${coupon.amount} off`
      );
      navigate('home');
    } else {
      const shortfall = Math.max(
        0,
        coupon.minSpend - mainPricing.subtotalAfterPromo
      ).toFixed(2);
      showToast(
        isTc
          ? `再買 $${shortfall} 即可使用 -$${coupon.amount} 電子優惠券`
          : `Add $${shortfall} more to unlock -$${coupon.amount} eCoupon`
      );
      navigate('smart-tips');
    }
  };

  const headerTitle =
    mode === 'expired'
      ? isTc
        ? '已過期'
        : 'Expired'
      : isTc
        ? '優惠券'
        : 'Coupon';

  const usageRules = isTc
    ? [
        {
          title: '1. 適用門檻與計算基準',
          body: '優惠券最低消費門檻以扣除多件折及組合優惠後之「貨品折實淨額」計算，不包括送貨運費及膠袋/包裝處理費。',
        },
        {
          title: '2. 優惠券疊加規則',
          body: '每張訂單預設可使用 1 張標準電子優惠券；標有「可與其他優惠券同時使用」之專屬疊加券可與標準優惠券同單共用。',
        },
        {
          title: '3. 適用渠道（網購 / 門市）',
          body: '請留意券面標示之「✓ 網購」或「✓ 門市」。門市使用時只需於收銀處出示已連結之 yuuID 二維碼即可核銷。',
        },
        {
          title: '4. 退貨、取消及有效期',
          body: '優惠券不設找贖亦不可兌換現金。如整張訂單取消且優惠券仍在有效期內，系統將於 24 小時內自動退回帳戶；逾期未用恕不補發。',
        },
      ]
    : [
        {
          title: '1. Minimum Spend Calculation',
          body: 'Minimum spend thresholds apply to the net merchandise subtotal after multi-buy and bundle promotions, excluding delivery fees and packaging handling charges.',
        },
        {
          title: '2. Combining Coupons',
          body: 'Up to 1 standard eCoupon may be applied per order. Coupons tagged "Can be combined with other coupon" can stack alongside a standard eCoupon in the same order.',
        },
        {
          title: '3. Eligible Channels (Online / In-store)',
          body: 'Check the "✓ Online" and "✓ In-store" indicators on each ticket. For in-store purchases, simply scan your linked yuu ID QR code at checkout.',
        },
        {
          title: '4. Refunds, Cancellations & Validity',
          body: 'eCoupons are non-exchangeable for cash and no change is given. If an order is cancelled in full before the expiry date, the eCoupon returns to your account within 24 hours.',
        },
      ];

  return (
    <div
      className="min-h-dvh pb-[36px]"
      style={{ backgroundColor: t.canvasBg }}
    >
      {/* M1: Sticky White NavigationBar (`11163:81242` / `11163:81236`) */}
      <header
        className={`sticky top-0 z-30 bg-card pt-[env(safe-area-inset-top)] ${
          mode === 'expired' ? 'border-b border-subtle' : ''
        }`}
      >
        <div className="relative h-[48px] px-[12px] flex items-center justify-between">
          <button
            type="button"
            onClick={goBack}
            aria-label={i18n('Back')}
            className="w-[32px] h-[32px] flex items-center justify-center shrink-0 active:opacity-70"
          >
            <BrandIcon name="chevron-left" size={24} color="#1A1A1A" />
          </button>

          <h1 className="absolute left-1/2 -translate-x-1/2 max-w-[54%] truncate text-center text-[16px] leading-[24px] font-bold font-sans app-nav-title text-[#1A1A1A]">
            {headerTitle}
          </h1>

          {mode !== 'expired' ? (
            <button
              type="button"
              onClick={() => setRulesDrawerOpen(true)}
              className="h-[40px] px-[4px] inline-flex items-center justify-center text-[14px] leading-[20px] font-semibold text-[#666666] shrink-0 active:opacity-70"
            >
              {isTc ? '使用規則' : 'Usage Rules'}
            </button>
          ) : (
            <div className="w-[32px] h-[32px] shrink-0" />
          )}
        </div>
      </header>

      {/* M2: Promo Code Redemption Bar (`Input / Promo Code` `11408:97723` — hidden on Expired) */}
      {mode !== 'expired' && (
        <section className="relative z-20 bg-card px-[16px] py-[12px] shadow-[0_2px_4px_0_rgba(0,0,0,0.08)]">
          <div
            className={`h-[40px] px-[12px] flex items-center gap-[8px] bg-card border border-[#E0E0E0] focus-within:border-[var(--color-brand-primary)] transition-colors ${
              t.isMp ? 'rounded-none' : 'rounded-[8px]'
            }`}
          >
            <input
              type="text"
              value={promoCodeInput}
              onChange={(e) => setPromoCodeInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleApplyCode();
              }}
              placeholder={
                isTc ? '輸入付款優惠碼' : 'Enter payment promo code'
              }
              className="flex-1 min-w-0 bg-transparent outline-none text-[14px] leading-[20px] text-[#1A1A1A] placeholder:text-[#858585]"
            />

            {promoCodeInput.length > 0 && (
              <button
                type="button"
                aria-label={i18n('Clear')}
                onClick={() => setPromoCodeInput('')}
                className="w-[18px] h-[18px] rounded-full bg-[#E5E5E5] flex items-center justify-center shrink-0 active:opacity-75"
              >
                <BrandIcon name="close" size={11} color="#3D3D3D" />
              </button>
            )}

            <button
              type="button"
              onClick={handleScanPromo}
              aria-label={isTc ? '掃描優惠碼' : 'Scan promo code'}
              className="w-[32px] h-[32px] flex items-center justify-center shrink-0 active:opacity-70"
            >
              <BrandIcon name="qr-scan" size={24} color="#1A1A1A" />
            </button>

            <button
              type="button"
              disabled={!promoCodeInput.trim()}
              onClick={handleApplyCode}
              className={`h-[24px] shrink-0 inline-flex items-center justify-center text-[12px] leading-[16px] font-semibold transition-colors ${
                promoCodeInput.trim()
                  ? 'text-brand cursor-pointer active:opacity-75'
                  : 'text-[#A8A8A8] cursor-not-allowed'
              }`}
            >
              {isTc ? '套用' : 'Apply'}
            </button>
          </div>
        </section>
      )}

      {/* M3: Coupon Card List (`px-16 py-12 gap-12`) */}
      <div className="px-[16px] py-[12px] flex flex-col gap-[12px]">
        {mode === 'account' &&
          (activeWalletCoupons.length > 0 ? (
            activeWalletCoupons.map((coupon) => (
              <CouponTicketCard
                key={coupon.id}
                coupon={coupon}
                mode="account"
                status="default"
                onUseCoupon={handleUseFromAccount}
              />
            ))
          ) : (
            <div className="py-[48px] text-center space-y-[8px]">
              <p className="text-[15px] leading-[22px] font-bold text-[#1A1A1A]">
                {isTc ? '暫時未有已領取的優惠券' : 'There are no Coupons yet'}
              </p>
              <p className="text-[12px] leading-[18px] text-[#666666]">
                {isTc
                  ? '於首頁領取或上方輸入優惠碼兌換後，即可在此查看及使用'
                  : 'Claim coupons on Home or redeem a promo code above'}
              </p>
            </div>
          ))}

        {mode === 'select' &&
          (evaluatedSelectRows.length > 0 ? (
            evaluatedSelectRows.map((row) => (
              <CouponTicketCard
                key={row.coupon.id}
                coupon={row.coupon}
                mode="select"
                status={row.status}
                unusableReason={row.reason}
                onToggleSelect={toggleSelectCoupon}
              />
            ))
          ) : (
            <div className="py-[48px] text-center space-y-[8px]">
              <p className="text-[15px] leading-[22px] font-bold text-[#1A1A1A]">
                {isTc ? '暫時沒有可用優惠券' : 'No coupons in your wallet yet'}
              </p>
              <p className="text-[12px] leading-[18px] text-[#666666]">
                {isTc
                  ? '可於上方輸入付款優惠碼即時兌換抵扣'
                  : 'Enter a payment promo code above to redeem and apply'}
              </p>
            </div>
          ))}

        {mode === 'expired' &&
          expiredCouponsList.map((coupon) => (
            <CouponTicketCard
              key={coupon.id}
              coupon={coupon}
              mode="expired"
              status="expired"
            />
          ))}

        {/* M4: Bottom Footer Row (`No more vouchers | View expired voucher`) */}
        {mode !== 'expired' && (
          <div className="py-[8px] flex items-center justify-center gap-[8px] text-[12px] leading-[16px]">
            <span className="text-[#969696]">
              {isTc ? '沒有更多優惠券' : 'No more vouchers'}
            </span>
            <button
              type="button"
              onClick={() => navigate('coupon-expired')}
              className="text-brand active:opacity-75 transition-opacity"
            >
              {isTc ? '查看已過期優惠券' : 'View expired voucher'}
            </button>
          </div>
        )}
      </div>

      {/* Usage Rules BottomSheetDrawer */}
      <BottomSheetDrawer
        open={rulesDrawerOpen}
        onClose={() => setRulesDrawerOpen(false)}
        title={isTc ? '使用規則' : 'Usage Rules'}
        footer={
          <button
            type="button"
            onClick={() => setRulesDrawerOpen(false)}
            className="w-full h-[48px] rounded-btn bg-brand text-on-brand text-[16px] leading-[24px] font-bold active:opacity-90 transition-opacity"
          >
            {isTc ? '知道了' : 'Got it'}
          </button>
        }
      >
        <div className="p-[16px] space-y-[14px]">
          {usageRules.map((rule) => (
            <div key={rule.title} className="space-y-[4px]">
              <h4 className="text-[14px] leading-[20px] font-bold text-[#1A1A1A]">
                {rule.title}
              </h4>
              <p className="text-[13px] leading-[19px] text-[#666666]">
                {rule.body}
              </p>
            </div>
          ))}
        </div>
      </BottomSheetDrawer>
    </div>
  );
};
