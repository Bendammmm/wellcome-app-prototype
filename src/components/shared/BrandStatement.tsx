import React from 'react';
import { useEffectiveViewport } from '../director/ViewportContext';
import type { BrandId, DesignVariant } from '../../types';

export interface BrandStatementProps {
  brand?: BrandId;
  variant?: DesignVariant;
  className?: string;
}

const MpWaxSealEmblem: React.FC = () => {
  const uid = React.useId().replace(/:/g, '');
  // 12-lobe scalloped wax seal path centered at (22, 22) in a 44x44 viewBox
  const scallopPath = (() => {
    const cx = 22;
    const cy = 22;
    const lobes = 12;
    const rOuter = 20.6;
    const rInner = 18.7;
    const pts: string[] = [];
    const steps = lobes * 2;
    for (let i = 0; i < steps; i++) {
      const a0 = (i * Math.PI * 2) / steps;
      const a1 = ((i + 0.5) * Math.PI * 2) / steps;
      const a2 = ((i + 1) * Math.PI * 2) / steps;
      const r0 = i % 2 === 0 ? rOuter : rInner;
      const r2 = i % 2 === 0 ? rInner : rOuter;
      const rCtrl = (r0 + r2) / 2 + (i % 2 === 0 ? 0.55 : -0.55);
      const x0 = (cx + Math.cos(a0) * r0).toFixed(2);
      const y0 = (cy + Math.sin(a0) * r0).toFixed(2);
      const xc = (cx + Math.cos(a1) * rCtrl).toFixed(2);
      const yc = (cy + Math.sin(a1) * rCtrl).toFixed(2);
      const x2 = (cx + Math.cos(a2) * r2).toFixed(2);
      const y2 = (cy + Math.sin(a2) * r2).toFixed(2);
      if (i === 0) pts.push(`M ${x0} ${y0}`);
      pts.push(`Q ${xc} ${yc} ${x2} ${y2}`);
    }
    pts.push('Z');
    return pts.join(' ');
  })();

  return (
    <svg
      width={44}
      height={44}
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="w-[44px] h-[44px] shrink-0 drop-shadow-[0_1px_2px_rgba(116,78,20,0.22)]"
    >
      <defs>
        <linearGradient id={`mpSealRim-${uid}`} x1="6" y1="4" x2="38" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F4DC9E" />
          <stop offset="38%" stopColor="#D7A955" />
          <stop offset="72%" stopColor="#A67426" />
          <stop offset="100%" stopColor="#E4BE74" />
        </linearGradient>
        <radialGradient id={`mpSealCore-${uid}`} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(18 15) rotate(52) scale(24)">
          <stop offset="0%" stopColor="#F9E7B6" />
          <stop offset="58%" stopColor="#D8AD5C" />
          <stop offset="100%" stopColor="#AD7A2A" />
        </radialGradient>
      </defs>

      {/* Scalloped outer wax rim */}
      <path d={scallopPath} fill={`url(#mpSealRim-${uid})`} stroke="#9C6B1E" strokeWidth="0.6" />

      {/* Embossed inner medallion */}
      <circle cx="22" cy="22" r="16.2" fill={`url(#mpSealCore-${uid})`} stroke="#8B5E18" strokeWidth="0.9" />
      <circle cx="22" cy="22" r="14.4" stroke="#F8E7B8" strokeWidth="0.6" strokeOpacity="0.85" />

      {/* Top & bottom laurel accents */}
      <path
        d="M14.5 14.2C16.8 11.8 19.3 10.9 22 10.9C24.7 10.9 27.2 11.8 29.5 14.2"
        stroke="#784E11"
        strokeWidth="0.85"
        strokeLinecap="round"
      />
      <circle cx="22" cy="10.9" r="0.9" fill="#784E11" />
      <path
        d="M14.5 29.8C16.8 32.2 19.3 33.1 22 33.1C24.7 33.1 27.2 32.2 29.5 29.8"
        stroke="#784E11"
        strokeWidth="0.85"
        strokeLinecap="round"
      />
      <circle cx="22" cy="33.1" r="0.9" fill="#784E11" />

      {/* Engraved MARKET PLACE wordmark */}
      <text
        x="22"
        y="20.6"
        textAnchor="middle"
        fill="#5E3B09"
        fontSize="5.8"
        fontWeight="700"
        letterSpacing="0.45"
        fontFamily="'Lora', Georgia, serif"
      >
        MARKET
      </text>
      <text
        x="22"
        y="26.8"
        textAnchor="middle"
        fill="#5E3B09"
        fontSize="5.8"
        fontWeight="700"
        letterSpacing="0.55"
        fontFamily="'Lora', Georgia, serif"
      >
        PLACE
      </text>
    </svg>
  );
};

