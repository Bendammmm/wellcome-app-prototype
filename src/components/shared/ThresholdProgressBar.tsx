import React from 'react';
import { computePricingSummary, useAppStore } from '../../store/useAppStore';
import { useI18n } from '../../i18n/mpTc';
import { BrandIcon } from './BrandIcon';

export interface ThresholdProgressBarProps {
  variant?: 'compact' | 'expanded';
  /** Controls compact right-side CTA: defaults to auto-switching to 'get-coupon' when an eligible spend coupon is unclaimed */
  actionMode?: 'add-more' | 'get-coupon' | 'none';
  /** Optional target coupon ID when claiming via "Get Coupon" */
  couponId?: string;
  onGetCoupon?: (couponId?: string) => void;
  onClick?: () => void;
  className?: string;
}

/**
 * 1:1 implementation of Wellcome Component Library `▤ Add more` (`2014:13914`):
 * - `compact`: 24x24 circular cart badge + 2-row right stack (`gap-[4px]`):
 *   - Upper row: `12px/16px` status message (2-line allowed on State 4 max reward) + right `.buttonlink` (`"Add more >"` or in-place `"Get Coupon"` capsule).
 *   - Lower row (hidden when State 4 max reward reached): full-width `4px` progress track + `6x6` nodes at `25% / 62.5% / 100%`.
 * - `expanded` (Smart Tips header card): `p-[12px]`, WE `#FFF2EB` rounded-8px borderless vs MP `#FFFFFF` 0px `1px #E0E0E0` border,
 *   32x32 icon + `14px/20px` message, `1px` divider, and vertically aligned `$200/$500/$800` + `8px` track (`12x12` check dots) + benefit labels.
 */
