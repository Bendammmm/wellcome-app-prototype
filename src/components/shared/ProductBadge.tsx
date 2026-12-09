import React from 'react';
import { useEffectiveViewport } from '../director/ViewportContext';
import { tc } from '../../i18n/mpTc';

export type ProductBadgeType =
  | 'New'
  | 'Quality Pick'
  | 'Best Seller'
  | 'Only Here'
  | 'Signature'
  | 'Limited Edition'
  | 'Our Own Brand'
  | 'Everyday Value'
  | 'Try it!';

type CanonicalProductBadge = Exclude<ProductBadgeType, 'Signature'>;

interface BadgeSpec {
  canonical: CanonicalProductBadge;
  bgVar: string;
  fgVar: string;
  en: string;
  tc: string;
}

const BADGE_SPECS: Record<CanonicalProductBadge, BadgeSpec> = {
  New: {
    canonical: 'New',
    bgVar: 'var(--color-badge-new-bg)',
    fgVar: 'var(--color-badge-new-fg)',
    en: 'New',
    tc: '新品',
  },
  'Quality Pick': {
    canonical: 'Quality Pick',
    bgVar: 'var(--color-badge-quality-pick-bg)',
    fgVar: 'var(--color-badge-quality-pick-fg)',
    en: 'Quality Pick',
    tc: '精選好物',
  },
  'Best Seller': {
    canonical: 'Best Seller',
    bgVar: 'var(--color-badge-best-seller-bg)',
    fgVar: 'var(--color-badge-best-seller-fg)',
    en: 'Best Seller',
    tc: '熱賣推介',
  },
  'Only Here': {
    canonical: 'Only Here',
    bgVar: 'var(--color-badge-only-here-bg)',
    fgVar: 'var(--color-badge-only-here-fg)',
    en: 'Only Here',
    tc: '獨家發售',
  },
  'Limited Edition': {
    canonical: 'Limited Edition',
    bgVar: 'var(--color-badge-limited-edition-bg)',
    fgVar: 'var(--color-badge-limited-edition-fg)',
    en: 'Limited Edition',
    tc: '期間限定',
  },
  'Our Own Brand': {
    canonical: 'Our Own Brand',
    bgVar: 'var(--color-badge-own-brand-bg)',
    fgVar: 'var(--color-badge-own-brand-fg)',
    en: 'Our Own Brand',
    tc: '自家品牌',
  },
  'Everyday Value': {
    canonical: 'Everyday Value',
    bgVar: 'var(--color-badge-everyday-value-bg)',
    fgVar: 'var(--color-badge-everyday-value-fg)',
    en: 'Everyday Value',
    tc: '天天超值',
  },
  'Try it!': {
    canonical: 'Try it!',
    bgVar: 'var(--color-badge-try-it-bg)',
    fgVar: 'var(--color-badge-try-it-fg)',
    en: 'Try it!',
    tc: '必試推介',
  },
};

const NORMALIZED_LOOKUP: Record<string, BadgeSpec> = {
  new: BADGE_SPECS.New,
  'quality pick': BADGE_SPECS['Quality Pick'],
  'quality picks': BADGE_SPECS['Quality Pick'],
  'best seller': BADGE_SPECS['Best Seller'],
  bestseller: BADGE_SPECS['Best Seller'],
  'only here': BADGE_SPECS['Only Here'],
  signature: BADGE_SPECS['Only Here'],
  'limited edition': BADGE_SPECS['Limited Edition'],
  'our own brand': BADGE_SPECS['Our Own Brand'],
  'own brand': BADGE_SPECS['Our Own Brand'],
  'everyday value': BADGE_SPECS['Everyday Value'],
  'try it!': BADGE_SPECS['Try it!'],
  'try it': BADGE_SPECS['Try it!'],
};

export function resolveProductBadgeSpec(raw?: string | null): BadgeSpec | null {
  if (!raw) return null;
  const key = raw.trim().toLowerCase();
  return NORMALIZED_LOOKUP[key] ?? null;
}

export function isStandardProductBadge(raw?: string | null): raw is ProductBadgeType {
  return resolveProductBadgeSpec(raw) !== null;
}

export interface ProductBadgeProps {
  type?: ProductBadgeType | string;
  /** Optional custom label override while keeping `type`'s token colors */
  label?: string;
  className?: string;
}

/**
 * 1:1 Figma `Components/Product Badge/*` across WE, MP Baseline & MP Proposal (New):
 * - Height `16px`, horizontal padding `4px`
 * - Radius: WE `rounded-[2px]`, MP `rounded-none`
 * - Typography: `10px / 14px font-medium`
 * - Maps `'Signature'` alias directly to `'Only Here'` with EN / 繁 bilingual labels.
 */
export const ProductBadge: React.FC<ProductBadgeProps> = ({
  type = 'New',
  label,
  className = '',
}) => {
  const { brand, lang } = useEffectiveViewport();
  const isMp = brand === 'mp';
  const isTc = lang === 'tc';

  const spec = resolveProductBadgeSpec(type) ?? BADGE_SPECS.New;
  const displayText = label
    ? tc(label, isTc)
    : resolveProductBadgeSpec(type)
      ? isTc
        ? spec.tc
        : spec.en
      : tc(type, isTc);

  return (
    <span
      className={`inline-flex items-center justify-center h-[16px] px-[4px] text-[10px] leading-[14px] font-medium whitespace-nowrap select-none ${
        isMp ? 'rounded-none' : 'rounded-[2px]'
      } ${className}`}
      style={{
        backgroundColor: spec.bgVar,
        color: spec.fgVar,
      }}
    >
      {displayText}
    </span>
  );
};
