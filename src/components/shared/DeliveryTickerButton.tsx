import React, { useEffect, useState } from 'react';
import { BrandIcon, type BrandIconName } from './BrandIcon';

interface DeliveryTickerButtonProps {
  onClick: () => void;
  isDelivery: boolean;
  iconName?: BrandIconName;
  iconSrc?: string;
  iconColor?: string;
  modeLabel: string;
  locationLabel: string;
  earliestPrefix: string;
  earliestVerb: string;
  earliestTime: string;
  className?: string;
}

/**
 * Animated dual-state header button cycling smoothly between:
 *  0: "[icon] Delivery to Smiling Plaza v"
 *  1: "[icon] Earliest delivery time 15 Jun 18:00 v"
 */
export const DeliveryTickerButton: React.FC<DeliveryTickerButtonProps> = ({
  onClick,
  isDelivery,
  iconName,
  iconSrc,
  iconColor = 'var(--color-icon-primary)',
  modeLabel,
  locationLabel,
  earliestPrefix,
  earliestVerb,
  earliestTime,
  className = '',
}) => {
  const [phase, setPhase] = useState<0 | 1>(0);
  const [hasCycled, setHasCycled] = useState(false);

  useEffect(() => {
    const id = setInterval(() => {
      setHasCycled(true);
      setPhase((p) => (p === 0 ? 1 : 0));
    }, 3600);
    return () => clearInterval(id);
  }, []);

  const renderSlide = (idx: 0 | 1) =>
    idx === 0 ? (
      <span className="inline-flex items-center gap-[4px] min-w-0 max-w-full">
        <span className="font-semibold text-[var(--color-text-primary)] shrink-0">
          {modeLabel}
        </span>
        <span className="truncate font-normal text-[var(--color-text-secondary)]">
          {locationLabel}
        </span>
      </span>
    ) : (
      <span className="inline-flex items-center gap-[4px] min-w-0 max-w-full">
        <span className="font-semibold text-[var(--color-text-primary)] shrink-0">
          {earliestPrefix}
        </span>
        <span className="font-normal text-[var(--color-text-primary)] shrink-0">
          {earliestVerb}
        </span>
        <span className="truncate font-normal text-[var(--color-text-secondary)]">
          {earliestTime}
        </span>
      </span>
    );

  const prevPhase: 0 | 1 = phase === 0 ? 1 : 0;
  const resolvedIconName: BrandIconName = iconName ?? (isDelivery ? 'truck' : 'cnc-bag');

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-[4px] text-[14px] leading-[20px] text-[var(--color-text-primary)] max-w-full min-w-0 ${className}`}
    >
      {iconSrc && !iconName ? (
        <span
          aria-hidden="true"
          className="block w-[16px] h-[16px] shrink-0"
          style={{
            backgroundColor: iconColor,
            WebkitMaskImage: `url(${iconSrc})`,
            maskImage: `url(${iconSrc})`,
            WebkitMaskRepeat: 'no-repeat',
            maskRepeat: 'no-repeat',
            WebkitMaskPosition: 'center',
            maskPosition: 'center',
            WebkitMaskSize: 'contain',
            maskSize: 'contain',
          }}
        />
      ) : (
        <BrandIcon name={resolvedIconName} size={16} color={iconColor} />
      )}

      <span className="relative h-[20px] min-w-0 max-w-full overflow-hidden inline-flex items-center text-left">
        {hasCycled && (
          <span
            key={`out-${phase}`}
            aria-hidden="true"
            className="delivery-ticker-exit absolute left-0 top-0 bottom-0 flex items-center whitespace-nowrap pointer-events-none"
          >
            {renderSlide(prevPhase)}
          </span>
        )}
        <span
          key={`in-${phase}`}
          className={`${hasCycled ? 'delivery-ticker-enter' : ''} inline-flex items-center min-w-0 max-w-full`}
        >
          {renderSlide(phase)}
        </span>
      </span>

      <BrandIcon name="chevron-down" size={16} color={iconColor} />
    </button>
  );
};
