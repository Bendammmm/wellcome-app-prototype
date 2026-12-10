import React from 'react';
import { useEffectiveViewport } from '../director/ViewportContext';

export interface CartCountBadgeProps {
  count: number;
  max?: number;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Unified gold count badge pill matching PDP bottom-left cart icon badge:
 * - `min-w-[16px] h-[16px] px-[4px] rounded-full text-[10px] leading-none font-bold`
 * - `inline-flex items-center justify-center tabular-nums ring-[1.5px] ring-white`
 * - Uses `var(--color-cart-badge-bg)` (WE `#F5C73B` / MP `#DDB97D`) & `var(--color-cart-badge-fg)` (`#1A1A1A`)
 * - Renders nothing when `count <= 0`
 */
export const CartCountBadge: React.FC<CartCountBadgeProps> = ({
  count,
  max = 99,
  className = '',
  style,
}) => {
  const { brand, variant } = useEffectiveViewport();

  if (count <= 0) return null;

  const isMp = brand === 'mp';
  const fallbackBg = isMp
    ? variant === 'baseline'
      ? '#E5C89C'
      : '#DDB97D'
    : '#F5C73B';

  const displayCount = count > max ? `${max}+` : String(count);

  return (
    <span
      data-cart-badge="true"
      className={`min-w-[16px] h-[16px] px-[4px] rounded-full text-[10px] leading-none font-bold inline-flex items-center justify-center tabular-nums ring-[1.5px] ring-white select-none ${className}`}
      style={{
        backgroundColor: `var(--color-cart-badge-bg, ${fallbackBg})`,
        color: 'var(--color-cart-badge-fg, #1A1A1A)',
        ...style,
      }}
    >
      {displayCount}
    </span>
  );
};
