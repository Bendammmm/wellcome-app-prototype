import React, { useEffect, useRef, useState } from 'react';
import { useEffectiveViewport } from '../../components/director/ViewportContext';
import { useI18n } from '../../i18n/mpTc';
import { useAppStore } from '../../store/useAppStore';
import { AUTH_ASSETS } from './authAssets';

/**
 * Dual-brand Splash Screen:
 * - WE: Clean white canvas with #E40032 rounded-[16px] Wellcome icon + borderless bottom yuuID badge
 * - MP: Deep pine #28443C (Proposal) / forest green #155D2D (Baseline) editorial canvas with serif emblem & gold shimmer + yuuID badge
 */
export const SplashPage: React.FC = () => {
  const navigate = useAppStore((s) => s.navigate);
  const authUser = useAppStore((s) => s.authUser);
  const showToast = useAppStore((s) => s.showToast);
  const { variant } = useEffectiveViewport();
  const { isMp, isTc, brandName, t } = useI18n();

  const [exiting, setExiting] = useState(false);
  const transitionedRef = useRef(false);

  const enterApp = (target?: 'login' | 'home', toastText?: string) => {
    if (transitionedRef.current) return;
    transitionedRef.current = true;
    setExiting(true);
    const destination = target ?? (authUser ? 'home' : 'login');
    window.setTimeout(() => {
      navigate(destination);
      if (toastText) {
        showToast(toastText);
      }
    }, 240);
  };

  // Gentle auto-transition after 6s if the user doesn't tap first
  useEffect(() => {
    const timer = window.setTimeout(() => {
      enterApp();
    }, 6000);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isMpProposal = isMp && variant === 'proposal';

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={isTc ? `進入 ${brandName}` : `Enter ${brandName} App`}
      onClick={() => enterApp()}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          enterApp();
        }
      }}
      className={`min-h-dvh w-full relative flex flex-col items-center justify-between select-none cursor-pointer transition-opacity duration-250 overflow-hidden ${
        isMp ? 'bg-brand text-white' : 'bg-white'
      } ${exiting ? 'opacity-0' : 'opacity-100'}`}
      style={
        isMp
          ? {
              backgroundImage: isMpProposal
                ? 'radial-gradient(circle at 50% 34%, rgba(221, 185, 125, 0.22) 0%, rgba(40, 68, 60, 0) 58%), linear-gradient(180deg, #28443C 0%, #1C312B 100%)'
                : 'radial-gradient(circle at 50% 34%, rgba(229, 200, 156, 0.14) 0%, rgba(21, 93, 45, 0) 58%), linear-gradient(180deg, #155D2D 0%, #0E401F 100%)',
            }
          : undefined
      }
    >
      {/* Center-top Brand Emblem */}
      <div className="w-full flex flex-col items-center justify-center pt-[min(245px,30.2dvh)] px-6">
        {isMp ? (
          <div className="flex flex-col items-center text-center">
            <div
              className="w-[88px] h-[88px] border flex flex-col items-center justify-center mb-5"
              style={{
                borderColor: 'var(--color-accent-gold)',
                backgroundColor: 'rgba(255, 255, 255, 0.04)',
              }}
            >
              <span
                className="text-[30px] leading-none tracking-[0.14em] text-white"
                style={{ fontFamily: 'var(--font-ad-hero)' }}
              >
                MP
              </span>
            </div>
            <p
              className="text-[26px] leading-[32px] tracking-[0.06em] text-white"
              style={{ fontFamily: 'var(--font-ad-hero)' }}
            >
              Market Place
            </p>
            <div
              className="w-[36px] h-[1px] my-3"
              style={{ backgroundColor: 'var(--color-accent-gold)' }}
            />
            <p
              className="text-[11px] leading-[16px] tracking-[0.18em] uppercase"
              style={{ color: 'var(--color-accent-gold)' }}
            >
              {isTc ? '環球精品超市' : 'FINE FOOD & CURATED LIVING'}
            </p>
          </div>
        ) : (
          <div
            className="bg-brand relative rounded-[16px] overflow-hidden shrink-0 size-[96px] active:scale-95 transition-transform"
            data-node-id="I3330:73917;17127:66107"
          >
            <div className="-translate-x-1/2 -translate-y-1/2 absolute h-[64px] left-[calc(50%+0.21px)] top-1/2 w-[62.419px]">
              <img
                src={AUTH_ASSETS.splashWellcomeLogo}
                alt="Wellcome 惠康"
                className="block size-full object-contain"
              />
            </div>
          </div>
        )}
      </div>

      {/* Bottom yuuID circular badge (borderless blue circle on WE, yuu brand color preserved per exemption) */}
      <div className="pb-[max(38px,calc(env(safe-area-inset-bottom)+24px))] flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            enterApp(
              authUser ? 'home' : 'login',
              authUser ? t('yuuID linked') : t('Sign in to link your yuuID')
            );
          }}
          aria-label="yuuID"
          className="bg-[#2A7DE1] relative rounded-full size-[64px] active:scale-95 transition-transform"
          data-node-id="6240:119384"
        >
          <span
            className="-translate-x-1/2 -translate-y-1/2 absolute flex items-center justify-center left-1/2 p-[2px] top-[calc(50%-8px)]"
            aria-hidden="true"
          >
            <img
              src={AUTH_ASSETS.yuuQrCode}
              alt=""
              className="block size-[28px] object-contain"
            />
          </span>
          <span className="absolute inset-[65.63%_12%_18%_12%] flex items-center justify-center font-black text-[12px] leading-[14px] tracking-[-0.36px] text-white whitespace-nowrap">
            yuuID
          </span>
        </button>
      </div>
    </div>
  );
};
