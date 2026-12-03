import React from 'react';
import { useEffectiveViewport } from '../director/ViewportContext';
import { tc } from '../../i18n/mpTc';

interface PriceBlockProps {
  price: number;
  originalPrice?: number;
  unitPriceText?: string; // Case deal average price e.g. "$100/Bottle" (replaces strikethrough)
  savedText?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'hero';
  inverse?: boolean;
  alignColumns?: boolean;
  className?: string;
}

export const PriceBlock: React.FC<PriceBlockProps> = ({
  price,
  originalPrice,
  unitPriceText,
  savedText,
  size = 'md',
  inverse = false,
  alignColumns = false,
  className = '',
}) => {
  const { lang } = useEffectiveViewport();
  const isTc = lang === 'tc';

  const fixed = price.toFixed(2);
  const [intPart, decPart] = fixed.split('.');

  const sizeMap = {
    xs: { sym: 'text-[10px] leading-[1] mt-[1px]', main: 'text-[14px] leading-[1]', dec: 'text-[10px] leading-[1] mt-[1px]', sub: 'text-[11px] leading-[1]' },
    sm: { sym: 'text-[10px] leading-[1] mt-[1px]', main: 'text-[15px] leading-[1]', dec: 'text-[10px] leading-[1] mt-[1px]', sub: 'text-[11px] leading-[1]' },
    md: { sym: 'text-[11px] leading-[1] mt-[1px]', main: 'text-[16px] leading-[1]', dec: 'text-[11px] leading-[1] mt-[1px]', sub: 'text-[12px] leading-[1]' },
    lg: { sym: 'text-[12px] leading-[1] mt-[2px]', main: 'text-[20px] leading-[1]', dec: 'text-[12px] leading-[1] mt-[2px]', sub: 'text-[12px] leading-[1]' },
    hero: { sym: 'text-[16px] leading-[1] mt-[3px]', main: 'text-[28px] leading-[1]', dec: 'text-[16px] leading-[1] mt-[3px]', sub: 'text-[13px] leading-[1]' },
  }[size];

  const mainColor = inverse ? '#FFFFFF' : 'var(--color-price-current)';
  const unitColor = inverse ? 'text-white/80' : 'text-[var(--color-price-unit)]';
  const origColor = inverse ? 'text-white/75' : 'text-[var(--color-price-original)]';

  return (
    <div
      className={`inline-flex ${
        alignColumns ? 'flex-nowrap items-end gap-[4px]' : 'flex-wrap items-end gap-1'
      } ${className}`}
    >
      <span
        className={`inline-flex items-start font-bold font-price tracking-tight tabular-nums ${
          alignColumns ? 'w-[58px] justify-end shrink-0' : ''
        }`}
        style={{ color: mainColor }}
      >
        <span className={`${sizeMap.sym} mr-[0.5px]`}>&#36;</span>
        <span className={sizeMap.main}>{intPart}</span>
        <span className={sizeMap.dec}>.{decPart}</span>
      </span>

      {unitPriceText ? (
        <span className={`${sizeMap.sub} font-normal ${unitColor}`}>
          {tc(unitPriceText, isTc)}
        </span>
      ) : originalPrice && originalPrice > price ? (
        <span
          className={`${sizeMap.sub} font-normal line-through pb-[1px] tabular-nums ${origColor} ${
            alignColumns ? 'w-[46px] text-left shrink-0' : ''
          }`}
        >
          &#36;{originalPrice.toFixed(2)}
        </span>
      ) : alignColumns ? (
        <span className="w-[46px] shrink-0" aria-hidden="true" />
      ) : null}

      {savedText && (
        <span
          className="inline-flex items-center px-1.5 py-[1px] rounded-sm-token text-[10px] font-medium leading-[14px]"
          style={{
            backgroundColor: 'var(--color-brand-tint)',
            color: 'var(--color-brand-primary)',
          }}
        >
          {tc(savedText, isTc)}
        </span>
      )}
    </div>
  );
};
