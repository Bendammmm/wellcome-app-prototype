import React from 'react';
import { useAppStore } from '../../store/useAppStore';
import { tc } from '../../i18n/mpTc';
import { BrandIcon } from './BrandIcon';

interface PromoTagProps {
  label: string;
  applied?: boolean;
  variant?: 'yellow' | 'leadtime' | 'gift' | 'new' | 'coming-soon';
  className?: string;
}

export const PromoTag: React.FC<PromoTagProps> = ({
  label,
  applied = false,
  variant = 'yellow',
  className = '',
}) => {
  const brand = useAppStore((s) => s.brand);
  const lang = useAppStore((s) => s.lang);
  const isMp = brand === 'mp';
  const isTc = lang === 'tc';
  const displayLabel = tc(label, isTc);

  if (variant === 'new') {
    return (
      <span
        className={`inline-flex items-center justify-center h-[16px] rounded-sm-token text-white leading-[16px] ${
          isMp
            ? 'text-[11px] font-medium px-[5px]'
            : 'text-[12px] font-normal px-[4px]'
        } ${className}`}
        style={{ backgroundColor: 'var(--color-badge-new-bg)' }}
      >
        {displayLabel}
      </span>
    );
  }

  if (variant === 'coming-soon') {
    return (
      <span
        className={`inline-flex items-center justify-center bg-[#666666]/85 text-white text-[10px] font-medium leading-[14px] px-2 py-[2px] ${
          isMp ? 'rounded-none' : 'rounded-full'
        } ${className}`}
      >
        {displayLabel}
      </span>
    );
  }

  if (variant === 'gift') {
    return (
      <span
        className={`inline-flex items-center justify-center border rounded-xs-token text-[10px] font-semibold leading-[12px] px-1.5 py-[1px] ${className}`}
        style={{
          borderColor: 'var(--color-brand-primary)',
          color: 'var(--color-brand-primary)',
          backgroundColor: 'var(--color-brand-50)',
        }}
      >
        {displayLabel}
      </span>
    );
  }

  if (variant === 'leadtime') {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-sm-token bg-[var(--color-banner-yellow)] text-[var(--color-text-secondary)] text-[10px] font-medium leading-[14px] px-1.5 py-[2px] ${className}`}
      >
        <BrandIcon name="time-outline" size={11} color="var(--color-text-secondary)" />
        {displayLabel}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-sm-token whitespace-nowrap ${
        isMp
          ? 'h-[18px] text-[11px] font-medium leading-[16px] px-[6px]'
          : 'h-[16px] text-[12px] font-normal leading-[16px] px-[4px]'
      } ${className}`}
      style={{
        backgroundColor: 'var(--color-promo-bg)',
        color: 'var(--color-promo-fg)',
      }}
    >
      {applied && (
        <span
          className="inline-flex items-center justify-center w-3 h-3 rounded-full text-white shrink-0"
          style={{
            backgroundColor: isMp
              ? 'var(--color-brand-primary)'
              : 'var(--color-status-success)',
          }}
        >
          <BrandIcon name="check" size={8} color="#FFFFFF" />
        </span>
      )}
      {displayLabel}
    </span>
  );
};
