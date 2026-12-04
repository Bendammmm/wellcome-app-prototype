import React, { useEffect, useRef, useState } from 'react';
import { getCartQtyForProduct, useAppStore } from '../../store/useAppStore';
import { useEffectiveViewport } from '../director/ViewportContext';
import { getProductById } from '../../data/catalog';
import { tc } from '../../i18n/mpTc';
import { BrandIcon } from './BrandIcon';

interface ProductAddControlProps {
  productId: string;
  variantId?: string;
  disabled?: boolean;
  size?: 'sm' | 'md';
  fullWidth?: boolean;
  className?: string;
}

/**
 * Dual-brand Add-to-Cart Control (100% Semantic Tokens + <BrandIcon />):
 * - WE: Wellcome Component Library `add button` (452:19011) — red rounded square `+` / qty badge / 92px stepper.
 * - MP Baseline: sharp 0px outlined forest-green `#155D2D` 28px full-width & 24x24 compact buttons.
 * - MP Proposal (Blue 400 `#2B5979` + Gold `#DDB97D`):
 *   - `outlined`: full-width (`qty === 0` & `qty > 0`), compact `+` (`qty === 0`), and compact expanded `-`/`+` buttons all stay white fill + `#2B5979` 1px border & `#2B5979` icon/text; ONLY the collapsed compact `24x24` qty badge fills solid `#2B5979` + `#DDB97D` gold.
 *   - `filled`: all states (`qty === 0` & `qty > 0`) solid `#2B5979` fill + `#DDB97D` gold icon/text.
 */
