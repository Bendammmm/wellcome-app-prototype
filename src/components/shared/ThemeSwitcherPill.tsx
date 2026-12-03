import React, { useState } from 'react';
import { Palette, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useUrlViewFlags } from '../../router/useUrlSync';

const LOCKED_BRAND = (
  import.meta as unknown as { env?: Record<string, string | undefined> }
).env?.VITE_BRAND_ONLY?.toLowerCase();

/**
 * Lightweight mobile-only floating switcher pill:
 * - Completely hidden on desktop (`lg:hidden`), where `DirectorDock` takes over.
 * - Completely hidden when `?clean=1` is active for clean stakeholder sharing.
 * - Defaults to collapsed compact corner badge so it never obscures checkout/threshold bars.
 */
export const ThemeSwitcherPill: React.FC = () => {
  const { clean } = useUrlViewFlags();
  const brand = useAppStore((s) => s.brand);
  const variant = useAppStore((s) => s.variant);
  const lang = useAppStore((s) => s.lang);
  const setBrand = useAppStore((s) => s.setBrand);
  const setVariant = useAppStore((s) => s.setVariant);
  const setLang = useAppStore((s) => s.setLang);
  const mpAddBtnBlue = useAppStore((s) => s.mpAddBtnBlue);
  const setMpAddBtnBlue = useAppStore((s) => s.setMpAddBtnBlue);
  const activePage = useAppStore((s) => s.activePage);

  // Default collapsed on mobile to avoid obstructing bottom add-on/CTA bars
  const [collapsed, setCollapsed] = useState(true);

  if (clean) return null;

  const isBrandLocked = LOCKED_BRAND === 'we' || LOCKED_BRAND === 'mp';
  const isMp = brand === 'mp';
  const isBefore = variant === 'baseline';
  const isTc = lang === 'tc';
  const isNewDefault = isMp && !isBefore && !mpAddBtnBlue;
  const isNewBlueAdd = isMp && !isBefore && mpAddBtnBlue;

  const selectMpDesign = (design: 'before' | 'new' | 'new-blue') => {
    if (design === 'before') {
      setMpAddBtnBlue(false);
      setVariant('baseline');
    } else if (design === 'new') {
      setMpAddBtnBlue(false);
      setVariant('proposal');
    } else {
      setVariant('proposal');
      setMpAddBtnBlue(true);
    }
  };

  const bottomOffsetClass =
    activePage === 'cart'
      ? 'bottom-[174px]'
      : activePage === 'checkout' || activePage === 'pdp'
        ? 'bottom-[78px]'
        : 'bottom-[126px]';

  const currentLabel = !isMp
    ? 'WE'
    : isBefore
      ? 'MP · Before'
      : isNewBlueAdd
        ? 'MP · New 2'
        : 'MP · New';
  const currentDotColor = !isMp
    ? '#E40032'
    : isBefore
      ? '#155D2D'
      : isNewBlueAdd
        ? '#487D9F'
        : '#28443C';

  if (collapsed) {
    return (
      <div
        className={`lg:hidden app-fixed-bar ${bottomOffsetClass} z-50 pointer-events-none flex justify-end px-2.5`}
      >
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          aria-label="Open mobile theme switcher"
          className="pointer-events-auto h-[32px] px-2.5 rounded-full bg-[#1A1A1A]/82 backdrop-blur-md text-white text-[11px] font-semibold shadow-[0_4px_14px_rgba(0,0,0,0.24)] border border-white/15 inline-flex items-center gap-1.5 active:scale-95 transition-transform"
        >
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: currentDotColor }}
          />
          <span>
            {currentLabel} · {isTc ? '繁' : 'EN'}
          </span>
          <Palette className="w-3 h-3 text-white/80" />
        </button>
      </div>
    );
  }

  return (
    <div
      className={`lg:hidden app-fixed-bar ${bottomOffsetClass} z-50 pointer-events-none flex justify-center px-2`}
    >
      <div className="pointer-events-auto inline-flex items-center gap-1 p-1 rounded-full bg-[#1A1A1A]/92 backdrop-blur-md shadow-[0_6px_22px_rgba(0,0,0,0.28)] border border-white/15 max-w-full overflow-x-auto no-scrollbar">
        {/* Brand Toggle (unless build-locked) */}
        {!isBrandLocked && (
          <>
            <button
              type="button"
              onClick={() => setBrand(isMp ? 'we' : 'mp')}
              className="h-[28px] px-2.5 rounded-full text-[11px] leading-none font-semibold inline-flex items-center gap-1.5 transition-all whitespace-nowrap bg-white/12 text-white active:scale-95"
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: isMp ? '#28443C' : '#E40032' }}
              />
              <span>{isMp ? 'MP' : 'WE'}</span>
            </button>
            <span className="w-[1px] h-[16px] bg-white/20 mx-0.5 shrink-0" />
          </>
        )}

        {/* Variant Switcher */}
        {isMp ? (
          <>
            <button
              type="button"
              onClick={() => selectMpDesign('before')}
              className={`h-[28px] px-2.5 rounded-full text-[11px] leading-none font-semibold inline-flex items-center gap-1.5 transition-all whitespace-nowrap ${
                isBefore
                  ? 'bg-white text-[#1A1A1A] shadow-xs'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              <span className="w-2 h-2 rounded-full shrink-0 bg-[#155D2D]" />
              <span>Before</span>
            </button>

            <button
              type="button"
              onClick={() => selectMpDesign('new')}
              className={`h-[28px] px-2.5 rounded-full text-[11px] leading-none font-semibold inline-flex items-center gap-1.5 transition-all whitespace-nowrap ${
                isNewDefault
                  ? 'bg-white text-[#1A1A1A] shadow-xs'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0 bg-[#28443C]"
                style={{
                  boxShadow: isNewDefault ? '0 0 0 1.5px #DDB97D' : undefined,
                }}
              />
              <span>New</span>
            </button>

            <button
              type="button"
              onClick={() => selectMpDesign('new-blue')}
              className={`h-[28px] px-2.5 rounded-full text-[11px] leading-none font-semibold inline-flex items-center gap-1.5 transition-all whitespace-nowrap ${
                isNewBlueAdd
                  ? 'bg-white text-[#1A1A1A] shadow-xs'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0 bg-[#487D9F]"
                style={{
                  boxShadow: isNewBlueAdd ? '0 0 0 1.5px #DDB97D' : undefined,
                }}
              />
              <span>New 2</span>
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setVariant('baseline')}
              className={`h-[28px] px-2.5 rounded-full text-[11px] leading-none font-semibold transition-all whitespace-nowrap ${
                isBefore
                  ? 'bg-white text-[#1A1A1A] shadow-xs'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              Baseline
            </button>
            <button
              type="button"
              onClick={() => setVariant('proposal')}
              className={`h-[28px] px-2.5 rounded-full text-[11px] leading-none font-semibold transition-all whitespace-nowrap ${
                !isBefore
                  ? 'bg-white text-[#1A1A1A] shadow-xs'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              Proposal
            </button>
          </>
        )}

        <span className="w-[1px] h-[16px] bg-white/20 mx-0.5 shrink-0" />

        {/* Independent EN / 繁 switch */}
        <button
          type="button"
          onClick={() => setLang(isTc ? 'en' : 'tc')}
          aria-label="Switch language between English and Traditional Chinese"
          className="h-[28px] px-2 rounded-full text-[11px] leading-none font-semibold inline-flex items-center gap-1 transition-all whitespace-nowrap bg-white/12 text-white hover:bg-white/20 active:scale-95"
        >
          <span className={!isTc ? 'text-[#DDB97D] font-bold' : 'text-white/55'}>
            EN
          </span>
          <span className="text-white/35">/</span>
          <span className={isTc ? 'text-[#DDB97D] font-bold' : 'text-white/55'}>
            繁
          </span>
        </button>

        <button
          type="button"
          onClick={() => setCollapsed(true)}
          aria-label="Minimize theme switcher"
          className="w-[24px] h-[24px] rounded-full text-white/60 hover:text-white inline-flex items-center justify-center shrink-0"
        >
          <X className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};
