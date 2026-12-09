import React from 'react';
import { useEffectiveViewport } from '../director/ViewportContext';
import type { BrandId, DesignVariant } from '../../types';

export type BrandIconName =
  // Bottom Navigation (6)
  | 'tab-home'
  | 'tab-categories'
  | 'tab-yuuid'
  | 'tab-ai'
  | 'tab-cart'
  | 'tab-me'
  // Header & General Navigation (15)
  | 'chevron-left'
  | 'chevron-right'
  | 'chevron-down'
  | 'chevron-up'
  | 'arrow-right'
  | 'close'
  | 'search'
  | 'qr-scan'
  | 'qr-code'
  | 'share'
  | 'more'
  | 'settings'
  | 'edit'
  | 'trash'
  | 'copy'
  // Commerce & Fulfillment (16)
  | 'store'
  | 'truck'
  | 'cnc-bag'
  | 'time-outline'
  | 'plus'
  | 'minus'
  | 'addmore-cart'
  | 'promo-outline'
  | 'ticket'
  | 'gift'
  | 'filter'
  | 'sort-price'
  | 'crosshair'
  | 'map-pin'
  | 'navigation'
  | 'clipboard-list'
  // Form & Status (14)
  | 'radio-checked'
  | 'radio-blank'
  | 'checkbox-checked'
  | 'checkbox-blank'
  | 'heart-outline'
  | 'heart-solid'
  | 'star-solid'
  | 'alert-circle'
  | 'alert-triangle'
  | 'info'
  | 'eye'
  | 'shield-check'
  | 'check'
  // Me & After-sales (11)
  | 'wallet'
  | 'package'
  | 'to-review'
  | 'refund'
  | 'credit-card'
  | 'help-agent'
  | 'survey'
  | 'user-circle'
  | 'award'
  | 'history'
  | 'bell-notice';

const MP_BASELINE_OVERRIDE_SET = new Set<BrandIconName>([
  'tab-home',
  'tab-categories',
  'tab-yuuid',
  'tab-ai',
  'tab-cart',
  'tab-me',
  'addmore-cart',
  'bell-notice',
  'store',
  'truck',
  'qr-scan',
  'search',
  'edit',
]);

export function getBrandIconSrc(
  name: BrandIconName,
  brand: BrandId,
  variant: DesignVariant = 'proposal'
): string {
  if (brand === 'we') {
    return `/assets/figma/icons-we/${name}.svg`;
  }
  if (variant === 'baseline' && MP_BASELINE_OVERRIDE_SET.has(name)) {
    return `/assets/figma/icons-mp-before/${name}.svg`;
  }
  return `/assets/figma/icons-mp/${name}.svg`;
}

export interface BrandIconProps {
  name: BrandIconName;
  size?: number;
  className?: string;
  color?: string;
  brand?: BrandId;
  variant?: DesignVariant;
  /** Render as raw <img> preserving native multi-color fills instead of monochrome mask */
  preserveOriginalColors?: boolean;
  label?: string;
}

/**
 * Dual-brand icon renderer aligned with `docs/we-mp-icon-spec.md`:
 * - WE: 2px round cap/join, R1.5-R2 soft corners (`/assets/figma/icons-we/`)
 * - MP: 1.5px square/butt cap, miter join, R0 sharp corners (`/assets/figma/icons-mp/`)
 * - Monochrome icons render via CSS `mask-image` + `currentColor` so Tailwind `text-*` works cleanly.
 * - `bell-notice` preserves its dual-layer exemption (body follows `currentColor`, top-right badge preserves alert color).
 */