export const ProductAddControl: React.FC<ProductAddControlProps> = ({
  productId,
  variantId,
  disabled = false,
  fullWidth = false,
  className = '',
}) => {
  const cartItems = useAppStore((s) => s.cartItems);
  const addToCart = useAppStore((s) => s.addToCart);
  const setCartItemQty = useAppStore((s) => s.setCartItemQty);
  const { brand, variant, lang, mpAddBtnStyle } = useEffectiveViewport();

  const isMp = brand === 'mp';
  const isMpBefore = isMp && variant === 'baseline';
  const isMpOpt1 = isMp && variant === 'proposal';
  const isMpFilled = isMpOpt1 && mpAddBtnStyle === 'filled';
  const isTc = lang === 'tc';

  const mpBlue = 'var(--color-blue-400)';
  const mpGold = 'var(--color-accent-gold)';
  const mpBaselineColor = 'var(--color-brand-primary)';

  const product = getProductById(productId);
  const resolvedVariantId = variantId ?? product.variants?.[0]?.id;
  const itemKey = `${productId}::${resolvedVariantId || 'default'}`;
  const qty = getCartQtyForProduct(cartItems, productId, resolvedVariantId);

  const [expanded, setExpanded] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scheduleCollapse = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setExpanded(false);
    }, 2600);
  };

  useEffect(() => {
    if (qty === 0) {
      if (timerRef.current) clearTimeout(timerRef.current);
      setExpanded(false);
    }
  }, [qty]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  // MP Full-width sharp 0px "+ Add" button / inline stepper
  if (isMp && fullWidth) {
    const fullWidthHeight = isMpOpt1 ? 'h-[32px]' : 'h-[28px]';

    if (disabled) {
      return (
        <button
          type="button"
          disabled
          onClick={(e) => e.stopPropagation()}
          className={`w-full ${fullWidthHeight} rounded-btn border border-[var(--color-border-disabled)] bg-[var(--color-surface-disabled)] text-[#B8B8B8] text-[12px] font-medium inline-flex items-center justify-center gap-1 cursor-not-allowed ${className}`}
        >
          {tc('Out of stock', isTc)}
        </button>
      );
    }

    if (qty === 0) {
      if (isMpOpt1) {
        const zeroStyle: React.CSSProperties = isMpFilled
          ? {
              backgroundColor: mpBlue,
              color: mpGold,
            }
          : {
              backgroundColor: 'var(--color-surface-card)',
              border: `1px solid ${mpBlue}`,
              color: mpBlue,
            };
        const zeroIconColor = isMpFilled ? mpGold : mpBlue;

        return (
          <button
            type="button"
            aria-label="Add to cart"
            onClick={(e) => {
              e.stopPropagation();
              addToCart(productId, 1, resolvedVariantId);
            }}
            className={`w-full h-[32px] rounded-btn text-[12px] font-semibold inline-flex items-center justify-center gap-1 active:opacity-80 transition-colors ${className}`}
            style={zeroStyle}
          >
            <BrandIcon name="plus" size={14} color={zeroIconColor} />
            <span>{tc('Add', isTc)}</span>
          </button>
        );
      }

      return (
        <button
          type="button"
          aria-label="Add to cart"
          onClick={(e) => {
            e.stopPropagation();
            addToCart(productId, 1, resolvedVariantId);
          }}
          className={`w-full h-[28px] rounded-btn border bg-card text-[12px] font-medium inline-flex items-center justify-center gap-1 active:opacity-80 transition-colors ${className}`}
          style={{
            borderColor: mpBaselineColor,
            color: mpBaselineColor,
          }}
        >
          <BrandIcon name="plus" size={13} color={mpBaselineColor} />
          <span>{tc('Add', isTc)}</span>
        </button>
      );
    }

    if (isMpOpt1) {
      const activeStepperStyle: React.CSSProperties = isMpFilled
        ? {
            backgroundColor: mpBlue,
          }
        : {
            backgroundColor: 'var(--color-surface-card)',
            border: `1px solid ${mpBlue}`,
          };
      const activeStepperFg = isMpFilled ? mpGold : mpBlue;

      return (
        <div
          onClick={(e) => e.stopPropagation()}
          className={`w-full h-[32px] rounded-btn inline-flex items-center justify-between px-1.5 ${className}`}
          style={activeStepperStyle}
        >
          <button
            type="button"
            aria-label="Decrease quantity"
            onClick={() => setCartItemQty(itemKey, qty - 1)}
            className="w-[24px] h-[24px] inline-flex items-center justify-center active:opacity-70"
            style={{ color: activeStepperFg }}
          >
            <BrandIcon name="minus" size={14} color={activeStepperFg} />
          </button>
          <span
            className="text-[16px] leading-[20px] font-normal tabular-nums"
            style={{ color: activeStepperFg }}
          >
            {qty}
          </span>
          <button
            type="button"
            aria-label="Increase quantity"
            onClick={() => setCartItemQty(itemKey, qty + 1)}
            className="w-[24px] h-[24px] inline-flex items-center justify-center active:opacity-70"
            style={{ color: activeStepperFg }}
          >
            <BrandIcon name="plus" size={14} color={activeStepperFg} />
          </button>
        </div>
      );
    }

    return (
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full h-[28px] rounded-btn border bg-card inline-flex items-center justify-between px-1 ${className}`}
        style={{ borderColor: mpBaselineColor }}
      >
        <button
          type="button"
          aria-label="Decrease quantity"
          onClick={() => setCartItemQty(itemKey, qty - 1)}
          className="w-[24px] h-[22px] inline-flex items-center justify-center active:opacity-70"
          style={{ color: mpBaselineColor }}
        >
          <BrandIcon name="minus" size={13} color={mpBaselineColor} />
        </button>
        <span
          className="text-[12px] font-semibold tabular-nums"
          style={{ color: 'var(--color-text-primary)' }}
        >
          {qty}
        </span>
        <button
          type="button"
          aria-label="Increase quantity"
          onClick={() => setCartItemQty(itemKey, qty + 1)}
          className="w-[24px] h-[22px] inline-flex items-center justify-center active:opacity-70"
          style={{ color: mpBaselineColor }}
        >
          <BrandIcon name="plus" size={13} color={mpBaselineColor} />
        </button>
      </div>
    );
  }

  if (disabled) {
    return (
      <button
        type="button"
        disabled
        aria-label="Out of stock"
        onClick={(e) => e.stopPropagation()}
        className={`w-[32px] h-[32px] rounded-btn inline-flex items-center justify-center shrink-0 cursor-not-allowed ${className}`}
      >
        <span className="w-[24px] h-[24px] rounded-sm-token bg-[var(--color-surface-disabled)] border border-[var(--color-border-disabled)] inline-flex items-center justify-center text-[#B8B8B8]">
          <BrandIcon name="plus" size={14} color="#B8B8B8" />
        </span>
      </button>
    );
  }

  if (qty === 0) {
    const compactZeroStyle: React.CSSProperties = isMpOpt1
      ? isMpFilled
        ? {
            backgroundColor: mpBlue,
            color: mpGold,
          }
        : {
            backgroundColor: 'var(--color-surface-card)',
            border: `1px solid ${mpBlue}`,
            color: mpBlue,
          }
      : isMpBefore
        ? {
            backgroundColor: 'var(--color-surface-card)',
            border: `1px solid ${mpBaselineColor}`,
            color: mpBaselineColor,
          }
        : {
            backgroundColor: 'var(--color-brand-primary)',
            color: 'var(--color-brand-on-primary)',
          };

    const compactZeroIconColor = isMpOpt1
      ? isMpFilled
        ? mpGold
        : mpBlue
      : isMpBefore
        ? mpBaselineColor
        : 'var(--color-brand-on-primary)';

    return (
      <button
        type="button"
        aria-label="Add to cart"
        onClick={(e) => {
          e.stopPropagation();
          addToCart(productId, 1, resolvedVariantId);
          setExpanded(true);
          scheduleCollapse();
        }}
        className={`w-[32px] h-[32px] rounded-btn inline-flex items-center justify-center shrink-0 active:scale-90 transition-transform ${className}`}
      >
        <span
          className="w-[24px] h-[24px] rounded-sm-token inline-flex items-center justify-center"
          style={compactZeroStyle}
        >
          <BrandIcon name="plus" size={14} color={compactZeroIconColor} />
        </span>
      </button>
    );
  }

  if (!expanded) {
    return (
      <button
        type="button"
        aria-label={`Quantity in cart: ${qty}. Tap to adjust`}
        onClick={(e) => {
          e.stopPropagation();
          setExpanded(true);
          scheduleCollapse();
        }}
        className={`w-[32px] h-[32px] min-w-[24px] min-h-[24px] rounded-btn inline-flex items-center justify-center shrink-0 active:scale-95 transition-transform ${className}`}
      >
        <span
          className="min-w-[24px] h-[24px] px-1 rounded-sm-token inline-flex items-center justify-center text-[13px] leading-[20px] font-bold tabular-nums"
          style={
            isMpBefore
              ? {
                  backgroundColor: 'var(--color-surface-card)',
                  border: `1px solid ${mpBaselineColor}`,
                  color: mpBaselineColor,
                }
              : isMpOpt1
                ? {
                    backgroundColor: mpBlue,
                    color: mpGold,
                  }
                : {
                    backgroundColor: 'var(--color-brand-primary)',
                    color: 'var(--color-brand-on-primary)',
                  }
          }
        >
          {qty}
        </span>
      </button>
    );
  }

  const stepperBtnStyle: React.CSSProperties = isMpOpt1
    ? isMpFilled
      ? {
          backgroundColor: mpBlue,
          color: mpGold,
        }
      : {
          backgroundColor: 'var(--color-surface-card)',
          border: `1px solid ${mpBlue}`,
          color: mpBlue,
        }
    : isMpBefore
      ? {
          backgroundColor: 'var(--color-surface-card)',
          border: `1px solid ${mpBaselineColor}`,
          color: mpBaselineColor,
        }
      : {
          backgroundColor: 'var(--color-brand-primary)',
          color: 'var(--color-brand-on-primary)',
        };

  const stepperIconColor = isMpOpt1
    ? isMpFilled
      ? mpGold
      : mpBlue
    : isMpBefore
      ? mpBaselineColor
      : 'var(--color-brand-on-primary)';

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className={`h-[32px] w-[92px] bg-card border border-[var(--color-border-default)] p-[4px] rounded-btn inline-flex items-center justify-center gap-[2px] shadow-[0_2px_8px_rgba(0,0,0,0.12)] shrink-0 ${className}`}
    >
      <button
        type="button"
        aria-label="Decrease quantity"
        onClick={() => {
          setCartItemQty(itemKey, qty - 1);
          scheduleCollapse();
        }}
        className="w-[24px] h-[24px] rounded-sm-token inline-flex items-center justify-center shrink-0 active:scale-90 transition-transform"
        style={stepperBtnStyle}
      >
        <BrandIcon name="minus" size={14} color={stepperIconColor} />
      </button>
      <span className="w-[32px] text-center text-[15px] leading-normal font-medium text-[var(--color-text-primary)] tabular-nums shrink-0">
        {qty}
      </span>
      <button
        type="button"
        aria-label="Increase quantity"
        onClick={() => {
          setCartItemQty(itemKey, qty + 1);
          scheduleCollapse();
        }}
        className="w-[24px] h-[24px] rounded-sm-token inline-flex items-center justify-center shrink-0 active:scale-90 transition-transform"
        style={stepperBtnStyle}
      >
        <BrandIcon name="plus" size={14} color={stepperIconColor} />
      </button>
    </div>
  );
};
