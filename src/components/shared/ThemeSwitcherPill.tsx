import React, { useState } from 'react';
import { Palette, X } from 'lucide-react';
import type { AppTheme } from '../../types';
import { useAppStore } from '../../store/useAppStore';

/**
 * Floating live switcher pill — ONLY shown on Market Place URLs (/mp, /mp-before, /mp-tc, /mp-before-tc)
 * - Design toggle: Before | New
 * - Independent language toggle: EN | 繁
 * Completely hidden on WE (/).
 */
export const ThemeSwitcherPill: React.FC = () => {
  const appTheme = useAppStore((s) => s.appTheme);
  const setAppTheme = useAppStore((s) => s.setAppTheme);
  const mpAddBtnBlue = useAppStore((s) => s.mpAddBtnBlue);
  const setMpAddBtnBlue = useAppStore((s) => s.setMpAddBtnBlue);
  const activePage = useAppStore((s) => s.activePage);
  const [collapsed, setCollapsed] = useState(false);

  // Strict brand isolation: never show theme switcher on WE (/)
  if (appTheme === 'we') return null;

  const isBefore = appTheme === 'mp-before' || appTheme === 'mp-before-tc';
  const isTc = appTheme === 'mp-before-tc' || appTheme === 'mp-opt1-tc';
  const isNewDefault = !isBefore && !mpAddBtnBlue;
  const isNewBlueAdd = !isBefore && mpAddBtnBlue;

  const selectDesign = (design: 'before' | 'new' | 'new-blue') => {
    if (design === 'before') {
      setMpAddBtnBlue(false);
      setAppTheme(isTc ? 'mp-before-tc' : 'mp-before');
    } else if (design === 'new') {
      setMpAddBtnBlue(false);
      setAppTheme(isTc ? 'mp-opt1-tc' : 'mp-opt1');
    } else {
      setAppTheme(isTc ? 'mp-opt1-tc' : 'mp-opt1');
      setMpAddBtnBlue(true);
    }
  };

  const toggleLanguage = () => {
    const next: AppTheme = isBefore
      ? isTc
        ? 'mp-before'
        : 'mp-before-tc'
      : isTc
        ? 'mp-opt1'
        : 'mp-opt1-tc';
    setAppTheme(next);
  };

  const bottomOffsetClass =
    activePage === 'cart'
      ? 'bottom-[174px]'
      : activePage === 'checkout' || activePage === 'pdp'
        ? 'bottom-[78px]'
        : 'bottom-[126px]';

  const currentLabel = isBefore ? 'Before' : isNewBlueAdd ? 'New 2' : 'New';
  const currentDotColor = isBefore ? '#155D2D' : isNewBlueAdd ? '#487D9F' : '#28443C';

  if (collapsed) {
    return (
      <div className={`app-fixed-bar ${bottomOffsetClass} z-50 pointer-events-none flex justify-end px-2.5`}>
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          aria-label="Open theme switcher"
          className="pointer-events-auto h-[34px] px-2.5 rounded-full bg-[#1A1A1A]/90 backdrop-blur-md text-white text-[11px] font-semibold shadow-[0_4px_16px_rgba(0,0,0,0.28)] border border-white/15 inline-flex items-center gap-1.5 active:scale-95 transition-transform"
        >
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: currentDotColor }}
          />
          <span>{currentLabel} · {isTc ? '繁' : 'EN'}</span>
          <Palette className="w-3.5 h-3.5 text-white/80" />
        </button>
      </div>
    );
  }

  return (
    <div className={`app-fixed-bar ${bottomOffsetClass} z-50 pointer-events-none flex justify-center px-2`}>
      <div className="pointer-events-auto inline-flex items-center gap-1 p-1 rounded-full bg-[#1A1A1A]/92 backdrop-blur-md shadow-[0_6px_22px_rgba(0,0,0,0.28)] border border-white/15">
        {/* Before / New / New 2 toggle */}
        <button
          type="button"
          onClick={() => selectDesign('before')}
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
          onClick={() => selectDesign('new')}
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
          onClick={() => selectDesign('new-blue')}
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

        <span className="w-[1px] h-[16px] bg-white/20 mx-0.5 shrink-0" />

        {/* Independent EN / 繁 switch */}
        <button
          type="button"
          onClick={toggleLanguage}
          aria-label="Switch language between English and Traditional Chinese"
          className="h-[28px] px-2 rounded-full text-[11px] leading-none font-semibold inline-flex items-center gap-1 transition-all whitespace-nowrap bg-white/12 text-white hover:bg-white/20 active:scale-95"
        >
          <span className={!isTc ? 'text-[#DDB97D] font-bold' : 'text-white/55'}>EN</span>
          <span className="text-white/35">/</span>
          <span className={isTc ? 'text-[#DDB97D] font-bold' : 'text-white/55'}>繁</span>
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
