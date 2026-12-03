import React from 'react';
import { useAppStore } from '../../store/useAppStore';
import { BrandIcon } from './BrandIcon';

interface QuantityStepperProps {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  size?: 'sm' | 'md';
  showTrashOnOne?: boolean;
}

/**
 * 1:1 implementation of Wellcome Component Library `_Cart Quantity Stepper` (1328:547),
 * tokenized with --radius-sm (WE 4px / MP 0px) and <BrandIcon /> (WE 2px round vs MP 1.5px square).
 */
export const QuantityStepper: React.FC<QuantityStepperProps> = ({
  value,
  onChange,
  min = 0,
  size = 'sm',
  showTrashOnOne = false,
}) => {
  const brand = useAppStore((s) => s.brand);
  const variant = useAppStore((s) => s.variant);
  const mpAddBtnBlue = useAppStore((s) => s.mpAddBtnBlue);

  const isMpOpt1 = brand === 'mp' && variant === 'proposal';
  const btnSizeCls = size === 'md' ? 'w-[36px] h-[36px]' : 'w-[24px] h-[24px]';
  const numCls =
    size === 'md'
      ? 'w-[36px] h-[36px] text-[16px] leading-[36px]'
      : 'w-[32px] h-[24px] text-[16px] leading-[24px]';
  const iconSize = size === 'md' ? 18 : 15;
  const textColor = isMpOpt1
    ? mpAddBtnBlue
      ? '#487D9F'
      : 'var(--color-accent-secondary)'
    : 'var(--color-text-primary)';

  const canDecrease = value > min;

  return (
    <div className="inline-flex items-center justify-center gap-[4px] select-none shrink-0">
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={!canDecrease}
        onClick={(e) => {
          e.stopPropagation();
          if (canDecrease) onChange(value - 1);
        }}
        className={`${btnSizeCls} rounded-sm-token bg-[var(--color-surface-subtle)] inline-flex items-center justify-center transition-colors active:bg-[#E5E5E5] disabled:opacity-35`}
        style={{ color: textColor }}
      >
        {showTrashOnOne && value === 1 ? (
          <BrandIcon name="trash" size={iconSize} color={textColor} />
        ) : (
          <BrandIcon name="minus" size={iconSize} color={textColor} />
        )}
      </button>
      <span
        className={`${numCls} text-center font-normal tabular-nums`}
        style={{ color: textColor }}
      >
        {value}
      </span>
      <button
        type="button"
        aria-label="Increase quantity"
        onClick={(e) => {
          e.stopPropagation();
          onChange(value + 1);
        }}
        className={`${btnSizeCls} rounded-sm-token bg-[var(--color-surface-subtle)] inline-flex items-center justify-center transition-colors active:bg-[#E5E5E5]`}
        style={{ color: textColor }}
      >
        <BrandIcon name="plus" size={iconSize} color={textColor} />
      </button>
    </div>
  );
};
