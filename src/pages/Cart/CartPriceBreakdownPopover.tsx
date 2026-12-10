import React from 'react';
import { ASSETS } from '../../data/catalog';
import type { PricingSummary } from '../../store/useAppStore';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { PriceBlock } from '../../components/shared/PriceBlock';

interface CartPriceBreakdownPopoverProps {
  open: boolean;
  pricing: PricingSummary;
  isDelivery: boolean;
  isMp: boolean;
  isMpOpt1: boolean;
  isTc: boolean;
  appliedPromoCode: string | null;
  selectedCouponsCount: number;
  availableCouponsCount: number;
  onOpenCouponDrawer: () => void;
}

/**
 * 1:1 Figma Anchored Price Breakdown Popover (`WE 1844:160847` & `MP 11216:417315`):
 * - Anchored directly ABOVE the sticky `Cart button` checkout bar (`absolute bottom-full inset-x-0`),
 *   so `[All] [Total: $X.XX ^] [Check out (N)]` stays 100% uncovered, visible, and clickable.
 * - No redundant modal header bar; uses dashed dividers inside.
 * - Displays Items Subtotal, Multi-buy / Promotion Discount, Delivery Fee, Packaging Handling Fee,
 *   interactive Coupon (`>`) row, right-aligned `Total: $X.XX` + `Total Saved`, and Estimated reward
 *   (`yuu Points` + `Stamps` checkmark badge).
 */
