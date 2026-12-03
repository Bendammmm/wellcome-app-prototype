import React, { useEffect, useRef, useState } from 'react';
import { BottomSheetDrawer } from '../../components/shared/BottomSheetDrawer';
import { ProductCard } from '../../components/shared/ProductCard';
import { StorePickerContent } from '../../components/shared/StorePickerContent';
import { PICKUP_STORES, PRODUCTS } from '../../data/catalog';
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

const DEFAULT_STORE = {
  id: 'westwood',
  name: 'WESTWOOD (Near MTR)',
  tags: ['Click & Collect', 'Shop & Drop'],
  hours: '09:00:00-22:00:00',
  address: "3/F The Westwood, 8 Belcher's Street, HK",
  distance: '100m away',
  managerName: 'Emily',
  districtLabel: 'Island WESTWOOD',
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

export const InStorePage: React.FC = () => {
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

  const currentStore = matchedPickup
    ? {
        id: matchedPickup.id,
        name: matchedPickup.name,
        tags: ['Click & Collect', 'Shop & Drop'],
        hours: '09:00:00-22:00:00',
        address: matchedPickup.address,
        distance: `${matchedPickup.distance} away`,
        managerName: 'Emily',
        districtLabel: matchedPickup.name,
      }
    : DEFAULT_STORE;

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
      showToast('Offer ready to apply in Cart');
      navigate('cart');
      return;
    }
    setOffers((prev) =>
      prev.map((o) => (o.id === offerId ? { ...o, claimed: true } : o))
    );
    showToast(`Claimed ${target.amount} ${target.threshold} coupon`);
  };

  const handleToggleLike = (id: string, name: string) => {
    setLikedIds((prev) => {
      const exists = prev.includes(id);
      showToast(exists ? `Removed ${name} from favourites` : `Saved ${name} to favourites`);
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
      showToast(`Switched to ${picked.name}`);
    }
  };

  return (
    <div className="min-h-dvh bg-[#F7F7F7] pb-[28px] relative">
      {/* Hero Storefront Image + Floating Top Bar (Figma 3005:319901 -> 2959:315795) */}
      <div className="relative w-full h-[245px] overflow-hidden bg-[#222]">
        <img
          src={INSTORE_ASSETS.storeHero}
          alt={currentStore.name}
          className="w-full h-full object-cover"
        />
        {/* Floating Back & Share Buttons */}
        <div className="absolute top-[max(12px,env(safe-area-inset-top))] left-0 right-0 px-[16px] flex items-center justify-between z-10">
          <button
            type="button"
            aria-label="Go back"
            onClick={goBack}
            className="w-[36px] h-[36px] rounded-full bg-white/95 shadow-[0_2px_8px_rgba(0,0,0,0.12)] flex items-center justify-center active:scale-95 transition-transform"
          >
            <img
              src={INSTORE_ASSETS.chevronLeft}
              alt=""
              className="w-[20px] h-[20px] object-contain"
            />
          </button>
          <button
            type="button"
            aria-label="Share store"
            onClick={() => showToast(`Shared ${currentStore.name} store link`)}
            className="w-[36px] h-[36px] rounded-full bg-white/95 shadow-[0_2px_8px_rgba(0,0,0,0.12)] flex items-center justify-center active:scale-95 transition-transform"
          >
            <img
              src={INSTORE_ASSETS.share}
              alt=""
              className="w-[20px] h-[20px] object-contain"
            />
          </button>
        </div>
      </div>

      {/* Store Information Sheet overlapping Hero: top white-to-#F7F7F7 gradient, cards sit cleanly on #F7F7F7 */}
      <div className="-mt-[24px] relative z-10 flex flex-col">
        <div
          className="rounded-t-[12px] px-[8px] pt-[12px] pb-[8px] flex flex-col gap-[8px]"
          style={{
            background: 'linear-gradient(180deg, #FFFFFF 0px, #FFFFFF 120px, #F7F7F7 196px)',
          }}
        >
          {/* Store Details Block (2963:315865) */}
          <div className="px-[12px] py-[8px] flex flex-col gap-[12px]">
            {/* Store Summary */}
            <div className="flex flex-col gap-[8px]">
              <button
                type="button"
                onClick={handleOpenStorePicker}
                className="flex items-center gap-[8px] text-left active:opacity-75"
              >
                <h1 className="text-[16px] leading-[24px] font-bold text-[#1A1A1A]">
                  {currentStore.name}
                </h1>
                <img
                  src={INSTORE_ASSETS.expandStoreDetails}
                  alt="Switch store"
                  className="w-[16px] h-[16px] object-contain shrink-0"
                />
              </button>

              {/* Store Labels */}
              <div className="flex items-center gap-[8px]">
                {currentStore.tags.map((tag) => (
                  <span
                    key={tag}
                    className="bg-[#FFF6F5] text-[#E40032] text-[10px] leading-[14px] px-[4px] py-[2px] rounded-[4px]"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Opening Hours */}
              <div className="flex items-center gap-[4px]">
                <img
                  src={INSTORE_ASSETS.clockOutline}
                  alt=""
                  className="w-[14px] h-[14px] object-contain shrink-0"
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
                  {currentStore.address}
                </p>
                <div className="flex items-center gap-[4px]">
                  <img
                    src={INSTORE_ASSETS.locationPin}
                    alt=""
                    className="w-[14px] h-[14px] object-contain shrink-0"
                  />
                  <span className="text-[12px] leading-[16px] text-[#666666]">
                    {currentStore.distance}
                  </span>
                </div>
              </div>
              <button
                type="button"
                aria-label="Open directions"
                onClick={() => showToast(`Directions to ${currentStore.name} (${currentStore.distance})`)}
                className="w-[28px] h-[28px] flex items-center justify-center rounded-full active:bg-[#F5F5F5] shrink-0"
              >
                <img
                  src={INSTORE_ASSETS.directionsArrow}
                  alt=""
                  className="w-[20px] h-[20px] object-contain"
                />
              </button>
            </div>
          </div>

          {/* 4-Column Quick Action Category Card (Figma 3005:319648 / 8612:77033) */}
          <div className="bg-white rounded-[12px] px-[4px] py-[12px] shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
            <div className="grid grid-cols-4 gap-[2px]">
              {[
                {
                  id: 'shop-drop',
                  label: 'Shop & Drop',
                  icon: INSTORE_ASSETS.iconShopDrop,
                  sizeClass: 'w-[35px] h-[35px]',
                  onClick: () => showToast('Shop & Drop: Scan at checkout and we deliver to your door'),
                },
                {
                  id: 'e-stamp',
                  label: 'E-stamp',
                  icon: INSTORE_ASSETS.iconEstamp,
                  sizeClass: 'w-[30px] h-[30px]',
                  onClick: () => showToast('You have 12 E-stamps available to redeem in-store'),
                },
                {
                  id: 'history',
                  label: 'Shopping History',
                  icon: INSTORE_ASSETS.iconHistory,
                  sizeClass: 'w-[35px] h-[35px]',
                  onClick: () => navigate('shopping-list'),
                },
                {
                  id: 'list',
                  label: 'Shopping List',
                  icon: INSTORE_ASSETS.iconShoppingList,
                  sizeClass: 'w-[35px] h-[35px]',
                  onClick: () => navigate('shopping-list'),
                },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  className="flex flex-col items-center gap-[4px] active:opacity-75 transition-opacity"
                >
                  <div className="w-[48px] h-[48px] rounded-[8px] flex items-center justify-center">
                    <img
                      src={item.icon}
                      alt={item.label}
                      className={`${item.sizeClass} object-contain`}
                    />
                  </div>
                  <span className="text-[14px] leading-[20px] font-normal text-[#3D3D3D] text-center px-0.5">
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Nicole's Exclusive Offers Module (Figma 2996:317720 / 8612:77121) */}
          <div className="bg-white rounded-[12px] overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
            <div className="px-[12px] py-[8px] flex items-center justify-between">
              <h2 className="text-[16px] leading-[24px] font-bold text-[#1A1A1A]">
                Nicole&apos;s Exclusive Offers
              </h2>
              <button
                type="button"
                onClick={() => showToast('Viewing all exclusive in-store offers')}
                className="flex items-center gap-[4px] py-[8px] text-[12px] leading-[16px] font-semibold text-[#3D3D3D] active:opacity-70"
              >
                <span>See all</span>
                <img
                  src={INSTORE_ASSETS.chevronRight}
                  alt=""
                  className="w-[16px] h-[16px] object-contain"
                />
              </button>
            </div>

            <div className="flex gap-[8px] overflow-x-auto no-scrollbar px-[12px] pt-[8px] pb-[12px]">
              {offers.map((offer) => (
                <div
                  key={offer.id}
                  className="relative w-[106px] h-[182px] shrink-0 flex flex-col items-center pt-[8px] px-[8px] pb-[8px]"
                >
                  {/* Ticket SVG Background */}
                  <img
                    src={INSTORE_ASSETS.couponDesign}
                    alt=""
                    className="absolute inset-[-4.4%_-11.32%_-8.79%_-11.32%] w-[122.64%] h-[113.19%] max-w-none pointer-events-none select-none"
                  />

                  {/* Coupon Icon */}
                  <div className="relative z-10 h-[36px] w-full flex items-center justify-center shrink-0">
                    {offer.iconType === 'ticket' && (
                      <div className="w-[36px] h-[36px] rounded-[8px] bg-[#FFE2E0] flex items-center justify-center">
                        <img
                          src={INSTORE_ASSETS.welcomeOfferIcon}
                          alt=""
                          className="w-[24px] h-[24px] object-contain"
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
                        <p className="text-[16px] leading-[24px] font-bold text-[#1A1A1A]">
                          {offer.amount}
                        </p>
                        <p className="text-[14px] leading-[20px] font-normal text-[#3D3D3D]">
                          {offer.threshold}
                        </p>
                      </div>
                      <p className="text-[12px] leading-[16px] font-normal text-[#666666] line-clamp-2">
                        {offer.scope}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleOffer(offer.id)}
                      className={`w-full h-[32px] rounded-[4px] text-[12px] leading-[16px] font-semibold flex items-center justify-center transition-colors active:opacity-80 ${
                        offer.claimed
                          ? 'border border-[#C7C7C7] bg-white text-[#1A1A1A]'
                          : 'bg-[#FFF6F5] text-[#E40032]'
                      }`}
                    >
                      {offer.claimed ? 'Use' : 'Get'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Store Manager Card (Figma 5995:296155 / 8612:77267) — Let's chat click disabled for now */}
          <div className="bg-white rounded-[12px] h-[168px] relative overflow-clip shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
            <img
              src={INSTORE_ASSETS.managerCircleBg}
              alt=""
              className="absolute right-[-36px] top-[30px] w-[191px] h-[191px] pointer-events-none select-none"
            />
            <img
              src={INSTORE_ASSETS.managerPhoto}
              alt={currentStore.managerName}
              className="absolute right-0 top-[12px] w-[143px] h-[156px] object-cover object-top pointer-events-none select-none"
            />
            <div className="relative z-10 h-full flex flex-col justify-center items-start gap-[16px] pl-[16px] w-[245px]">
              <div className="flex flex-col gap-[8px]">
                <h2 className="text-[16px] leading-[24px] font-bold text-[#1A1A1A]">
                  Hello, I&apos;m {currentStore.managerName}!
                </h2>
                <p className="text-[14px] leading-[20px] font-normal text-[#3D3D3D]">
                  Your {currentStore.districtLabel} manager. Have a question or need a hand?
                  <br />
                  I&apos;m here to help.
                </p>
              </div>
              <button
                type="button"
                className="bg-[#E40032] text-white h-[32px] px-[12px] rounded-[4px] text-[12px] leading-[16px] font-semibold flex items-center justify-center cursor-default"
              >
                Let&apos;s chat
              </button>
            </div>
          </div>
        </div>

        {/* You May Like — Shared Adaptive 2-Column Infinite Masonry Waterfall (reuses ProductCard) */}
        <section className="px-[8px] flex flex-col gap-[8px]">
          <div className="px-[8px] py-[12px]">
            <h2 className="text-[16px] leading-[24px] font-bold text-[#1A1A1A]">
              You May Like
            </h2>
          </div>

          <div className="flex gap-[8px] items-start">
            <div className="flex-1 min-w-0 flex flex-col gap-[8px]">
              {expandedFeed
                .filter((_, idx) => idx % 2 === 0)
                .map(({ product, renderKey }) => {
                  const isLiked = likedIds.includes(product.id);
                  return (
                    <ProductCard
                      key={renderKey}
                      product={product}
                      variant="waterfall"
                      actionSlot={
                        <button
                          type="button"
                          aria-label="Favourite product"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleLike(product.id, product.name);
                          }}
                          className={`w-[32px] h-[32px] flex items-center justify-center rounded-[4px] transition-transform active:scale-90 ${
                            isLiked ? 'bg-[#FFF0F2]' : ''
                          }`}
                        >
                          <img
                            src={INSTORE_ASSETS.heartOutline}
                            alt=""
                            className="w-[20px] h-[20px] object-contain"
                            style={
                              isLiked
                                ? {
                                    filter:
                                      'invert(15%) sepia(96%) saturate(5850%) hue-rotate(342deg) brightness(91%) contrast(106%)',
                                  }
                                : undefined
                            }
                          />
                        </button>
                      }
                    />
                  );
                })}
            </div>

            <div className="flex-1 min-w-0 flex flex-col gap-[8px]">
              {expandedFeed
                .filter((_, idx) => idx % 2 === 1)
                .map(({ product, renderKey }) => {
                  const isLiked = likedIds.includes(product.id);
                  return (
                    <ProductCard
                      key={renderKey}
                      product={product}
                      variant="waterfall"
                      actionSlot={
                        <button
                          type="button"
                          aria-label="Favourite product"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleLike(product.id, product.name);
                          }}
                          className={`w-[32px] h-[32px] flex items-center justify-center rounded-[4px] transition-transform active:scale-90 ${
                            isLiked ? 'bg-[#FFF0F2]' : ''
                          }`}
                        >
                          <img
                            src={INSTORE_ASSETS.heartOutline}
                            alt=""
                            className="w-[20px] h-[20px] object-contain"
                            style={
                              isLiked
                                ? {
                                    filter:
                                      'invert(15%) sepia(96%) saturate(5850%) hue-rotate(342deg) brightness(91%) contrast(106%)',
                                  }
                                : undefined
                            }
                          />
                        </button>
                      }
                    />
                  );
                })}
            </div>
          </div>
          <div ref={feedSentinelRef} className="py-4 text-center text-[11px] text-[#858585]">
            Loading more products…
          </div>
        </section>
      </div>

      {/* Store-Only Picker Drawer (reuses StorePickerContent from Home FulfillmentSheet, NO Delivery/Pickup tabs) */}
      <BottomSheetDrawer
        open={storePickerOpen}
        onClose={() => setStorePickerOpen(false)}
        title="Select Store"
        hideHeaderBorder
        maxHeightClass="max-h-[90dvh]"
        footer={
          <button
            type="button"
            onClick={handleConfirmStore}
            className="w-full h-[46px] rounded-[10px] bg-[#E40032] text-white text-[15px] font-bold active:opacity-90 transition-opacity"
          >
            Continue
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