export const BrandIcon: React.FC<BrandIconProps> = ({
  name,
  size = 24,
  className = '',
  color,
  brand: brandProp,
  variant: variantProp,
  preserveOriginalColors = false,
  label,
}) => {
  const { brand: effectiveBrand, variant: effectiveVariant } = useEffectiveViewport();

  const resolvedBrand = brandProp ?? effectiveBrand;
  const resolvedVariant = variantProp ?? effectiveVariant;

  // Multi-color exemption per we-mp-icon-spec.md §5.2: bell body tints via currentColor, alert dot keeps semantic color
  if (name === 'bell-notice' && !preserveOriginalColors) {
    if (resolvedBrand === 'mp') {
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 20 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role={label ? 'img' : undefined}
          aria-label={label}
          aria-hidden={label ? undefined : true}
          className={`inline-block shrink-0 ${className}`}
          style={color ? { color } : undefined}
        >
          <path
            d="M15 7C16.1046 7 17 6.10457 17 5C17 3.89543 16.1046 3 15 3C13.8954 3 13 3.89543 13 5C13 6.10457 13.8954 7 15 7Z"
            fill="#CC2B1E"
          />
          <path
            d="M10 1.25C11.3453 1.25 12.5978 1.64497 13.6504 2.32324C13.1738 2.56402 12.7701 2.92645 12.4814 3.37207C11.7426 2.97505 10.8975 2.75 10 2.75C7.10051 2.75 4.75 5.10051 4.75 8V14.25H15.25V8C15.25 7.99609 15.249 7.99219 15.249 7.98828C15.7965 7.94327 16.301 7.75064 16.7256 7.45117C16.7402 7.63226 16.75 7.81516 16.75 8V14.25H18.5V15.75H13.6748C13.3273 17.4617 11.8142 18.75 10 18.75C8.18579 18.75 6.67266 17.4617 6.3252 15.75H1.5V14.25H3.25V8C3.25 4.27208 6.27208 1.25 10 1.25ZM7.88086 15.75C8.18999 16.6234 9.02067 17.25 10 17.25C10.9793 17.25 11.81 16.6234 12.1191 15.75H7.88086Z"
            fill="currentColor"
          />
        </svg>
      );
    }
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role={label ? 'img' : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        className={`inline-block shrink-0 ${className}`}
        style={color ? { color } : undefined}
      >
        <path
          d="M13.0713 19.6289C13.2763 19.1162 13.8584 18.8664 14.3711 19.0713C14.8838 19.2764 15.1336 19.8584 14.9287 20.3711C14.6891 20.97 14.3503 21.5215 13.8349 21.918C13.3038 22.3265 12.6774 22.5 12 22.5C11.3226 22.5 10.6962 22.3265 10.165 21.918C9.64966 21.5215 9.31085 20.97 9.07128 20.3711C8.86642 19.8584 9.11625 19.2764 9.62889 19.0713C10.1416 18.8664 10.7236 19.1162 10.9287 19.6289C11.089 20.0296 11.2502 20.2285 11.3848 20.332C11.5036 20.4234 11.6774 20.5 12 20.5C12.3225 20.5 12.4964 20.4234 12.6152 20.332C12.7498 20.2285 12.9109 20.0296 13.0713 19.6289ZM12 3C12.5255 3 13.026 3.05846 13.5098 3.16211C14.0497 3.27792 14.393 3.80965 14.2773 4.34961C14.1616 4.88939 13.6306 5.23361 13.0908 5.11816C12.7346 5.04183 12.3745 5 12 5C10.6793 5.00001 9.59565 5.44351 8.84471 6.19434C8.09623 6.94283 7.59968 8.07521 7.5996 9.59961V15.0996C7.5996 15.297 7.5411 15.49 7.43163 15.6543L6.86815 16.5H17.1318L16.5683 15.6543C16.4589 15.4901 16.4004 15.297 16.4004 15.0996V11.4004C16.4004 10.8481 16.8481 10.4004 17.4004 10.4004C17.9525 10.4006 18.4004 10.8482 18.4004 11.4004V14.7969L19.832 16.9453C20.0365 17.2521 20.0557 17.6466 19.8818 17.9717C19.7078 18.2968 19.3688 18.5 19 18.5H4.99999C4.63121 18.5 4.29216 18.2968 4.11815 17.9717C3.94427 17.6466 3.96345 17.2521 4.16796 16.9453L5.5996 14.7969V9.59961C5.59968 7.62441 6.2543 5.95664 7.43065 4.78027C8.60467 3.60637 10.2209 3.00001 12 3Z"
          fill="currentColor"
        />
        <path
          d="M17.7996 3.59998C19.2354 3.59998 20.3999 4.76382 20.4001 6.19958C20.4001 7.63553 19.2355 8.80017 17.7996 8.80017C16.3638 8.79996 15.2 7.6354 15.2 6.19958C15.2002 4.76395 16.3639 3.60019 17.7996 3.59998Z"
          fill="#CC2B1E"
        />
      </svg>
    );
  }

  const src = getBrandIconSrc(name, resolvedBrand, resolvedVariant);

  if (preserveOriginalColors) {
    return (
      <img
        src={src}
        alt={label ?? ''}
        aria-hidden={label ? undefined : true}
        width={size}
        height={size}
        className={`inline-block shrink-0 object-contain ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <span
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`inline-block shrink-0 transition-colors ${className}`}
      style={{
        width: size,
        height: size,
        backgroundColor: color ?? 'currentColor',
        WebkitMaskImage: `url(${src})`,
        maskImage: `url(${src})`,
        WebkitMaskRepeat: 'no-repeat',
        maskRepeat: 'no-repeat',
        WebkitMaskPosition: 'center',
        maskPosition: 'center',
        WebkitMaskSize: 'contain',
        maskSize: 'contain',
      }}
    />
  );
};