const ShieldCheckBadge: React.FC<{ shieldColor: string; checkColor: string }> = ({
  shieldColor,
  checkColor,
}) => (
  <svg
    width={14}
    height={16}
    viewBox="0 0 14 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className="w-[14px] h-[16px] shrink-0"
  >
    <path
      d="M7 0.75L1.25 2.95V7.35C1.25 11.12 3.7 14.52 7 15.45C10.3 14.52 12.75 11.12 12.75 7.35V2.95L7 0.75Z"
      fill={shieldColor}
    />
    <path
      d="M4.55 8.05L6.25 9.75L9.65 6.15"
      stroke={checkColor}
      strokeWidth="1.45"
      strokeLinecap="square"
      strokeLinejoin="miter"
    />
  </svg>
);

/**
 * 1:1 Figma `❖ Logo -> Brand Statement` (`2000:36`):
 * - WE: min-h 92px, warm cream gradient (`#FDF8EE -> #FFFFFF`), `60x60` 80+ Years gold seal (`/assets/figma/2f456.png`),
 *   `Lora` Bold `16px/24px` title + `14px/20px` `#3D3D3D` subtitle (`EN / 繁`).
 * - MP / MP New: min-h 80px, warm gold gradient (`#F5ECDC -> #FFFFFF`), `44x44` Market Place wax seal,
 *   `Lora` Bold `16px/24px` `"Market Place Quality Commitment"` + 3 shield-check pillars
 *   (MP New `#28443C` shield + `#DDB97D` check; MP Baseline `#155D2D` shield + `#E5C89C` check).
 */
export const BrandStatement: React.FC<BrandStatementProps> = ({
  brand: brandProp,
  variant: variantProp,
  className = '',
}) => {
  const {
    brand: effectiveBrand,
    variant: effectiveVariant,
    lang,
  } = useEffectiveViewport();

  const resolvedBrand = brandProp ?? effectiveBrand;
  const resolvedVariant = variantProp ?? effectiveVariant;
  const isMp = resolvedBrand === 'mp';
  const isMpBaseline = isMp && resolvedVariant === 'baseline';
  const isTc = lang === 'tc';

  if (!isMp) {
    return (
      <div
        className={`w-full min-h-[92px] p-[16px] flex items-center gap-[12px] ${className}`}
        style={{
          background: 'linear-gradient(180deg, #FDF8EE 0%, #FFFFFF 100%)',
        }}
      >
        <img
          src="/assets/figma/2f456.png"
          alt="Wellcome 80+ Years"
          className="w-[60px] h-[60px] object-contain shrink-0"
          loading="lazy"
        />
        <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
          <p
            className="text-[16px] leading-[24px] font-bold text-[#1A1A1A]"
            style={{ fontFamily: "'Lora', 'Noto Sans TC', Georgia, serif" }}
          >
            {isTc ? '惠康 · 信賴逾 80 載' : 'Wellcome · Trusted for 80+ Years'}
          </p>
          <p className="text-[14px] leading-[20px] text-[#3D3D3D]">
            {isTc ? '新鮮 · 品質 · 超值' : 'Fresh · Quality · Value'}
          </p>
        </div>
      </div>
    );
  }

  const shieldColor = isMpBaseline ? '#155D2D' : '#28443C';
  const checkColor = isMpBaseline ? '#E5C89C' : '#DDB97D';
  const pillars = isTc
    ? ['嚴選品質', '即日送達', '輕鬆退換']
    : ['Quality Picks', 'Same-Day Delivery', 'Easy Returns'];

  return (
    <div
      className={`w-full min-h-[80px] p-[16px] flex items-center gap-[12px] ${className}`}
      style={{
        background: 'linear-gradient(180deg, #F5ECDC 0%, #FFFFFF 100%)',
      }}
    >
      <MpWaxSealEmblem />
      <div className="flex-1 min-w-0 flex flex-col gap-[6px]">
        <p
          className="text-[16px] leading-[24px] font-bold text-[#1A1A1A]"
          style={{ fontFamily: "'Lora', 'Noto Sans TC', Georgia, serif" }}
        >
          {isTc ? 'Market Place 品質承諾' : 'Market Place Quality Commitment'}
        </p>
        <div className="flex flex-wrap items-center gap-x-[10px] gap-y-[4px]">
          {pillars.map((item) => (
            <span
              key={item}
              className="inline-flex items-center gap-[4px] text-[11px] leading-[16px] text-[#1A1A1A] whitespace-nowrap"
            >
              <ShieldCheckBadge shieldColor={shieldColor} checkColor={checkColor} />
              <span>{item}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
