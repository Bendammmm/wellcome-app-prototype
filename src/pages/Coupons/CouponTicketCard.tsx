import React, { useState } from 'react';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { useI18n } from '../../i18n/mpTc';
import { useEffectiveTheme } from '../../theme/themeConfig';
import type { Coupon } from '../../types';

export type CouponCardMode = 'account' | 'select' | 'expired';
export type CouponCardStatus = 'default' | 'selected' | 'unusable' | 'expired';

export interface CouponTicketCardProps {
  coupon: Coupon;
  mode: CouponCardMode;
  status: CouponCardStatus;
  unusableReason?: string;
  onToggleSelect?: (couponId: string) => void;
  onUseCoupon?: (coupon: Coupon) => void;
}

/**
 * 1:1 Figma `Wellcome Component library -> ▤ Coupon & Voucher -> Coupon (1421:33593)`:
 * - Top Content: 106px Left `Discount` box (`padding: 8px 16px, gap: 4px`) + `flex-1 -ml-[1px]` `Right Content` box
 *   (WE `8px` radius creates natural ticket seam notches; MP `0px` sharp corners).
 * - Bottom `_Description`: tucked `-mt-[8px] pt-[16px]` beneath Top Content with vertically centered
 *   `16x16` `chevron-down-circle` (`EL-b295475a`), collapsible T&C details, and `#F7F7F7` `Unusable:` reason bar (`1421:33376`).
 * - Top-right clipped `EXPIRED` watermark stamp on `mode === 'expired'` (`EL-220716de`: `w=84, h=76, items-end, opacity=0.3` clipping `113.5x113.5` `Coupon Badge` `1908:549`).
 */
