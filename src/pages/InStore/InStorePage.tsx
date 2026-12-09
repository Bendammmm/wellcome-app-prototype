import React, { useEffect, useRef, useState } from 'react';
import { BottomSheetDrawer } from '../../components/shared/BottomSheetDrawer';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { ProductCard } from '../../components/shared/ProductCard';
import { StorePickerContent } from '../../components/shared/StorePickerContent';
import { PICKUP_STORES, PRODUCTS } from '../../data/catalog';
import { useI18n } from '../../i18n';
import { useAppStore } from '../../store/useAppStore';
import { INSTORE_ASSETS } from './inStoreAssets';

interface ExclusiveOffer {
  id: string;
  amount: string;
  threshold: string;
  scope: string;
  iconType: 'ticket' | 'olivers' | 'kiwi';
  claimed: boolean;
}

const INITIAL_OFFERS: ExclusiveOffer[] = [
  {
    id: 'offer-1',
    amount: '$30',
    threshold: 'off on $100',
    scope: 'Click & Collect only',
    iconType: 'ticket',
    claimed: true,
  },
  {
    id: 'offer-2',
    amount: '$30',
    threshold: 'off on $500',
    scope: 'Specific brand only',
    iconType: 'olivers',
    claimed: false,
  },
  {
    id: 'offer-3',
    amount: '$30',
    threshold: 'off on $100',
    scope: 'Specific item only',
    iconType: 'kiwi',
    claimed: false,
  },
  {
    id: 'offer-4',
    amount: '$30',
    threshold: 'off on $500',
    scope: 'Brand-exclusive coupon',
    iconType: 'olivers',
    claimed: false,
  },
];

const DEFAULT_WE_STORE = {
  id: 'westwood',
  name: 'WESTWOOD (Near MTR)',
  tags: ['Click & Collect', 'Shop & Drop'],
  hours: '09:00:00-22:00:00',
  address: "3/F The Westwood, 8 Belcher's Street, HK",
  distance: '100m away',
  managerName: 'Emily',
  districtLabel: 'Island WESTWOOD',
};

const DEFAULT_MP_STORE = {
  id: 'mp-repulse-bay',
  name: 'Market Place · Repulse Bay',
  tags: ['Click & Collect', 'Shop & Drop'],
  hours: '08:00:00-22:00:00',
  address: 'Shop 109, The Pulse, 28 Beach Road, Repulse Bay',
  distance: '150m away',
  managerName: 'Emily',
  districtLabel: 'Repulse Bay Market Place',
};

const IN_STORE_FEED_IDS = [
  'belena-shiraz',
  'fuji-apple',
  'bin-180-wine',
  'nissin-bowl',
  'jumbo-blueberry',
  'zespri-kiwi',
  'us-beef-blade',
  'emina-cheese',
];

/**
 * MP Architectural 32x32 Borderless Two-Tone Quick Action Icons
 * (`#1A1A1A` primary structure + `var(--color-brand-primary)` `#28443C` / `#155D2D` accent,
 * 1.5px square/miter geometry per `docs/we-mp-icon-spec.md`).
 */