export const CartPriceBreakdownPopover: React.FC<CartPriceBreakdownPopoverProps> = ({
  open,
  pricing,
  isDelivery,
  isMp,
  isMpOpt1,
  isTc,
  appliedPromoCode,
  selectedCouponsCount,
  availableCouponsCount,
  onOpenCouponDrawer,
}) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-label={isTc ? '價格明細' : 'Price breakdown'}
      style={{
        borderTopLeftRadius: 'var(--radius-sheet)',
        borderTopRightRadius: 'var(--radius-sheet)',
      }}
      className="absolute bottom-full inset-x-0 z-40 bg-card border-t border-b border-[var(--color-border-subtle)] px-[16px] pt-[16px] pb-[14px] shadow-[0_-8px_24px_rgba(0,0,0,0.12)] animate-fade-in"
    >
      {/* Line items breakdown */}
      <div className="space-y-[8px] text-[13px] leading-[20px]">
        <div className="flex items-center justify-between gap-[8px]">
          <span className="inline-flex items-center gap-[4px] text-[#3D3D3D]">
            <span>{isTc ? '商品小計' : 'Items Subtotal'}</span>
            <BrandIcon name="info" size={14} color="#858585" />
          </span>
          <span className="font-semibold text-[#1A1A1A] tabular-nums">
            &#36;{pricing.rawSubtotal.toFixed(2)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-[8px]">
          <span className="text-[#3D3D3D]">
            {isTc ? '多件及促銷優惠' : 'Multi-buy / Promotion Discount'}
          </span>
          <span
            className="font-semibold tabular-nums"
            style={{
              color:
                pricing.promoDiscount > 0
                  ? 'var(--color-brand-primary)'
                  : '#1A1A1A',
            }}
          >
            {pricing.promoDiscount > 0
              ? `-$${pricing.promoDiscount.toFixed(2)}`
              : '$0.00'}
          </span>
        </div>

        {pricing.tier12Discount > 0 && (
          <div className="flex items-center justify-between gap-[8px]">
            <span className="text-[#3D3D3D]">
              {isTc ? '滿 $800 額外 88 折獎賞' : '12% Order Reward ($800+)'}
            </span>
            <span
              className="font-semibold tabular-nums"
              style={{ color: 'var(--color-brand-primary)' }}
            >
              -&#36;{pricing.tier12Discount.toFixed(2)}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between gap-[8px]">
          <span className="inline-flex items-center gap-[4px] text-[#3D3D3D]">
            <span>
              {isDelivery
                ? isTc
                  ? '送貨運費'
                  : 'Delivery Fee'
                : isTc
                  ? '自取服務費'
                  : 'Pick-up Fee'}
            </span>
            <BrandIcon name="info" size={14} color="#858585" />
          </span>
          <span className="inline-flex items-center gap-[6px] tabular-nums">
            {pricing.freeDeliverySaved > 0 && (
              <span className="text-[12px] text-[#858585] line-through">
                &#36;{pricing.config.baseFee.toFixed(2)}
              </span>
            )}
            <span
              className="font-semibold"
              style={{
                color:
                  pricing.deliveryFee === 0
                    ? 'var(--color-brand-primary)'
                    : '#1A1A1A',
              }}
            >
              {pricing.deliveryFee === 0
                ? isTc
                  ? '免運費'
                  : 'FREE'
                : `$${pricing.deliveryFee.toFixed(2)}`}
            </span>
          </span>
        </div>

        <div className="flex items-center justify-between gap-[8px]">
          <span className="inline-flex items-center gap-[4px] text-[#3D3D3D]">
            <span>{isTc ? '包裝處理費' : 'Packaging Handling Fee'}</span>
            <BrandIcon name="info" size={14} color="#858585" />
          </span>
          <span className="font-semibold text-[#1A1A1A] tabular-nums">
            &#36;{pricing.packagingFee.toFixed(2)}
          </span>
        </div>
      </div>

      {/* Dashed divider */}
      <div className="border-t border-dashed border-[var(--color-border-default)] my-[10px]" />

      {/* Interactive Coupon row with right `>` chevron */}
      <button
        type="button"
        onClick={onOpenCouponDrawer}
        className="w-full flex items-center justify-between gap-[8px] py-[2px] text-[13px] leading-[20px] active:opacity-75"
      >
        <span className="inline-flex items-center gap-[6px] text-[#1A1A1A] font-medium min-w-0">
          <BrandIcon name="ticket" size={16} color="var(--color-brand-primary)" />
          <span>{isTc ? '優惠券' : 'Coupon'}</span>
          {selectedCouponsCount > 0 && (
            <span
              className="px-[6px] py-[1px] rounded-xs-token text-[10px] leading-[14px] font-semibold truncate"
              style={{
                backgroundColor: 'var(--color-brand-tint)',
                color: 'var(--color-brand-primary)',
              }}
            >
              {isTc ? `已選 ${selectedCouponsCount} 張` : `${selectedCouponsCount} selected`}
            </span>
          )}
          {appliedPromoCode && (
            <span
              className="px-[6px] py-[1px] rounded-xs-token text-[10px] leading-[14px] font-semibold truncate"
              style={{
                backgroundColor: 'var(--color-brand-tint)',
                color: 'var(--color-brand-primary)',
              }}
            >
              {appliedPromoCode}
            </span>
          )}
        </span>

        <span className="inline-flex items-center gap-[2px] shrink-0">
          {pricing.couponDiscount > 0 ? (
            <span
              className="font-semibold tabular-nums"
              style={{ color: 'var(--color-brand-primary)' }}
            >
              -&#36;{pricing.couponDiscount.toFixed(2)}
            </span>
          ) : availableCouponsCount > 0 ? (
            <span
              className="text-[12px] font-medium"
              style={{ color: 'var(--color-brand-primary)' }}
            >
              {isTc
                ? `${availableCouponsCount} 張可用`
                : `${availableCouponsCount} available`}
            </span>
          ) : (
            <span className="text-[12px] text-[#858585]">
              {isTc ? '選擇優惠券' : 'Select'}
            </span>
          )}
          <BrandIcon name="chevron-right" size={16} color="#666666" />
        </span>
      </button>

      {/* Dashed divider */}
      <div className="border-t border-dashed border-[var(--color-border-default)] my-[10px]" />

      {/* Right-aligned Total + Total Saved */}
      <div className="flex items-baseline justify-between gap-[8px]">
        <div className="min-w-0">
          {pricing.totalSaved > 0 && (
            <span
              className="inline-flex items-center px-[6px] py-[2px] rounded-xs-token text-[11px] leading-[15px] font-medium tabular-nums"
              style={{
                backgroundColor: 'var(--color-brand-tint)',
                color: 'var(--color-brand-primary)',
              }}
            >
              {isTc
                ? `共省 $${pricing.totalSaved.toFixed(2)}`
                : `Total Saved: $${pricing.totalSaved.toFixed(2)}`}
            </span>
          )}
        </div>

        <div className="inline-flex items-baseline gap-[6px] ml-auto">
          <span
            className={`text-[14px] leading-[20px] font-bold text-[#1A1A1A] ${
              isMp ? 'font-heading' : ''
            }`}
          >
            {isTc ? '合計：' : 'Total:'}
          </span>
          <PriceBlock price={pricing.finalTotal} size="lg" />
        </div>
      </div>

      {/* Dashed divider */}
      <div className="border-t border-dashed border-[var(--color-border-default)] my-[10px]" />

      {/* Estimated reward (yuu Points + Stamps check circle) */}
      <div className="space-y-[6px] text-[12px] leading-[18px]">
        <p className="text-[#666666] font-medium">
          {isTc ? '預計可獲獎賞' : 'Estimated reward'}
        </p>
        <div className="flex items-center justify-between gap-[8px]">
          <span className="inline-flex items-center gap-[6px] text-[#1A1A1A]">
            <img
              src={ASSETS.yuuCoin}
              alt="yuu"
              className="w-[16px] h-[16px] object-contain shrink-0"
            />
            <span>{isTc ? 'yuu 積分' : 'yuu Points'}</span>
          </span>
          <span className="font-semibold text-[#1A1A1A] tabular-nums">
            +{pricing.yuuPoints}
          </span>
        </div>

        <div className="flex items-center justify-between gap-[8px]">
          <span className="inline-flex items-center gap-[6px] text-[#1A1A1A]">
            <span
              className="w-[16px] h-[16px] rounded-full inline-flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--color-brand-primary)' }}
            >
              <BrandIcon
                name="check"
                size={10}
                color={isMpOpt1 ? '#DDB97D' : '#FFFFFF'}
              />
            </span>
            <span className="truncate">
              {isTc
                ? '電子印花獎賞 (Stamps)'
                : 'Tourister CLEVA Collection Stamps'}
            </span>
          </span>
          <span className="font-semibold text-[#1A1A1A] tabular-nums">
            +{pricing.stamps}
          </span>
        </div>
      </div>
    </div>
  );
};