export const ThresholdProgressBar: React.FC<ThresholdProgressBarProps> = ({
  variant = 'compact',
  actionMode,
  couponId,
  onGetCoupon,
  onClick,
  className = '',
}) => {
  const cartItems = useAppStore((s) => s.cartItems);
  const fulfillmentMode = useAppStore((s) => s.fulfillmentMode);
  const promoCodeDiscount = useAppStore((s) => s.promoCodeDiscount);
  const coupons = useAppStore((s) => s.coupons);
  const claimCoupon = useAppStore((s) => s.claimCoupon);
  const showToast = useAppStore((s) => s.showToast);
  const { isMp, isTc, t } = useI18n();

  const pricing = computePricingSummary(
    cartItems,
    fulfillmentMode,
    promoCodeDiscount
  );
  const {
    config,
    subtotalAfterPromo,
    meetsMinimum,
    hasFreeDelivery,
    hasMaxReward,
    progressPercent,
  } = pricing;

  const isDelivery = fulfillmentMode === 'delivery';
  const modeLabel = isDelivery ? 'delivery' : 'pick-up';
  const freeLabel = isDelivery ? 'Free Delivery' : 'Free Pick-up';
  const startLabel = isDelivery ? 'Start delivery' : 'Start pick-up';

  const toMin = Math.max(0, Math.ceil(config.minOrder - subtotalAfterPromo));
  const toFree = Math.max(0, Math.ceil(config.freeFeeAt - subtotalAfterPromo));
  const toMax = Math.max(0, Math.ceil(config.bonusRewardAt - subtotalAfterPromo));

  const accentTextColor = 'var(--color-threshold-accent)';
  const barColor = 'var(--color-threshold-bar)'; // WE #FF5800 | MP Baseline #155D2D | MP New #28443C
  const bgColor = 'var(--color-threshold-bg)';
  const borderColor = 'var(--color-threshold-border)';
  const iconColor = 'var(--color-threshold-icon)';

  const eligibleCoupon = !hasFreeDelivery
    ? undefined
    : couponId
      ? coupons.find((c) => c.id === couponId && !c.claimed)
      : coupons.find(
          (c) => !c.claimed && subtotalAfterPromo > 0 && subtotalAfterPromo >= c.minSpend
        );

  const resolvedActionMode: 'add-more' | 'get-coupon' | 'none' =
    actionMode ??
    (eligibleCoupon
      ? 'get-coupon'
      : hasMaxReward && !onClick
        ? 'none'
        : 'add-more');

  const handleClaimCoupon = (e: React.MouseEvent) => {
    e.stopPropagation();
    const target = eligibleCoupon ?? coupons.find((c) => !c.claimed);
    if (onGetCoupon) {
      onGetCoupon(target?.id ?? couponId);
      return;
    }
    if (target) {
      claimCoupon(target.id);
    } else {
      showToast(isTc ? '優惠券已存入你的帳戶' : 'Coupon saved to your wallet');
    }
  };

  const renderMessage = () => {
    if (isTc) {
      const tcMode = isDelivery ? '送貨' : '自取';
      if (!meetsMinimum) {
        return (
          <>
            再買{' '}
            <span className="font-bold" style={{ color: accentTextColor }}>
              &#36;{toMin}
            </span>{' '}
            即可{isDelivery ? '起送' : '起取'}
          </>
        );
      }
      if (!hasFreeDelivery) {
        return (
          <>
            可享{tcMode}服務，再買{' '}
            <span className="font-bold" style={{ color: accentTextColor }}>
              &#36;{toFree}
            </span>{' '}
            即享免運費
          </>
        );
      }
      if (!hasMaxReward) {
        return (
          <>
            已享免運費，再買{' '}
            <span className="font-bold" style={{ color: accentTextColor }}>
              &#36;{toMax}
            </span>{' '}
            即享 88 折
          </>
        );
      }
      return <>已達最高獎賞，盡享所有優惠！</>;
    }

    if (!meetsMinimum) {
      return (
        <>
          <span className="font-bold" style={{ color: accentTextColor }}>
            &#36;{toMin}
          </span>{' '}
          more to start {modeLabel}
        </>
      );
    }
    if (!hasFreeDelivery) {
      return (
        <>
          {isDelivery ? 'Delivery' : 'Pick-up'} available. Add{' '}
          <span className="font-bold" style={{ color: accentTextColor }}>
            &#36;{toFree}
          </span>{' '}
          for free {modeLabel}
        </>
      );
    }
    if (!hasMaxReward) {
      return (
        <>
          {freeLabel} earned! Add{' '}
          <span className="font-bold" style={{ color: accentTextColor }}>
            &#36;{toMax}
          </span>{' '}
          for 12% off
        </>
      );
    }
    return <>Maximum rewards reached. Enjoy all your benefits</>;
  };

  if (variant === 'expanded') {
    const milestones = [
      {
        key: 'min',
        posClass: 'left-[25%] -translate-x-1/2 text-center',
        nodePosClass: 'left-[25%] -translate-x-1/2',
        amount: config.minOrder,
        label: t(startLabel),
        reached: meetsMinimum,
      },
      {
        key: 'free',
        posClass: 'left-[62.5%] -translate-x-1/2 text-center',
        nodePosClass: 'left-[62.5%] -translate-x-1/2',
        amount: config.freeFeeAt,
        label: t(freeLabel),
        reached: hasFreeDelivery,
      },
      {
        key: 'max',
        posClass: 'right-0 text-right',
        nodePosClass: 'right-0',
        amount: config.bonusRewardAt,
        label: t('12% off'),
        reached: hasMaxReward,
      },
    ];

    return (
      <div
        className={`rounded-card p-[12px] ${
          isMp ? 'border border-[#E0E0E0]' : 'border-0'
        } ${className}`}
        style={{ backgroundColor: bgColor }}
      >
        {/* Upper message row */}
        <div className="flex items-center gap-[10px]">
          <div
            className="w-[32px] h-[32px] rounded-full flex items-center justify-center shrink-0"
            style={{ backgroundColor: barColor }}
          >
            <BrandIcon name="addmore-cart" size={18} color={iconColor} />
          </div>
          <p className="text-[14px] leading-[20px] text-[var(--color-addmore-message)] font-normal flex-1 min-w-0">
            {renderMessage()}
          </p>
        </div>

        {/* 1px horizontal divider */}
        <div
          className="h-[1px] my-[10px]"
          style={{
            backgroundColor: isMp ? '#E0E0E0' : 'rgba(0, 0, 0, 0.08)',
          }}
        />

        {/* Lower .progressBar detail with vertically aligned 25% / 62.5% / 100% milestones */}
        <div className="px-[2px]">
          {/* Row 1: Dollar thresholds above track */}
          <div className="relative h-[14px] w-full mb-[6px]">
            {milestones.map((m) => (
              <span
                key={m.key}
                className={`absolute top-0 ${m.posClass} text-[10px] leading-[14px] font-medium text-[#3D3D3D] whitespace-nowrap tabular-nums`}
              >
                &#36;{m.amount}
              </span>
            ))}
          </div>

          {/* Row 2: 8px progress track with 12x12 check dots */}
          <div className="relative h-[8px] w-full rounded-full bg-[var(--color-addmore-track)]">
            <div
              className="absolute left-0 top-0 bottom-0 rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%`, backgroundColor: barColor }}
            />
            {milestones.map((m) => (
              <span
                key={m.key}
                style={{
                  backgroundColor: m.reached ? barColor : '#FFFFFF',
                  borderColor: m.reached ? '#FFFFFF' : '#C7C7C7',
                }}
                className={`absolute top-1/2 -translate-y-1/2 ${m.nodePosClass} w-[12px] h-[12px] rounded-full flex items-center justify-center border transition-colors`}
              >
                {m.reached && <BrandIcon name="check" size={8} color="#FFFFFF" />}
              </span>
            ))}
          </div>

          {/* Row 3: Benefit labels below track (WE reached: #FF5800, MP New reached: #28443C, unreached: #858585) */}
          <div className="relative h-[14px] w-full mt-[6px]">
            {milestones.map((m) => (
              <span
                key={m.key}
                className={`absolute top-0 ${m.posClass} text-[10px] leading-[14px] whitespace-nowrap ${
                  m.reached ? 'font-medium' : 'font-normal'
                }`}
                style={{ color: m.reached ? barColor : '#858585' }}
              >
                {m.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`w-full px-[12px] py-[8px] flex items-center gap-[8px] text-left transition-colors ${className}`}
      style={{
        backgroundColor: bgColor,
        borderTop: isMp ? `1px solid ${borderColor}` : undefined,
      }}
    >
      {/* Left 24x24 circular addmore-cart badge */}
      <div
        onClick={onClick}
        className={`w-[24px] h-[24px] rounded-full flex items-center justify-center shrink-0 ${
          onClick ? 'cursor-pointer' : ''
        }`}
        style={{ backgroundColor: barColor }}
      >
        <BrandIcon name="addmore-cart" size={14} color={iconColor} />
      </div>

      {/* Right vertical 2-layer stack (gap-4px) */}
      <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
        {/* Upper layer: message + sibling action button/link (zero nested ARIA buttons) */}
        <div className="flex items-center justify-between gap-[6px] min-w-0">
          {onClick ? (
            <button
              type="button"
              onClick={onClick}
              className="flex-1 min-w-0 flex items-center justify-between gap-[6px] text-left active:opacity-80"
            >
              <span
                className={`text-[12px] leading-[16px] text-[var(--color-addmore-message)] flex-1 min-w-0 ${
                  hasMaxReward ? 'line-clamp-2 whitespace-normal' : 'truncate'
                }`}
              >
                {renderMessage()}
              </span>
              {resolvedActionMode === 'add-more' && (
                <span
                  className="inline-flex items-center gap-[1px] text-[10px] leading-[14px] font-medium whitespace-nowrap shrink-0"
                  style={{ color: 'var(--color-brand-primary)' }}
                >
                  <span>{isTc ? '去湊單' : 'Add more'}</span>
                  <BrandIcon
                    name="chevron-right"
                    size={12}
                    color="var(--color-brand-primary)"
                  />
                </span>
              )}
            </button>
          ) : (
            <>
              <p
                className={`text-[12px] leading-[16px] text-[var(--color-addmore-message)] flex-1 min-w-0 ${
                  hasMaxReward ? 'line-clamp-2 whitespace-normal' : 'truncate'
                }`}
              >
                {renderMessage()}
              </p>
              {resolvedActionMode === 'add-more' && (
                <span
                  className="inline-flex items-center gap-[1px] text-[10px] leading-[14px] font-medium whitespace-nowrap shrink-0"
                  style={{ color: 'var(--color-brand-primary)' }}
                >
                  <span>{isTc ? '去湊單' : 'Add more'}</span>
                  <BrandIcon
                    name="chevron-right"
                    size={12}
                    color="var(--color-brand-primary)"
                  />
                </span>
              )}
            </>
          )}

          {resolvedActionMode === 'get-coupon' && (
            <button
              type="button"
              onClick={handleClaimCoupon}
              className="h-[20px] px-[8px] rounded-full text-[10px] leading-[14px] font-medium inline-flex items-center justify-center whitespace-nowrap shrink-0 active:opacity-85 transition-opacity"
              style={{
                backgroundColor: 'var(--color-brand-primary)',
                color: 'var(--color-brand-on-primary)',
              }}
            >
              {isTc ? '領取優惠券' : 'Get Coupon'}
            </button>
          )}
        </div>

        {/* Lower layer: full-width 4px progress bar + 6x6 nodes at 25% / 62.5% / 100% (hidden on State 4 max reward) */}
        {!hasMaxReward && (
          <div className="pr-[3px] w-full">
            <div className="relative h-[4px] w-full rounded-full bg-[var(--color-addmore-track)]">
              <div
                className="absolute left-0 top-0 bottom-0 rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%`, backgroundColor: barColor }}
              />
              {[
                { pos: 25, reached: meetsMinimum },
                { pos: 62.5, reached: hasFreeDelivery },
                { pos: 100, reached: hasMaxReward },
              ].map((node, idx) => (
                <span
                  key={idx}
                  style={{
                    left: `${node.pos}%`,
                    backgroundColor: node.reached ? barColor : '#FFFFFF',
                    borderColor: node.reached ? '#FFFFFF' : '#BDBDBD',
                  }}
                  className="-translate-x-1/2 -translate-y-1/2 top-1/2 absolute w-[6px] h-[6px] rounded-full border"
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