const MpTwoToneQuickIcon: React.FC<{
  kind: 'shop-drop' | 'e-stamp' | 'history' | 'list';
}> = ({ kind }) => {
  switch (kind) {
    case 'shop-drop':
      return (
        <svg
          width={32}
          height={32}
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M16 3.5L3.5 12.25H6.25V27.5H25.75V12.25H28.5L16 3.5Z"
            stroke="#1A1A1A"
            strokeWidth="2"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
          <path
            d="M12 15.5V18C12 20.2091 13.7909 22 16 22C18.2091 22 20 20.2091 20 18V15.5"
            stroke="var(--color-brand-primary)"
            strokeWidth="2.2"
            strokeLinecap="square"
          />
        </svg>
      );
    case 'e-stamp':
      return (
        <svg
          width={32}
          height={32}
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M16 2.5L19.4 5.3L23.8 4.8L25.3 8.9L29.2 11.1L28.3 15.4L30.2 19.4L27.1 22.6L26.7 27L22.3 27.6L19.6 30.8L16 28.8L12.4 30.8L9.7 27.6L5.3 27L4.9 22.6L1.8 19.4L3.7 15.4L2.8 11.1L6.7 8.9L8.2 4.8L12.6 5.3L16 2.5Z"
            stroke="#1A1A1A"
            strokeWidth="2"
            strokeLinejoin="miter"
          />
          <path
            d="M10.5 16.2L14.2 19.9L21.8 12.3"
            stroke="var(--color-brand-primary)"
            strokeWidth="2.3"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
        </svg>
      );
    case 'history':
      return (
        <svg
          width={32}
          height={32}
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M18 27.5H6.5L7.8 10.5H24.2L24.8 17.2"
            stroke="#1A1A1A"
            strokeWidth="2"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
          <path
            d="M11.5 12.5V8.5C11.5 6.01472 13.5147 4 16 4C18.4853 4 20.5 6.01472 20.5 8.5V12.5"
            stroke="#1A1A1A"
            strokeWidth="2"
            strokeLinecap="square"
          />
          <circle
            cx="23.5"
            cy="23.5"
            r="5.2"
            fill="var(--color-brand-primary)"
          />
          <path
            d="M23.5 21V23.8H26"
            stroke="#FFFFFF"
            strokeWidth="1.6"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
        </svg>
      );
    case 'list':
      return (
        <svg
          width={32}
          height={32}
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M5.5 4.5H23.5V27.5H5.5V4.5Z"
            stroke="#1A1A1A"
            strokeWidth="2"
            strokeLinejoin="miter"
          />
          <path
            d="M23.5 6.5H27.5V14.5H23.5"
            stroke="#1A1A1A"
            strokeWidth="2"
            strokeLinejoin="miter"
          />
          <path
            d="M9 11L10.6 12.6L13.2 9.8M15.5 11.2H19.8M9 16.5L10.6 18.1L13.2 15.3M15.5 16.7H19.8M9 22L10.6 23.6L13.2 20.8M15.5 22.2H19.8"
            stroke="var(--color-brand-primary)"
            strokeWidth="1.9"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
        </svg>
      );
  }
};

