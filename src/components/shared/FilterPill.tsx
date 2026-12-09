import React from 'react';
import { useEffectiveViewport } from '../director/ViewportContext';
import { tc } from '../../i18n/mpTc';
import { BrandIcon, type BrandIconName } from './BrandIcon';

export interface FilterPillProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  label?: string;
  children?: React.ReactNode;
  selected?: boolean;
  size?: 'md' | 'sm';
  leadingIcon?: BrandIconName;
  trailingIcon?: BrandIconName;
  showDropdownChevron?: boolean;
}

/**
 * 1:1 Figma `◉ Pill` (`554:78230`):
 * - Always `rounded-full` across WE, MP Baseline & MP New (`proposal`).
 * - Sizes: `md` (`h-[32px] min-w-[64px] px-[12px]`) | `sm` (`h-[28px] min-w-[52px] px-[10px]`).
 * - Consumes `--color-pill-*` tokens:
 *   - WE selected: `#FFFFFF` bg + `1px solid #E40032` + `#E40032` text; default `#F7F7F7` + `#1A1A1A`
 *   - MP Baseline selected: `#155D2D` bg + `#155D2D` border + `#FFFFFF` text; default `#F7F5F0` + `#1A1A1A`
 *   - MP New selected: `#0F3655` bg + `#0F3655` border + `#DDB97D` gold text; default `#F7F5F0` + `#1A1A1A`
 */
export const FilterPill: React.FC<FilterPillProps> = ({
  label,
  children,
  selected = false,
  size = 'md',
  leadingIcon,
  trailingIcon,
  showDropdownChevron = false,
  className = '',
  style,
  type = 'button',
  ...rest
}) => {
  const { lang } = useEffectiveViewport();
  const isTc = lang === 'tc';

  const sizeClass =
    size === 'sm'
      ? 'h-[28px] min-w-[52px] px-[10px] text-[12px] leading-[16px] text-center'
      : 'h-[32px] min-w-[64px] px-[12px] text-[12px] leading-[16px] text-center';

  const fgColor = selected
    ? 'var(--color-pill-selected-fg)'
    : 'var(--color-pill-default-fg)';

  const resolvedTrailingIcon =
    trailingIcon ?? (showDropdownChevron ? 'chevron-down' : undefined);

  return (
    <button
      type={type}
      aria-pressed={selected}
      className={`rounded-full border inline-flex items-center justify-center gap-[4px] font-medium whitespace-nowrap shrink-0 select-none active:opacity-85 transition-colors ${sizeClass} ${className}`}
      style={{
        backgroundColor: selected
          ? 'var(--color-pill-selected-bg)'
          : 'var(--color-pill-default-bg)',
        borderColor: selected ? 'var(--color-pill-selected-border)' : 'transparent',
        color: fgColor,
        ...style,
      }}
      {...rest}
    >
      {leadingIcon && <BrandIcon name={leadingIcon} size={14} color={fgColor} />}
      <span>{children ?? (label ? tc(label, isTc) : null)}</span>
      {resolvedTrailingIcon && (
        <BrandIcon name={resolvedTrailingIcon} size={14} color={fgColor} />
      )}
    </button>
  );
};
