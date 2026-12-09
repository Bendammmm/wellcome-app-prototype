import React from 'react';
import { AppTabBar } from '../../components/shared/AppTabBar';
import { BrandIcon, type BrandIconName } from '../../components/shared/BrandIcon';
import { ProductCard } from '../../components/shared/ProductCard';
import { ThresholdProgressBar } from '../../components/shared/ThresholdProgressBar';
import { ASSETS, PRODUCTS } from '../../data/catalog';
import { useI18n } from '../../i18n/mpTc';
import { useAppStore } from '../../store/useAppStore';

const ME_QR_ASSET = '/assets/figma/me/qr-yuu.png';

export const MePage: React.FC = () => {
  const navigate = useAppStore((s) => s.navigate);
  const openFeedbackForOrder = useAppStore((s) => s.openFeedbackForOrder);
  const openRefundDetail = useAppStore((s) => s.openRefundDetail);
  const coupons = useAppStore((s) => s.coupons);
  const authUser = useAppStore((s) => s.authUser);
  const userProfile = useAppStore((s) => s.userProfile);
  const orders = useAppStore((s) => s.orders);
  const refunds = useAppStore((s) => s.refunds);
  const showToast = useAppStore((s) => s.showToast);
  const { isTc, isMp, t } = useI18n();

  const isSignedIn = Boolean(authUser);
  const displayName = authUser?.name || userProfile.name || 'Lucy';
  const yuuPointsFormatted = userProfile.yuuPoints.toLocaleString();
  const yuuCashEquivalent = (userProfile.yuuPoints / 200).toFixed(2);

  const claimedCouponsCount = coupons.filter((c) => c.claimed).length;

  const toPayCount = orders.filter(
    (o) => o.channel === 'online' && o.statusTab === 'To Pay'
  ).length;
  const toShipCount = orders.filter(
    (o) => o.channel === 'online' && o.statusTab === 'To Ship'
  ).length;
  const toReceiveCount = orders.filter(
    (o) => o.channel === 'online' && o.statusTab === 'To Receive'
  ).length;
  const unreviewedOrders = orders.filter(
    (o) => o.channel === 'online' && o.statusTab === 'To Review' && !o.reviewed
  );
  const toReviewCount = unreviewedOrders.length;
  const refundCount = refunds.length;

  const youMayLike = PRODUCTS.filter((p) =>
    [
      'belena-shiraz',
      'bin-180-wine',
      'nissin-bowl',
      'jumbo-blueberry',
      'zespri-kiwi',
      'fuji-apple',
    ].includes(p.id)
  );

  const orderStatusShortcuts: {
    label: string;
    icon: BrandIconName;
    badge: number;
    onClick: () => void;
  }[] = [
    {
      label: 'To Pay',
      icon: 'wallet',
      badge: toPayCount,
      onClick: () => navigate('order-list'),
    },
    {
      label: 'To Ship',
      icon: 'truck',
      badge: toShipCount,
      onClick: () => navigate('order-list'),
    },
    {
      label: 'To Receive',
      icon: 'package',
      badge: toReceiveCount,
      onClick: () => navigate('order-list'),
    },
    {
      label: 'To Review',
      icon: 'to-review',
      badge: toReviewCount,
      onClick: () => {
        if (unreviewedOrders[0]) {
          openFeedbackForOrder(unreviewedOrders[0].id);
        } else {
          navigate('order-list');
        }
      },
    },
    {
      label: 'Refund',
      icon: 'refund',
      badge: refundCount,
      onClick: () => {
        if (refunds[0]) {
          openRefundDetail(refunds[0].caseNumber);
        } else {
          navigate('refund');
        }
      },
    },
  ];

  // `My list` badge removed per 1:1 spec
  const quickServices: {
    label: string;
    icon: BrandIconName;
    onClick: () => void;
  }[] = [
    { label: 'My Card', icon: 'credit-card', onClick: () => navigate('yuu-id') },
    {
      label: 'My list',
      icon: 'heart-outline',
      onClick: () => navigate('shopping-list'),
    },
    {
      label: 'Help Center',
      icon: 'help-agent',
      onClick: () => navigate('in-store'),
    },
    {
      label: 'Survey',
      icon: 'survey',
      onClick: () => {
        if (unreviewedOrders[0]) {
          openFeedbackForOrder(unreviewedOrders[0].id);
        } else {
          navigate('feedback');
        }
      },
    },
  ];

  return (
    <div className="min-h-dvh bg-canvas pb-[118px]">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-canvas pt-[env(safe-area-inset-top)]" style={{ backgroundColor: 'var(--color-surface-canvas)' }}>
        <div className="h-[48px] px-[12px] flex items-center justify-between">
          <div className="w-[36px]" />
          <h1 className="text-[16px] leading-[24px] font-bold text-heading font-heading">
            {t('Me')}
          </h1>
          <button
            type="button"
            onClick={() => navigate('login')}
            aria-label={t('Settings')}
            className="w-[36px] h-[36px] flex items-center justify-center active:opacity-70"
          >
            <BrandIcon
              name="settings"
              size={24}
              color="var(--color-icon-primary)"
            />
          </button>
        </div>
      </header>

      <div className="space-y-[12px]">
        {/* User Greeting + yuu Points + QR Code */}
        <section className="px-[12px] pt-[4px] flex items-center justify-between gap-[12px]">
          <div className="space-y-[10px] min-w-0">
            {isSignedIn ? (
              <>
                <h2 className="text-[18px] leading-[24px] font-bold text-heading font-heading truncate">
                  {isTc ? `你好，${displayName}` : `Hello ${displayName}`}
                </h2>
                <button
                  type="button"
                  onClick={() => navigate('yuu-id')}
                  className="inline-flex items-center gap-[6px] bg-card rounded-card px-[10px] py-[6px] shadow-[0_1px_3px_rgba(0,0,0,0.04)] active:scale-[0.98] transition-transform"
                >
                  <span className="text-[14px] leading-[20px] font-bold font-price text-[#1A1A1A] tabular-nums">
                    {yuuPointsFormatted}
                  </span>
                  <img
                    src={ASSETS.yuuCoin}
                    alt="yuu"
                    className="w-[18px] h-[18px] object-contain"
                  />
                  <span className="text-[14px] leading-[20px] font-bold font-price text-[#1A1A1A] tabular-nums">
                    = &#36;{yuuCashEquivalent}
                  </span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => navigate('login')}
                className="text-left group"
              >
                <h2 className="text-[18px] leading-[24px] font-bold text-brand font-heading group-active:opacity-75">
                  {t('Sign in / Register ›')}
                </h2>
                <p className="text-[12px] leading-[16px] text-[#666666] mt-[2px]">
                  {t('Link your yuuID to earn points & track orders')}
                </p>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => navigate(isSignedIn ? 'yuu-id' : 'login')}
            className="flex flex-col items-center gap-[4px] shrink-0 active:opacity-80"
          >
            <div className="w-[82px] h-[82px] rounded-card bg-card p-[4px] shadow-[0_1px_4px_rgba(0,0,0,0.06)]">
              <img
                src={ME_QR_ASSET}
                alt="yuuID QR"
                className="w-full h-full object-contain"
              />
            </div>
            <span className="inline-flex items-center gap-[3px] text-[11px] leading-[14px] text-[#3D3D3D]">
              <BrandIcon
                name="search"
                size={12}
                color="var(--color-brand-primary)"
              />
              {t('Details')}
            </span>
          </button>
        </section>

        {/* 4-Column Wallet Stats (`16px font-price` => Lora Bold on MP) */}
        <section className="px-[12px] grid grid-cols-4 gap-[4px] py-[4px]">
          {[
            { count: claimedCouponsCount, label: 'Coupon' },
            { count: isSignedIn ? 3 : 0, label: 'Cash Voucher' },
            { count: userProfile.stamps, label: 'eStamp' },
            { count: isSignedIn ? 2 : 0, label: 'Redemption Voucher' },
          ].map((stat) => (
            <button
              key={stat.label}
              type="button"
              onClick={() =>
                showToast(
                  isTc
                    ? `${t(stat.label)}：尚有 ${stat.count} 張可用`
                    : `${stat.label}: ${stat.count} available`
                )
              }
              className="flex flex-col items-center text-center gap-[2px] active:opacity-75"
            >
              <span className="text-[16px] leading-[22px] font-bold font-price text-[#1A1A1A] tabular-nums">
                {stat.count}
              </span>
              <span className="text-[11px] leading-[14px] text-[#666666]">
                {t(stat.label)}
              </span>
            </button>
          ))}
        </section>

        {/* My Orders Card — Full-bleed 393px (0px outer margin) on MP; `View All` without `(5)` */}
        <section
          className={`bg-card rounded-card space-y-[12px] ${
            isMp ? 'px-[16px] py-[14px]' : 'mx-[12px] p-[12px]'
          }`}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-[15px] leading-[20px] font-bold text-heading font-heading">
              {t('My Orders')}
            </h3>
            <button
              type="button"
              onClick={() => navigate('order-list')}
              className="inline-flex items-center gap-[2px] text-[12px] leading-[16px] text-[#666666]"
            >
              <span>{t('View All')}</span>
              <BrandIcon name="chevron-right" size={14} color="#666666" />
            </button>
          </div>

          <div className="grid grid-cols-5 gap-[4px]">
            {orderStatusShortcuts.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                className="flex flex-col items-center gap-[6px] py-[4px] active:opacity-75"
              >
                <div className="relative">
                  <BrandIcon
                    name={item.icon}
                    size={24}
                    color="var(--color-icon-primary)"
                  />
                  {item.badge > 0 && (
                    <span className="absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-[4px] rounded-full text-[10px] leading-none font-bold inline-flex items-center justify-center tabular-nums ring-[1.5px] ring-white shadow-xs" style={{ backgroundColor: 'var(--color-cart-badge-bg)', color: 'var(--color-cart-badge-fg)' }}>
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="text-[11px] leading-[14px] text-[#3D3D3D] whitespace-nowrap">
                  {t(item.label)}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Quick Services Card — Full-bleed 393px (0px outer margin) on MP; `My list` without badge */}
        <section
          className={`bg-card rounded-card ${
            isMp ? 'px-[16px] py-[14px]' : 'mx-[12px] p-[12px]'
          }`}
        >
          <div className="grid grid-cols-4 gap-[4px]">
            {quickServices.map((srv) => (
              <button
                key={srv.label}
                type="button"
                onClick={srv.onClick}
                className="flex flex-col items-center gap-[6px] py-[4px] relative active:opacity-75"
              >
                <BrandIcon
                  name={srv.icon}
                  size={24}
                  color="var(--color-icon-primary)"
                />
                <span className="text-[11px] leading-[14px] text-[#3D3D3D] whitespace-nowrap">
                  {t(srv.label)}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* You May Like 2-Column Adaptive Waterfall */}
        <section className="px-[12px] pt-[4px]">
          <h3 className="text-[16px] leading-[24px] font-bold text-heading font-heading mb-[10px]">
            {t('You May Like')}
          </h3>
          <div className="flex gap-[8px] items-start">
            <div className="flex-1 min-w-0 flex flex-col gap-[8px]">
              {youMayLike
                .filter((_, idx) => idx % 2 === 0)
                .map((p) => (
                  <ProductCard key={p.id} product={p} variant="waterfall" />
                ))}
            </div>
            <div className="flex-1 min-w-0 flex flex-col gap-[8px]">
              {youMayLike
                .filter((_, idx) => idx % 2 === 1)
                .map((p) => (
                  <ProductCard key={p.id} product={p} variant="waterfall" />
                ))}
            </div>
          </div>
        </section>
      </div>

      {/* Fixed Bottom Threshold + TabBar */}
      <div className="app-fixed-bar bottom-0 z-30 shadow-[0_-2px_10px_rgba(0,0,0,0.06)]">
        <ThresholdProgressBar
          variant="compact"
          onClick={() => navigate('smart-tips')}
        />
        <AppTabBar />
      </div>
    </div>
  );
};