export const InStorePage: React.FC = () => {
  const { isTc, isMp, t } = useI18n();
  const navigate = useAppStore((s) => s.navigate);
  const goBack = useAppStore((s) => s.goBack);
  const showToast = useAppStore((s) => s.showToast);
  const globalStoreId = useAppStore((s) => s.selectedStoreId);
  const setFulfillment = useAppStore((s) => s.setFulfillment);
  const fulfillmentMode = useAppStore((s) => s.fulfillmentMode);
  const selectedAddressId = useAppStore((s) => s.selectedAddressId);

  const [activeStoreOverride, setActiveStoreOverride] = useState<string | null>(null);
  const [draftStoreId, setDraftStoreId] = useState<string>(globalStoreId);
  const [storePickerOpen, setStorePickerOpen] = useState(false);
  const [offers, setOffers] = useState<ExclusiveOffer[]>(INITIAL_OFFERS);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [feedPages, setFeedPages] = useState(2);
  const feedSentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sentinel = feedSentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setFeedPages((prev) => Math.min(prev + 1, 999));
        }
      },
      { rootMargin: '360px 0px' }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  const matchedPickup = activeStoreOverride
    ? PICKUP_STORES.find((s) => s.id === activeStoreOverride)
    : null;

  const fallbackStore = isMp ? DEFAULT_MP_STORE : DEFAULT_WE_STORE;

  const currentStore = matchedPickup
    ? {
        id: matchedPickup.id,
        name: isMp
          ? matchedPickup.name.replace(/^Wellcome\b/i, 'Market Place')
          : matchedPickup.name,
        tags: ['Click & Collect', 'Shop & Drop'],
        hours: '09:00:00-22:00:00',
        address: matchedPickup.address,
        distance: `${matchedPickup.distance} away`,
        managerName: 'Emily',
        districtLabel: isMp
          ? matchedPickup.name.replace(/^Wellcome\b/i, 'Market Place')
          : matchedPickup.name,
      }
    : fallbackStore;

  const baseFeedProducts = IN_STORE_FEED_IDS.map((id) =>
    PRODUCTS.find((p) => p.id === id)
  ).filter((p): p is (typeof PRODUCTS)[number] => Boolean(p));

  const expandedFeed = Array.from({ length: feedPages }, (_, pageIdx) =>
    baseFeedProducts.map((product, idx) => ({
      product,
      renderKey: `instore-p${pageIdx}-i${idx}-${product.id}`,
    }))
  ).flat();

  const handleToggleOffer = (offerId: string) => {
    const target = offers.find((o) => o.id === offerId);
    if (!target) return;
    if (target.claimed) {
      showToast(t('Offer ready to apply in Cart'));
      navigate('cart');
      return;
    }
    setOffers((prev) =>
      prev.map((o) => (o.id === offerId ? { ...o, claimed: true } : o))
    );
    showToast(
      isTc
        ? `已領取 ${target.amount}（${t(target.threshold)}）優惠券`
        : `Claimed ${target.amount} ${target.threshold} coupon`
    );
  };

  const handleToggleLike = (id: string, name: string) => {
    setLikedIds((prev) => {
      const exists = prev.includes(id);
      const displayName = t(name);
      showToast(
        exists
          ? isTc
            ? `已將「${displayName}」從收藏移除`
            : `Removed ${name} from favourites`
          : isTc
            ? `已收藏「${displayName}」`
            : `Saved ${name} to favourites`
      );
      return exists ? prev.filter((item) => item !== id) : [...prev, id];
    });
  };

  const handleOpenStorePicker = () => {
    setDraftStoreId(activeStoreOverride ?? globalStoreId);
    setStorePickerOpen(true);
  };

  const handleConfirmStore = () => {
    setActiveStoreOverride(draftStoreId);
    setFulfillment(fulfillmentMode, selectedAddressId, draftStoreId);
    setStorePickerOpen(false);
    const picked = PICKUP_STORES.find((s) => s.id === draftStoreId);
    if (picked) {
      const name = isMp
        ? picked.name.replace(/^Wellcome\b/i, 'Market Place')
        : picked.name;
      showToast(isTc ? `已切換至 ${t(name)}` : `Switched to ${name}`);
    }
  };

  const quickActions: {
    id: 'shop-drop' | 'e-stamp' | 'history' | 'list';
    label: string;
    icon: string;
    sizeClass: string;
    onClick: () => void;
  }[] = [
    {
      id: 'shop-drop',
      label: t('Shop & Drop'),
      icon: INSTORE_ASSETS.iconShopDrop,
      sizeClass: 'w-[35px] h-[35px]',
      onClick: () =>
        showToast(t('Shop & Drop: Scan at checkout and we deliver to your door')),
    },
    {
      id: 'e-stamp',
      label: t('E-stamp'),
      icon: INSTORE_ASSETS.iconEstamp,
      sizeClass: 'w-[30px] h-[30px]',
      onClick: () =>
        showToast(t('You have 12 E-stamps available to redeem in-store')),
    },
    {
      id: 'history',
      label: t('Shopping History'),
      icon: INSTORE_ASSETS.iconHistory,
      sizeClass: 'w-[35px] h-[35px]',
      onClick: () => navigate('shopping-list'),
    },
    {
      id: 'list',
      label: t('Shopping List'),
      icon: INSTORE_ASSETS.iconShoppingList,
      sizeClass: 'w-[35px] h-[35px]',
      onClick: () => navigate('shopping-list'),
    },
  ];

  const renderHeartAction = (product: (typeof PRODUCTS)[number]) => {
    const isLiked = likedIds.includes(product.id);
    return (
      <button
        type="button"
        aria-label="Favourite product"
        onClick={(e) => {
          e.stopPropagation();
          handleToggleLike(product.id, product.name);
        }}
        className={`w-[32px] h-[32px] flex items-center justify-center rounded-xs-token transition-transform active:scale-90 ${
          isLiked ? 'bg-brand-50' : ''
        }`}
      >
        <BrandIcon
          name={isLiked ? 'heart-solid' : 'heart-outline'}
          size={20}
          color={isLiked ? 'var(--color-brand-primary)' : '#1A1A1A'}
        />
      </button>
    );
  };

  return (
    <div className="min-h-dvh bg-canvas pb-[28px] relative">
      {/* Hero Storefront Image + Floating Top Bar */}
      <div className="relative w-full h-[245px] overflow-hidden bg-[#1D322C]">
        <img
          src={isMp ? '/assets/figma/mp/quality-bg.png' : INSTORE_ASSETS.storeHero}
          alt={t(currentStore.name)}
          className="w-full h-full object-cover"
        />
        {isMp && (
          <>
            <div className="absolute inset-0 bg-gradient-to-t from-[#162823]/80 via-[#162823]/25 to-black/25 pointer-events-none" />
            <div className="absolute left-[16px] bottom-[38px] z-[5] pointer-events-none">
              <p className="text-[10px] tracking-[0.22em] uppercase text-[#C9A66B] font-semibold">
                {isTc ? '環球精品超市旗艦店' : 'FLAGSHIP GROCER'}
              </p>
              <p
                className="text-[22px] leading-[28px] text-white mt-[2px]"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                Market Place
              </p>
            </div>
          </>
        )}
        {/* Floating Back & Share Buttons */}
        <div className="absolute top-[max(12px,env(safe-area-inset-top))] left-0 right-0 px-[16px] flex items-center justify-between z-10">
          <button
            type="button"
            aria-label="Go back"
            onClick={goBack}
            className="w-[36px] h-[36px] rounded-full bg-white/95 shadow-[0_2px_8px_rgba(0,0,0,0.12)] flex items-center justify-center active:scale-95 transition-transform"
          >
            <BrandIcon name="chevron-left" size={20} color="#1A1A1A" />
          </button>
          <button
            type="button"
            aria-label="Share store"
            onClick={() =>
              showToast(
                isTc
                  ? `已分享「${t(currentStore.name)}」門市連結`
                  : `Shared ${currentStore.name} store link`
              )
            }
            className="w-[36px] h-[36px] rounded-full bg-white/95 shadow-[0_2px_8px_rgba(0,0,0,0.12)] flex items-center justify-center active:scale-95 transition-transform"
          >
            <BrandIcon name="share" size={18} color="#1A1A1A" />
          </button>
        </div>
      </div>

      {/* Store Information Sheet overlapping Hero */}
      <div className="-mt-[24px] relative z-10 flex flex-col">
        <div
          className="rounded-t-[var(--radius-lg)] mp-edge-stack px-[8px] pt-[12px] pb-[8px] flex flex-col gap-[8px]"
          style={{
            background:
              'linear-gradient(180deg, var(--color-surface-card) 0px, var(--color-surface-card) 120px, var(--color-surface-canvas) 196px)',
          }}
        >
          {/* Store Details Block */}
          <div className="px-[12px] py-[8px] flex flex-col gap-[12px]">
            <div className="flex flex-col gap-[8px]">
              <button
                type="button"
                onClick={handleOpenStorePicker}
                className="flex items-center gap-[8px] text-left active:opacity-75"
              >
                <h1 className="text-[16px] leading-[24px] font-bold font-heading text-heading">
                  {t(currentStore.name)}
                </h1>
                <BrandIcon
                  name="chevron-down"
                  size={16}
                  color="#1A1A1A"
                  className="shrink-0"
                />
              </button>

              <div className="flex items-center gap-[8px]">
                {currentStore.tags.map((tag) => (
                  <span
                    key={tag}
                    className="bg-brand-50 text-brand text-[10px] leading-[14px] px-[6px] py-[2px] rounded-xs-token font-medium"
                  >
                    {t(tag)}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-[4px]">
                <BrandIcon
                  name="time-outline"
                  size={14}
                  color="#666666"
                  className="shrink-0"
                />
                <span className="text-[12px] leading-[16px] text-[#666666]">
                  {currentStore.hours}
                </span>
              </div>
            </div>

            {/* Address Row */}
            <div className="border-t border-[#E0E0E0] pt-[12px] flex items-center gap-[8px]">
              <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
                <p className="text-[14px] leading-[20px] text-[#3D3D3D] truncate">
                  {t(currentStore.address)}
                </p>
                <div className="flex items-center gap-[4px]">
                  <BrandIcon
                    name="map-pin"
                    size={14}
                    color="#666666"
                    className="shrink-0"
                  />
                  <span className="text-[12px] leading-[16px] text-[#666666]">
                    {t(currentStore.distance)}
                  </span>
                </div>
              </div>
              <button
                type="button"
                aria-label="Open directions"
                onClick={() =>
                  showToast(
                    isTc
                      ? `前往 ${t(currentStore.name)}（${t(currentStore.distance)}）路線`
                      : `Directions to ${currentStore.name} (${currentStore.distance})`
                  )
                }
                className="w-[30px] h-[30px] flex items-center justify-center rounded-full active:bg-subtle shrink-0"
              >
                <BrandIcon
                  name="navigation"
                  size={18}
                  color="var(--color-brand-primary)"
                />
              </button>
            </div>
          </div>

          {/* 4-Column Quick Action Category Card (Borderless 32px two-tone icons on MP) */}
          <div className="bg-card rounded-card px-[4px] py-[12px] shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
            <div className="grid grid-cols-4 gap-[2px]">
              {quickActions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  className="flex flex-col items-center gap-[4px] active:opacity-75 transition-opacity"
                >
                  <div className="w-[44px] h-[44px] flex items-center justify-center">
                    {isMp ? (
                      <MpTwoToneQuickIcon kind={item.id} />
                    ) : (
                      <img
                        src={item.icon}
                        alt={item.label}
                        className={`${item.sizeClass} object-contain`}
                      />
                    )}
                  </div>
                  <span className="text-[13px] leading-[18px] font-normal text-[#3D3D3D] text-center px-0.5">
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Exclusive Offers Module — Semicircular-notched white ticket SVG across WE & MP */}
          <div className="bg-card rounded-card overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
            <div className="px-[12px] py-[8px] flex items-center justify-between">
              <h2 className="text-[16px] leading-[24px] font-bold font-heading text-heading">
                {t("Nicole's Exclusive Offers")}
              </h2>
              <button
                type="button"
                onClick={() => showToast(t('Viewing all exclusive in-store offers'))}
                className="flex items-center gap-[4px] py-[8px] text-[12px] leading-[16px] font-semibold text-[#3D3D3D] active:opacity-70"
              >
                <span>{t('See all')}</span>
                <BrandIcon name="chevron-right" size={16} color="#3D3D3D" />
              </button>
            </div>

            <div className="flex gap-[8px] overflow-x-auto no-scrollbar px-[12px] pt-[8px] pb-[12px]">
              {offers.map((offer) => (
                <div
                  key={offer.id}
                  className="relative w-[106px] h-[182px] shrink-0 flex flex-col items-center pt-[8px] px-[8px] pb-[8px]"
                >
                  <img
                    src={INSTORE_ASSETS.couponDesign}
                    alt=""
                    className="absolute inset-[-4.4%_-11.32%_-8.79%_-11.32%] w-[122.64%] h-[113.19%] max-w-none pointer-events-none select-none"
                  />

                  {/* Coupon Icon */}
                  <div className="relative z-10 h-[36px] w-full flex items-center justify-center shrink-0">
                    {offer.iconType === 'ticket' && (
                      <div className="w-[36px] h-[36px] rounded-card bg-brand-50 flex items-center justify-center">
                        <BrandIcon
                          name="promo-outline"
                          size={22}
                          color="var(--color-brand-primary)"
                        />
                      </div>
                    )}
                    {offer.iconType === 'olivers' && (
                      <img
                        src={INSTORE_ASSETS.oliversBrandIcon}
                        alt="Oliver's"
                        className="w-[70px] h-[70px] object-contain -mt-[4px]"
                      />
                    )}
                    {offer.iconType === 'kiwi' && (
                      <img
                        src={INSTORE_ASSETS.kiwiOfferPhoto}
                        alt="Zespri Kiwi"
                        className="w-[36px] h-[36px] object-contain"
                      />
                    )}
                  </div>

                  {/* Offer Value & Action */}
                  <div className="relative z-10 flex-1 w-full flex flex-col justify-between items-center mt-[2px]">
                    <div className="text-center w-full flex flex-col gap-[4px]">
                      <div>
                        <p className="text-[16px] leading-[24px] font-bold font-price text-heading">
                          {offer.amount}
                        </p>
                        <p className="text-[13px] leading-[18px] font-normal text-[#3D3D3D]">
                          {t(offer.threshold)}
                        </p>
                      </div>
                      <p className="text-[11px] leading-[15px] font-normal text-[#666666] line-clamp-2">
                        {t(offer.scope)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleOffer(offer.id)}
                      className={`w-full h-[32px] rounded-btn text-[12px] leading-[16px] font-semibold flex items-center justify-center transition-colors active:opacity-80 ${
                        offer.claimed
                          ? 'border border-[#C7C7C7] bg-card text-[#1A1A1A]'
                          : 'bg-brand-50 text-brand'
                      }`}
                    >
                      {t(offer.claimed ? 'Use' : 'Get')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Store Manager Emily Card (Deep pine apron + warm beige circle on MP) */}
          <div className="bg-card rounded-card h-[168px] relative overflow-clip shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
            {isMp ? (
              <span
                aria-hidden="true"
                className="absolute right-[-36px] top-[30px] w-[191px] h-[191px] rounded-full pointer-events-none select-none"
                style={{
                  background:
                    'linear-gradient(180deg, #F1ECE1 0%, #FAF8F3 72%, #FFFFFF 100%)',
                }}
              />
            ) : (
              <img
                src={INSTORE_ASSETS.managerCircleBg}
                alt=""
                className="absolute right-[-36px] top-[30px] w-[191px] h-[191px] pointer-events-none select-none"
              />
            )}
            <img
              src={INSTORE_ASSETS.managerPhoto}
              alt={currentStore.managerName}
              className="absolute right-0 top-[12px] w-[143px] h-[156px] object-cover object-top pointer-events-none select-none"
            />
            <div className="relative z-10 h-full flex flex-col justify-center items-start gap-[16px] pl-[16px] w-[245px]">
              <div className="flex flex-col gap-[8px]">
                <h2 className="text-[16px] leading-[24px] font-bold font-heading text-heading">
                  {isTc
                    ? `你好，我是 ${currentStore.managerName}！`
                    : `Hello, I'm ${currentStore.managerName}!`}
                </h2>
                <p className="text-[14px] leading-[20px] font-normal text-[#3D3D3D]">
                  {isTc ? (
                    <>
                      你的 {t(currentStore.districtLabel)} 店長。有任何疑問或需要協助？
                      <br />
                      隨時樂意為你效勞。
                    </>
                  ) : (
                    <>
                      Your {currentStore.districtLabel} manager. Have a question or
                      need a hand?
                      <br />
                      I&apos;m here to help.
                    </>
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  showToast(
                    isTc
                      ? `已連接店長 ${currentStore.managerName} 對話`
                      : `Chat started with store manager ${currentStore.managerName}`
                  )
                }
                className="bg-brand text-on-brand h-[32px] px-[12px] rounded-btn text-[12px] leading-[16px] font-semibold flex items-center justify-center active:opacity-90"
              >
                {t("Let's chat")}
              </button>
            </div>
          </div>
        </div>

        {/* You May Like — Shared Adaptive 2-Column Infinite Masonry Waterfall */}
        <section className="px-[8px] flex flex-col gap-[8px]">
          <div className="px-[8px] py-[12px]">
            <h2 className="text-[16px] leading-[24px] font-bold font-heading text-heading">
              {t('You May Like')}
            </h2>
          </div>

          <div className="flex gap-[8px] items-start">
            <div className="flex-1 min-w-0 flex flex-col gap-[8px]">
              {expandedFeed
                .filter((_, idx) => idx % 2 === 0)
                .map(({ product, renderKey }) => (
                  <ProductCard
                    key={renderKey}
                    product={product}
                    variant="waterfall"
                    actionSlot={renderHeartAction(product)}
                  />
                ))}
            </div>

            <div className="flex-1 min-w-0 flex flex-col gap-[8px]">
              {expandedFeed
                .filter((_, idx) => idx % 2 === 1)
                .map(({ product, renderKey }) => (
                  <ProductCard
                    key={renderKey}
                    product={product}
                    variant="waterfall"
                    actionSlot={renderHeartAction(product)}
                  />
                ))}
            </div>
          </div>
          <div
            ref={feedSentinelRef}
            className="py-4 text-center text-[11px] text-[#858585]"
          >
            {t('Loading more products…')}
          </div>
        </section>
      </div>

      {/* Store-Only Picker Drawer */}
      <BottomSheetDrawer
        open={storePickerOpen}
        onClose={() => setStorePickerOpen(false)}
        title={t('Select Store')}
        hideHeaderBorder
        maxHeightClass="max-h-[90dvh]"
        footer={
          <button
            type="button"
            onClick={handleConfirmStore}
            className="w-full h-[46px] rounded-btn bg-brand text-on-brand text-[15px] font-bold active:opacity-90 transition-opacity"
          >
            {t('Continue')}
          </button>
        }
      >
        <StorePickerContent
          selectedStoreId={draftStoreId}
          onSelectStore={setDraftStoreId}
        />
      </BottomSheetDrawer>
    </div>
  );
};