export const CouponTicketCard: React.FC<CouponTicketCardProps> = ({
  coupon,
  mode,
  status,
  unusableReason,
  onToggleSelect,
  onUseCoupon,
}) => {
  const t = useEffectiveTheme();
  const { isTc } = useI18n();
  const [expanded, setExpanded] = useState(false);

  const isGrey = status === 'unusable' || status === 'expired';
  const isInteractiveSelect = mode === 'select' && status !== 'unusable';
  const channels =
    coupon.channels && coupon.channels.length > 0 ? coupon.channels : ['online'];
  const isInstoreOnly = channels.length === 1 && channels[0] === 'instore';

  const priceColor = isGrey ? '#A8A8A8' : 'var(--color-price-current)';
  const primaryTextColor = isGrey ? '#A8A8A8' : '#1A1A1A';
  const descriptionTextColor = status === 'unusable' ? '#A8A8A8' : '#666666';

  const titleText = isTc
    ? coupon.titleTc || '電子優惠券'
    : coupon.title || 'eCoupon';
  const validText = isTc
    ? coupon.validPeriodTc || coupon.validPeriod || '2026年11月6日 – 12月31日'
    : coupon.validPeriod || '6 Nov – 31 Dec 26';
  const summaryText = isTc
    ? coupon.descriptionTc ||
      `單一訂單買滿 HK$${coupon.minSpend} 即可使用此電子優惠券，受條款及細則約束。`
    : coupon.description ||
      `E-Coupon for use in a single order over HK$${coupon.minSpend}. Terms and conditions apply.`;
  const detailText = isTc ? coupon.detailTc : coupon.detail;

  const stubRadius = t.isMp ? 'rounded-none' : 'rounded-[8px]';
  const descBottomRadius = t.isMp ? 'rounded-none' : 'rounded-b-[8px]';
  const unusableBottomRadius = t.isMp ? 'rounded-none' : 'rounded-b-[7px]';
  const useBtnRadius = t.isMp ? 'rounded-none' : 'rounded-[4px]';

  return (
    <article className="relative flex flex-col w-full select-none">
      {/* Top Content: Left Discount (106px) + Right Content (-ml-px seam) */}
      <div
        role={isInteractiveSelect ? 'button' : undefined}
        tabIndex={isInteractiveSelect ? 0 : undefined}
        aria-pressed={mode === 'select' ? status === 'selected' : undefined}
        onClick={
          isInteractiveSelect ? () => onToggleSelect?.(coupon.id) : undefined
        }
        onKeyDown={
          isInteractiveSelect
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onToggleSelect?.(coupon.id);
                }
              }
            : undefined
        }
        className={`relative z-10 flex items-stretch ${
          isInteractiveSelect ? 'cursor-pointer active:opacity-95' : ''
        }`}
      >
        {/* Left Stub: Discount Amount & Minimum Spend (`EL-b903a563`: w=106, padding=8px 16px, gap=4px) */}
        <div
          className={`w-[106px] shrink-0 px-[16px] py-[8px] flex flex-col items-center justify-center gap-[4px] bg-card border border-[#E0E0E0] ${stubRadius}`}
        >
          <div
            className="flex items-baseline justify-center font-price tabular-nums"
            style={{ color: priceColor }}
          >
            <span className="text-[16px] leading-[20px] font-bold -translate-y-[3px]">
              &#36;
            </span>
            <span className="text-[28px] leading-[36px] font-bold">
              {coupon.amount}
            </span>
          </div>
          <span
            className="text-[10px] leading-[14px] font-medium text-center whitespace-nowrap tabular-nums"
            style={{ color: primaryTextColor }}
          >
            {isTc ? `滿 $${coupon.minSpend} 減` : `off on $${coupon.minSpend}`}
          </span>
        </div>

        {/* Right Stub: Remaining Days, Title, Validity, Channels, Combined Pill, Action/Checkbox (`EL-c5a5494c` / `EL-6a592ceb`) */}
        <div
          className={`flex-1 min-w-0 -ml-[1px] p-[12px] flex flex-col gap-[4px] bg-card border border-[#E0E0E0] ${stubRadius} ${
            mode === 'expired' ? 'justify-end' : ''
          }`}
        >
          {mode !== 'expired' && coupon.daysLeft !== undefined && (
            <div className="self-end text-[12px] leading-[16px] font-normal text-[#CC2B1E] tabular-nums">
              {isTc
                ? `剩餘 ${coupon.daysLeft} 天`
                : `${coupon.daysLeft} day(s) left`}
            </div>
          )}

          <div className="flex items-center gap-[4px]">
            <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
              <h3
                className="text-[14px] leading-[20px] font-bold truncate"
                style={{ color: primaryTextColor }}
              >
                {titleText}
              </h3>

              <p
                className="text-[12px] leading-[16px] font-normal tabular-nums"
                style={{ color: primaryTextColor }}
              >
                {validText}
              </p>

              {/* Channel Eligibility Ticks (`EL-235879b0`: row gap=8px; item `layout_0c6427dc` row gap=0px) */}
              <div className="flex items-center gap-[8px] flex-wrap">
                {channels.map((ch) => (
                  <span key={ch} className="inline-flex items-center">
                    <BrandIcon
                      name="check"
                      size={16}
                      color={primaryTextColor}
                    />
                    <span
                      className="text-[12px] leading-[16px] font-normal"
                      style={{ color: primaryTextColor }}
                    >
                      {ch === 'online'
                        ? isTc
                          ? '網購'
                          : 'Online'
                        : isTc
                          ? '門市'
                          : 'In-store'}
                    </span>
                  </span>
                ))}
              </div>

              {/* Stackable Coupon Pill (`_Tag combined` 1421:33588: padding 2px 8px, 1px #E0E0E0, 999px) */}
              {coupon.combinable && (
                <span
                  className="self-start inline-flex items-center px-[8px] py-[2px] rounded-full border border-[#E0E0E0] text-[10px] leading-[14px] font-normal"
                  style={{
                    color: isGrey ? '#A8A8A8' : 'var(--color-brand-primary)',
                  }}
                >
                  {isTc
                    ? '可與其他優惠券同時使用'
                    : 'Can be combined with other coupon'}
                </span>
              )}
            </div>

            {/* Right Checkbox (`Coupon-Checkout` 11413:176377) */}
            {mode === 'select' && (
              <div className="w-[24px] h-[24px] shrink-0 flex items-center justify-center">
                {status === 'selected' ? (
                  <BrandIcon
                    name="checkbox-checked"
                    size={24}
                    color="var(--color-brand-primary)"
                  />
                ) : status === 'unusable' ? (
                  <span className="opacity-45 inline-flex">
                    <BrandIcon
                      name="checkbox-blank"
                      size={24}
                      color="#A8A8A8"
                    />
                  </span>
                ) : (
                  <BrandIcon
                    name="checkbox-blank"
                    size={24}
                    color="#858585"
                  />
                )}
              </div>
            )}
          </div>

          {/* Bottom-Right Primary XS Solid `Use` Button (`Coupon-My account` 11413:176366: 88x24) */}
          {mode === 'account' && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onUseCoupon?.(coupon);
                }}
                className={`w-[88px] h-[24px] px-[8px] inline-flex items-center justify-center bg-brand text-on-brand text-[12px] leading-[16px] font-semibold active:opacity-85 transition-opacity shrink-0 ${useBtnRadius}`}
              >
                {isInstoreOnly
                  ? isTc
                    ? '門市使用'
                    : 'Use in-store'
                  : isTc
                    ? '使用'
                    : 'Use'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Bottom `_Description` Collapsible Strip tucked -8px beneath Top Content (`11412:172766` / `11412:172767`) */}
      <div
        className={`relative z-0 -mt-[8px] pt-[16px] bg-card border border-[#E0E0E0] overflow-hidden ${descBottomRadius}`}
      >
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
          className={`w-full px-[12px] pb-[8px] flex justify-between gap-[8px] text-left active:opacity-80 ${
            expanded ? 'items-start' : 'items-center'
          }`}
        >
          <div
            className="flex-1 min-w-0 text-[12px] leading-[16px]"
            style={{ color: descriptionTextColor }}
          >
            <p className={expanded ? '' : 'line-clamp-1'}>{summaryText}</p>
            {expanded && detailText && (
              <p className="mt-[6px] pt-[6px] border-t border-dashed border-[#E8E8E8] text-[11px] leading-[16px] whitespace-pre-line">
                {detailText}
              </p>
            )}
          </div>

          {/* 16x16 chevron-down-circle / chevron-up-circle (`436:1325` / `436:1358`) */}
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className={`w-[16px] h-[16px] shrink-0 ${expanded ? 'mt-[1px]' : ''}`}
          >
            <circle
              cx="8"
              cy="8"
              r="6.6"
              stroke="#858585"
              strokeWidth={t.isMp ? '1.15' : '1.3'}
            />
            {expanded ? (
              <path
                d="M5.3 9.1L8 6.4L10.7 9.1"
                stroke="#858585"
                strokeWidth={t.isMp ? '1.15' : '1.3'}
                strokeLinecap={t.isMp ? 'square' : 'round'}
                strokeLinejoin={t.isMp ? 'miter' : 'round'}
              />
            ) : (
              <path
                d="M5.3 6.9L8 9.6L10.7 6.9"
                stroke="#858585"
                strokeWidth={t.isMp ? '1.15' : '1.3'}
                strokeLinecap={t.isMp ? 'square' : 'round'}
                strokeLinejoin={t.isMp ? 'miter' : 'round'}
              />
            )}
          </svg>
        </button>

        {/* Unusable Reason Sub-Bar (`1421:33376`: #F7F7F7 fill, padding 8px 12px, gap 2px, no top stroke) */}
        {mode === 'select' && status === 'unusable' && unusableReason && (
          <div
            className={`px-[12px] py-[8px] bg-[#F7F7F7] flex items-center gap-[2px] ${unusableBottomRadius}`}
          >
            <BrandIcon
              name="info"
              size={16}
              color="#666666"
              className="shrink-0"
            />
            <p className="flex-1 min-w-0 text-[10px] leading-[14px] font-normal text-[#666666] truncate">
              <span className="text-[#CC2B1E]">
                {isTc ? '不可用：' : 'Unusable:'}
              </span>{' '}
              {unusableReason}
            </p>
          </div>
        )}
      </div>

      {/* Top-Right Clipped `EXPIRED` Watermark Stamp (`EL-220716de`: right=1px, top=0, w=84, h=76, items-end, opacity=0.3 clipping 113.5x113.5 badge) */}
      {mode === 'expired' && (
        <div
          aria-hidden="true"
          className={`absolute right-[1px] top-0 w-[84px] h-[76px] flex items-end overflow-hidden pointer-events-none z-20 opacity-30 ${
            t.isMp ? 'rounded-none' : 'rounded-tr-[8px]'
          }`}
        >
          <svg
            width="113.5"
            height="113.5"
            viewBox="0 0 114 114"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-[113.5px] h-[113.5px] shrink-0 -rotate-[18deg]"
          >
            <circle
              cx="57"
              cy="57"
              r="50"
              stroke="#858585"
              strokeWidth="3"
            />
            <circle
              cx="57"
              cy="57"
              r="42.5"
              stroke="#858585"
              strokeWidth="1.4"
              strokeDasharray="3.5 2.5"
            />
            <line
              x1="16"
              y1="44"
              x2="98"
              y2="44"
              stroke="#858585"
              strokeWidth="1.4"
            />
            <line
              x1="16"
              y1="70"
              x2="98"
              y2="70"
              stroke="#858585"
              strokeWidth="1.4"
            />
            <text
              x="57"
              y="61.5"
              textAnchor="middle"
              fill="#858585"
              fontSize="13.5"
              fontWeight="800"
              letterSpacing="1.6"
              fontFamily="'Noto Sans', sans-serif"
            >
              {isTc ? '已過期' : 'EXPIRED'}
            </text>
          </svg>
        </div>
      )}
    </article>
  );
};
