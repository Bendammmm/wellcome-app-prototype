import React from 'react';
import { Copy } from 'lucide-react';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { ASSETS } from '../../data/catalog';
import { useAppStore } from '../../store/useAppStore';
import { useEffectiveViewport } from '../../components/director/ViewportContext';
import { useI18n } from '../../i18n/mpTc';

export const YuuIdPage: React.FC = () => {
  const goBack = useAppStore((s) => s.goBack);
  const navigate = useAppStore((s) => s.navigate);
  const coupons = useAppStore((s) => s.coupons);
  const authUser = useAppStore((s) => s.authUser);
  const userProfile = useAppStore((s) => s.userProfile);
  const { variant } = useEffectiveViewport();
  const showToast = useAppStore((s) => s.showToast);
  const { isMp, isTc, t } = useI18n();

  const claimedCoupons = coupons.filter((c) => c.claimed);
  const yuuIdNumber = userProfile.yuuId || '934480054661206';
  const displayName = authUser?.name || userProfile.name || t('Guest');
  const pointsFormatted = userProfile.yuuPoints.toLocaleString();
  const cashEquivalent = (userProfile.yuuPoints / 200).toFixed(2);

  const handleCopy = () => {
    navigator.clipboard?.writeText(yuuIdNumber).catch(() => {});
    showToast(t('yuu ID copied to clipboard'));
  };

  const bgGradient = isMp
    ? variant === 'baseline'
      ? 'radial-gradient(circle at 12% 45%, #155D2D 0%, transparent 48%), radial-gradient(circle at 88% 18%, #6FA8FF 0%, transparent 45%), linear-gradient(165deg, #104522 0%, #1F5C6A 52%, #1D6FE2 100%)'
      : 'radial-gradient(circle at 12% 45%, #28443C 0%, transparent 48%), radial-gradient(circle at 88% 18%, rgba(221,185,125,0.45) 0%, transparent 45%), linear-gradient(165deg, #28443C 0%, #244F5A 50%, #1D6FE2 100%)'
    : 'radial-gradient(circle at 12% 45%, #E03A6E 0%, transparent 45%), radial-gradient(circle at 88% 18%, #A2C8FF 0%, transparent 45%), linear-gradient(165deg, #5B96F7 0%, #6A86E8 48%, #3472DF 100%)';

  return (
    <div
      className="min-h-dvh flex flex-col justify-between px-[16px] pt-[max(16px,env(safe-area-inset-top))] pb-[max(28px,env(safe-area-inset-bottom))] text-white relative overflow-hidden"
      style={{ background: bgGradient }}
    >
      {/* Top Bar */}
      <div>
        <div className="flex items-center justify-between h-[44px]">
          <button
            type="button"
            onClick={goBack}
            aria-label={t('Close')}
            className="w-[36px] h-[36px] flex items-center justify-center rounded-full active:bg-white/15"
          >
            <BrandIcon name="close" size={24} color="#FFFFFF" />
          </button>

          <div className="flex items-center gap-[12px]">
            {isMp ? (
              <span
                className="w-[34px] h-[34px] bg-brand text-white flex items-center justify-center shadow-sm border"
                style={{ borderColor: 'var(--color-accent-gold)' }}
              >
                <span
                  className="text-[12px] tracking-[0.08em]"
                  style={{ fontFamily: 'var(--font-ad-hero)' }}
                >
                  MP
                </span>
              </span>
            ) : (
              <span className="w-[34px] h-[34px] rounded-[8px] bg-brand text-white flex flex-col items-center justify-center leading-none shadow-sm">
                <span className="text-[11px] font-bold">惠康</span>
                <span className="text-[6px] tracking-tight opacity-90">wellcome</span>
              </span>
            )}
            <span className="w-[1px] h-[22px] bg-white/60" />
            {/* yuu brand color badge preserved per we-mp-icon-spec.md §5 exemption */}
            <span className="w-[34px] h-[34px] rounded-[8px] bg-[#1D6FE2] text-white flex items-center justify-center font-extrabold italic text-[13px] shadow-sm">
              yuu
            </span>
          </div>

          <div className="w-[36px]" />
        </div>

        {/* EnJoy Card Banner Pill */}
        <div className="mt-[20px] flex justify-center">
          <span className="px-[18px] py-[6px] rounded-full bg-white/20 backdrop-blur-xs text-[12px] leading-[16px] font-semibold text-white">
            {t('Earn up to 4x Points with enJoy Card')}
          </span>
        </div>

        {/* Main White QR Code Card */}
        <div className="mt-[16px] mx-auto max-w-[276px] bg-card rounded-lg-token p-[20px] shadow-[0_12px_32px_rgba(0,0,0,0.16)] flex flex-col items-center">
          <div className="w-full flex items-center justify-between pb-[12px] mb-[10px] border-b border-subtle">
            <div className="min-w-0">
              <p className="text-[13px] font-bold text-[#1A1A1A] truncate">
                {authUser ? displayName : t('Guest Account')}
              </p>
              <p className="text-[11px] text-[#666666]">{t(userProfile.memberTier)}</p>
            </div>
            {authUser ? (
              <div className="inline-flex items-center gap-[4px] bg-[#F7F9FF] px-[8px] py-[4px] rounded-sm-token shrink-0">
                <img src={ASSETS.yuuCoin} alt="yuu" className="w-[15px] h-[15px] object-contain" />
                <span className="text-[12px] font-bold text-[#1A1A1A] tabular-nums">
                  {pointsFormatted}
                </span>
                <span className="text-[11px] text-[#666666] tabular-nums">
                  (&#36;{cashEquivalent})
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => navigate('login')}
                className="px-[10px] py-[4px] rounded-btn bg-brand text-on-brand text-[11px] font-bold shrink-0"
              >
                {t('Sign in')}
              </button>
            )}
          </div>

          <div className="w-[200px] h-[200px] flex items-center justify-center">
            <img
              src="/assets/figma/me/qr-yuu.png"
              alt="yuu ID QR Code"
              className="w-full h-full object-contain"
            />
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="mt-[14px] w-full rounded-card border border-[#E5E7EB] px-[12px] py-[8px] flex items-center justify-between text-left active:bg-subtle"
          >
            <div>
              <p className="text-[11px] leading-[14px] text-[#666666]">yuu ID</p>
              <p className="text-[13px] leading-[18px] font-medium text-[#1A1A1A] tracking-wide tabular-nums">
                {yuuIdNumber}
              </p>
            </div>
            <Copy className="w-[18px] h-[18px] text-[#2B6DE0] shrink-0" />
          </button>
        </div>
      </div>

      {/* Bottom Coupons Area */}
      <div
        className={`mt-[24px] mx-auto w-full max-w-[320px] rounded-lg-token backdrop-blur-xs px-[18px] py-[22px] text-center ${
          isMp ? 'bg-black/25 border border-white/15' : 'bg-[#2159B8]/70'
        }`}
      >
        {claimedCoupons.length > 0 ? (
          <div className="space-y-[8px] text-left">
            <p className="text-[13px] font-bold text-white text-center mb-[6px]">
              {isTc
                ? `已領取優惠券 (${claimedCoupons.length})`
                : `Your Redeemed Coupons (${claimedCoupons.length})`}
            </p>
            {claimedCoupons.map((c) => (
              <div
                key={c.id}
                className="bg-white/15 rounded-card px-[12px] py-[8px] flex items-center justify-between text-[12px]"
              >
                <span className="font-semibold text-white">
                  {isTc
                    ? `減 $${c.amount} · ${t(c.condition)}`
                    : `$${c.amount} Off · ${c.condition}`}
                </span>
                <span
                  className="text-[10px] text-[#1A1A1A] font-bold px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: 'var(--color-accent-gold)' }}
                >
                  {t('Ready')}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <>
            <p className="text-[14px] leading-[20px] font-bold text-white">
              {t('There are no Coupons yet')}
            </p>
            <p className="mt-[6px] text-[12px] leading-[18px] text-white/85">
              {t('After redeeming your coupons and rewards, you can find them here')}
            </p>
          </>
        )}
      </div>
    </div>
  );
};
