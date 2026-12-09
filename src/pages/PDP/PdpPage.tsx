import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ASSETS, ICONS, PRODUCTS, getProductById } from '../../data/catalog';
import { getTotalCartCount, useAppStore } from '../../store/useAppStore';
import { useEffectiveTheme } from '../../theme/themeConfig';
import { tc, useI18n } from '../../i18n/mpTc';
import { BottomSheetDrawer } from '../../components/shared/BottomSheetDrawer';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { BrandStatement } from '../../components/shared/BrandStatement';
import { CountdownTimer } from '../../components/shared/CountdownTimer';
import { PriceBlock } from '../../components/shared/PriceBlock';
import { ProductBadge } from '../../components/shared/ProductBadge';
import { ProductCard } from '../../components/shared/ProductCard';
import { PromoTag } from '../../components/shared/PromoTag';

const ANCHOR_TABS = [
  { id: 'pdp-overview', label: 'Overview' },
  { id: 'pdp-offers', label: 'Offer(s)' },
  { id: 'pdp-reviews', label: 'Reviews' },
  { id: 'pdp-details', label: 'Details' },
  { id: 'pdp-recommend', label: 'Recommend' },
] as const;

export const PdpPage: React.FC = () => {
  const activeProductId = useAppStore((s) => s.activeProductId);
  const goBack = useAppStore((s) => s.goBack);
  const navigate = useAppStore((s) => s.navigate);
  const submitSearch = useAppStore((s) => s.submitSearch);
  const fulfillmentMode = useAppStore((s) => s.fulfillmentMode);
  const setFulfillment = useAppStore((s) => s.setFulfillment);
  const addToCart = useAppStore((s) => s.addToCart);
  const wishlistIds = useAppStore((s) => s.wishlistIds);
  const toggleWishlist = useAppStore((s) => s.toggleWishlist);
  const showToast = useAppStore((s) => s.showToast);
  const t = useEffectiveTheme();
  const { isTc, t: i18n } = useI18n();
  const isMp = t.isMp;
  const pdpStepperBtnColor = t.isMpOpt1 ? 'var(--color-blue-400)' : '#1A1A1A';
  const totalCartCount = useAppStore((s) => getTotalCartCount(s.cartItems));

  const product = getProductById(activeProductId);
  const isWishlisted = wishlistIds.includes(product.id);

  // Default to Case Deal (6x1lt) on Belena wine matching Figma 2329:176042
  const defaultVariantId =
    product.variants?.find((v) => v.id === '6x1lt')?.id ?? product.variants?.[0]?.id;

  const [selectedVariantId, setSelectedVariantId] = useState<string | undefined>(
    defaultVariantId
  );
  const [slideIndex, setSlideIndex] = useState(0);
  const [pendingQty, setPendingQty] = useState(1);
  const [scrolled, setScrolled] = useState(false);
  const [activeAnchor, setActiveAnchor] = useState<string>('pdp-overview');
  const [detailsOpen, setDetailsOpen] = useState(true);

  const [optionDrawerOpen, setOptionDrawerOpen] = useState(false);
  const [deliveryDrawerOpen, setDeliveryDrawerOpen] = useState(false);
  const [afterAddedOpen, setAfterAddedOpen] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);

  const mpHeadingStyle: React.CSSProperties | undefined = isMp
    ? { fontFamily: t.headingFont, color: t.headingColor }
    : undefined;
  const padX = isMp ? 'px-[16px]' : 'px-[12px]';
  const padAll = isMp ? 'p-[16px]' : 'p-[12px]';

  useEffect(() => {
    setSelectedVariantId(defaultVariantId);
    setSlideIndex(0);
    setPendingQty(1);
  }, [activeProductId, defaultVariantId]);

  useEffect(() => {
    const scroller = rootRef.current?.closest('.app-viewport-scroller') as HTMLElement | null;
    const onScroll = () => {
      const y = scroller ? scroller.scrollTop : window.scrollY;
      setScrolled(y > 220);
      const containerTop = scroller ? scroller.getBoundingClientRect().top : 0;
      const ids = ['pdp-recommend', 'pdp-details', 'pdp-reviews', 'pdp-offers', 'pdp-overview'];
      for (const id of ids) {
        const el = rootRef.current?.querySelector<HTMLElement>(`#${id}`) ?? document.getElementById(id);
        if (el && el.getBoundingClientRect().top - containerTop <= 140) {
          setActiveAnchor(id);
          break;
        }
      }
    };
    onScroll();
    const target: HTMLElement | Window = scroller ?? window;
    target.addEventListener('scroll', onScroll, { passive: true });
    return () => target.removeEventListener('scroll', onScroll);
  }, [activeProductId]);

  const activeVariant = product.variants?.find((v) => v.id === selectedVariantId);
  const activePrice = activeVariant ? activeVariant.price : product.price;
  const activeOriginalPrice = activeVariant?.isCaseDeal
    ? undefined
    : activeVariant?.originalPrice ?? product.originalPrice;
  const activeUnitPrice = activeVariant?.unitPriceText ?? product.unitPriceText;
  const displayActiveTitle = activeVariant
    ? tc(activeVariant.fullTitle, isTc)
    : isTc && product.nameTc
      ? product.nameTc
      : tc(product.name, isTc);
  const displayDescription =
    isTc && product.descriptionTc
      ? product.descriptionTc
      : product.description
        ? tc(product.description, isTc)
        : undefined;

  const galleryImages =
    product.gallery && product.gallery.length > 0 ? product.gallery : [product.image];

  const handleScrollTo = (id: string) => {
    setActiveAnchor(id);
    const scroller = rootRef.current?.closest('.app-viewport-scroller') as HTMLElement | null;
    const el = rootRef.current?.querySelector<HTMLElement>(`#${id}`) ?? document.getElementById(id);
    if (!el) return;
    if (scroller) {
      const top =
        el.getBoundingClientRect().top -
        scroller.getBoundingClientRect().top +
        scroller.scrollTop -
        96;
      scroller.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    } else {
      const y = el.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    }
  };

  // Unlocked across BOTH WE & MP per Figma `after added recommend` (11216:416612)
  const handlePrimaryAddToCart = () => {
    addToCart(product.id, pendingQty, activeVariant?.id, true);
    setOptionDrawerOpen(false);
    setAfterAddedOpen(true);
  };

  const handleAddBundle = () => {
    addToCart('belena-shiraz', 1, '1lt', true);
    addToCart('emina-cheese', 1, undefined, true);
    addToCart('ferrarini-ham', 1, undefined, true);
    showToast(i18n('Bundle (3 items) added to cart!'));
  };

  const relatedProducts = useMemo(
    () =>
      PRODUCTS.filter(
        (p) =>
          p.id !== product.id &&
          ['zespri-kiwi', 'us-beef-blade', 'jumbo-blueberry', 'fuji-apple'].includes(p.id)
      ),
    [product.id]
  );

  const youMayLike = useMemo(
    () =>
      PRODUCTS.filter((p) =>
        [
          'belena-shiraz',
          'bin-180-wine',
          'nissin-bowl',
          'jumbo-blueberry',
          'zespri-kiwi',
          'us-beef-blade',
          'fuji-apple',
          'emina-cheese',
        ].includes(p.id)
      ),
    []
  );

  const oftenBought = useMemo(() => {
    const priorityIds = [
      'emina-cheese',
      'ferrarini-ham',
      'wagyu-ribeye-200g',
      'whispering-angel-rose',
      'zespri-kiwi',
      'jumbo-blueberry',
      'atlantic-salmon',
      'aus-hass-avocado',
      'belena-shiraz',
      'bin-180-wine',
      'us-beef-blade',
      'fuji-apple',
    ];
    const prioritized = priorityIds
      .filter((id) => id !== product.id)
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
    const remaining = PRODUCTS.filter(
      (p) => p.id !== product.id && !priorityIds.includes(p.id)
    );
    return [...prioritized, ...remaining].slice(0, 12);
  }, [product.id]);

  return (
    <div
      ref={rootRef}
      className="min-h-dvh pb-[92px]"
      style={{ backgroundColor: isMp ? t.canvasBg : '#F7F7F7' }}
    >
      {/* Floating Top Bar (visible when not scrolled) */}
      <div
        className={`app-fixed-bar top-0 z-30 px-3 pt-[max(12px,env(safe-area-inset-top))] pb-2 flex items-center justify-between transition-opacity duration-200 ${
          scrolled ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        <button
          type="button"
          onClick={goBack}
          aria-label={i18n('Back')}
          className="w-[36px] h-[36px] rounded-full bg-[#F7F7F7]/90 backdrop-blur-xs shadow-xs flex items-center justify-center active:scale-95"
        >
          <BrandIcon name="chevron-left" size={26} color="#1A1A1A" />
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => showToast(i18n('Product link copied'))}
            aria-label={i18n('Share')}
            className="w-[36px] h-[36px] rounded-full bg-[#F7F7F7]/90 backdrop-blur-xs shadow-xs flex items-center justify-center active:scale-95"
          >
            <BrandIcon name="share" size={22} color="#1A1A1A" />
          </button>
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label="Favorite"
            className="w-[36px] h-[36px] rounded-full bg-[#F7F7F7]/90 backdrop-blur-xs shadow-xs flex items-center justify-center active:scale-95"
          >
            <BrandIcon
              name={isWishlisted ? 'heart-solid' : 'heart-outline'}
              size={22}
              color={isWishlisted ? 'var(--color-brand-primary)' : '#1A1A1A'}
            />
          </button>
        </div>
      </div>

      {/* Scrolled Sticky Anchor Bar */}
      <header
        className={`app-fixed-bar top-0 z-40 bg-card shadow-xs transition-all duration-200 pt-[env(safe-area-inset-top)] ${
          scrolled
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 -translate-y-full pointer-events-none'
        }`}
      >
        <div className="h-[48px] px-[12px] flex items-center gap-[8px]">
          <div className="w-[72px] h-[36px] flex items-center shrink-0">
            <button
              type="button"
              onClick={goBack}
              aria-label={i18n('Back')}
              className="w-[36px] h-[36px] flex items-center justify-center shrink-0"
            >
              <BrandIcon name="chevron-left" size={26} color="#1A1A1A" />
            </button>
            <div className="w-[36px] h-[36px] shrink-0" aria-hidden="true" />
          </div>

          <div className="flex-1 min-w-0 h-[32px] flex items-center justify-center gap-[4px]">
            <img
              src={activeVariant?.image ?? product.image}
              alt=""
              className="w-[32px] h-[32px] object-contain rounded-sm-token shrink-0"
            />
            <span
              className={`text-[16px] leading-[24px] font-bold ${
                isMp ? 'text-price' : 'text-[#1A1A1A]'
              } font-price truncate`}
            >
              &#36;{activePrice.toFixed(2)}
            </span>
          </div>

          <div className="w-[80px] h-[36px] flex items-center gap-[8px] shrink-0">
            <button
              type="button"
              onClick={() => showToast(i18n('Product link copied'))}
              aria-label={i18n('Share')}
              className="w-[36px] h-[36px] flex items-center justify-center shrink-0"
            >
              <BrandIcon name="share" size={22} color="#1A1A1A" />
            </button>
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label="Favorite"
              className="w-[36px] h-[36px] flex items-center justify-center shrink-0"
            >
              <BrandIcon
                name={isWishlisted ? 'heart-solid' : 'heart-outline'}
                size={22}
                color={isWishlisted ? 'var(--color-brand-primary)' : '#1A1A1A'}
              />
            </button>
          </div>
        </div>

        {/* Active anchor tab strictly bound to var(--color-brand-primary) (#28443C on MP New) */}
        <div className="flex items-center justify-between px-3 border-t border-subtle">
          {ANCHOR_TABS.map((tab) => {
            const active = activeAnchor === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleScrollTo(tab.id)}
                className={`py-2 text-[12px] border-b-2 transition-colors ${
                  active
                    ? 'border-brand text-brand font-bold'
                    : 'border-transparent text-[#3D3D3D] font-medium'
                }`}
                style={
                  active
                    ? {
                        color: 'var(--color-brand-primary)',
                        borderColor: 'var(--color-brand-primary)',
                      }
                    : undefined
                }
              >
                {i18n(tab.label)}
              </button>
            );
          })}
        </div>
      </header>

      {/* 1. Product Gallery (Overview — Figma 7668:107967, 393x393) */}
      <section
        id="pdp-overview"
        className="relative bg-white w-full aspect-square flex items-center justify-center overflow-hidden"
      >
        <img
          src={galleryImages[slideIndex]}
          alt={displayActiveTitle}
          onClick={() => setSlideIndex((i) => (i + 1) % galleryImages.length)}
          className="w-full h-full object-contain p-4 cursor-pointer"
        />
        <span className="absolute bottom-[13px] right-[10px] h-[22px] px-[8px] rounded-full bg-black/45 text-white text-[11px] leading-[14px] font-medium inline-flex items-center justify-center">
          {slideIndex + 1}/{galleryImages.length}
        </span>
      </section>

      {/* 2. Horizontal Option Chips (Case Deal SKU selector — Figma 1630:132500) */}
      {product.variants && product.variants.length > 0 && (
        <section className="relative bg-white border-t border-[#E0E0E0] h-[80px] flex items-center">
          <div className="w-full h-full px-[16px] pr-[80px] flex items-center gap-[8px] overflow-x-auto no-scrollbar">
            {product.variants.map((v) => {
              const active = v.id === activeVariant?.id;
              const [intPart, decPart] = v.price.toFixed(2).split('.');
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVariantId(v.id)}
                  className={`shrink-0 min-w-[80px] h-[56px] rounded-card px-[12px] py-[8px] text-left flex flex-col justify-center gap-[4px] transition-colors ${
                    active
                      ? 'border border-brand bg-brand-50'
                      : 'border border-transparent bg-subtle'
                  }`}
                >
                  <p className="text-[12px] leading-[16px] font-normal text-[#3D3D3D] whitespace-nowrap">
                    {tc(v.label, isTc)}
                  </p>
                  <div className="flex items-end gap-[4px] whitespace-nowrap">
                    <span className="inline-flex items-start font-bold text-[#1A1A1A] font-price">
                      <span className="text-[10px] leading-[16px]">&#36;</span>
                      <span className="text-[16px] leading-[20px]">{intPart}</span>
                      <span className="text-[10px] leading-[16px]">.{decPart}</span>
                    </span>
                    {v.unitPriceText && (
                      <span className="text-[10px] leading-[14px] font-medium text-[#666666]">
                        {tc(v.unitPriceText, isTc)}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => setOptionDrawerOpen(true)}
            className="absolute right-0 inset-y-0 w-[69px] bg-card shadow-[-8px_0_14px_-2px_rgba(0,0,0,0.08)] flex flex-col items-center justify-center gap-[2px] text-[10px] leading-[14px] font-medium text-[#666666]"
          >
            <BrandIcon name="chevron-right" size={16} color="#666666" />
            <span>
              {isTc
                ? `${product.variants.length} 個規格`
                : `${product.variants.length} options`}
            </span>
          </button>
        </section>
      )}

      {/* Main PDP Cards */}
      <div className="mp-edge-stack px-[8px] pt-[8px] flex flex-col gap-[8px]">
        {/* 3. Price Banner + Product Info Card */}
        <section className="bg-card rounded-lg-token overflow-hidden">
          {fulfillmentMode === 'click_and_collect' ? (
            <div
              className="px-[12px] py-[12px] flex items-center justify-between text-white"
              style={{
                background: isMp
                  ? t.isMpOpt1
                    ? 'linear-gradient(90deg, #28443C 0%, #426D5E 100%)'
                    : 'linear-gradient(90deg, #155D2D 0%, #1F7A3E 100%)'
                  : 'linear-gradient(90deg, #E40032 0%, #FF2449 100%)',
              }}
            >
              <PriceBlock
                price={activePrice}
                originalPrice={activeOriginalPrice}
                unitPriceText={activeUnitPrice}
                size="hero"
                inverse
              />
              <div className="text-right">
                <p className="text-[11px] font-bold">
                  {isTc ? '網購店取獨家優惠' : 'Click & Collect Deal'}
                </p>
                <p className="text-[11px] font-semibold opacity-95">
                  {i18n('C&C Exclusive Pricing')}
                </p>
              </div>
            </div>
          ) : product.priceBannerType === 'flash_deal' ? (
            <div
              className="px-[12px] py-[12px] flex items-center justify-between text-white"
              style={{
                background: isMp
                  ? t.isMpOpt1
                    ? 'linear-gradient(90deg, #28443C 0%, #426D5E 100%)'
                    : 'linear-gradient(90deg, #155D2D 0%, #1F7A3E 100%)'
                  : 'linear-gradient(90deg, #FF5500 0%, #FF951C 100%)',
              }}
            >
              <PriceBlock
                price={activePrice}
                originalPrice={activeOriginalPrice}
                size="hero"
                inverse
              />
              <div className="flex flex-col items-end gap-1">
                <span className="text-[11px] font-semibold">{i18n('Ends in')}</span>
                <CountdownTimer initialSeconds={3 * 3600 + 59 * 60 + 59} size="sm" />
              </div>
            </div>
          ) : (
            <div className={`${padX} pt-[12px]`}>
              <div className="flex items-baseline gap-[4px] whitespace-nowrap">
                <span className="inline-flex items-start font-bold text-[28px] leading-[36px] text-price font-price">
                  &#36;{activePrice.toFixed(2)}
                </span>
                {activeUnitPrice ? (
                  <span className="text-[14px] leading-[20px] font-normal text-[#666666]">
                    {tc(activeUnitPrice, isTc)}
                  </span>
                ) : activeOriginalPrice ? (
                  <span className="text-[14px] leading-[20px] font-normal text-[#666666] line-through">
                    &#36;{activeOriginalPrice.toFixed(2)}
                  </span>
                ) : null}
              </div>
            </div>
          )}

          <div className={`${padX} pb-[12px] pt-[4px] space-y-[12px]`}>
            {product.promoTags && product.promoTags.length > 0 && (
              <div className="flex items-center justify-between gap-[8px]">
                <div className="flex flex-wrap gap-[4px]">
                  {product.promoTags.map((tag) => (
                    <PromoTag key={tag} label={tag} />
                  ))}
                </div>
                <BrandIcon name="chevron-right" size={16} color="#666666" />
              </div>
            )}

            <div className="space-y-[4px]">
              <h1
                className="text-[18px] leading-[28px] font-bold text-[#1A1A1A]"
                style={mpHeadingStyle}
              >
                {displayActiveTitle}
              </h1>

              {displayDescription && (
                <p className="text-[14px] leading-[20px] font-normal text-[#666666]">
                  {displayDescription}
                </p>
              )}
            </div>

            {/* Highlight Sale Point 2-Line Tiles */}
            <div className="flex items-center gap-[4px] overflow-x-auto no-scrollbar">
              <div
                className="p-[8px] rounded-sm-token border-b flex flex-col gap-[2px] shrink-0 whitespace-nowrap"
                style={{
                  background: isMp
                    ? 'linear-gradient(90deg, var(--color-brand-tint) 0%, var(--color-brand-50) 100%)'
                    : 'linear-gradient(90deg, #FFF4C9 0%, #F6DF85 100%)',
                  borderColor: isMp ? 'var(--color-brand-200)' : '#F3DAA0',
                }}
              >
                <span className="text-[14px] leading-[20px] font-normal text-[#1A1A1A]">
                  {product.highlights?.rank ?? 'Top 10'}
                </span>
                <span className="text-[12px] leading-[16px] font-normal text-[#666666]">
                  {tc('Wine Hot List', isTc)}
                </span>
              </div>
              <div className="p-[8px] rounded-sm-token bg-subtle flex flex-col gap-[2px] shrink-0 whitespace-nowrap">
                <div className="inline-flex items-center gap-[2px]">
                  <BrandIcon name="star-solid" size={16} color="#FFB800" />
                  <span className="text-[14px] leading-[20px] font-normal text-[#3D3D3D]">
                    {product.highlights?.rating ?? '4.8'}
                  </span>
                  <span className="text-[12px] leading-[16px] font-normal text-[#666666]">
                    ({product.highlights?.reviewCount ?? '1,932'})
                  </span>
                </div>
                <span className="text-[12px] leading-[16px] font-normal text-[#666666]">
                  {tc('Rating', isTc)}
                </span>
              </div>
              <div className="p-[8px] rounded-sm-token bg-subtle flex flex-col gap-[2px] shrink-0 whitespace-nowrap">
                <span className="text-[14px] leading-[20px] font-normal text-[#1A1A1A]">
                  {tc(product.highlights?.sold ?? product.soldText ?? '2k sold', isTc)}
                </span>
                <span className="text-[12px] leading-[16px] font-normal text-[#666666]">
                  {tc('Sales volume', isTc)}
                </span>
              </div>
              <div className="p-[8px] rounded-sm-token bg-subtle flex flex-col gap-[2px] shrink-0 whitespace-nowrap">
                <span className="text-[14px] leading-[20px] font-normal text-[#1A1A1A]">
                  {tc(product.highlights?.origin ?? 'Australia', isTc)}
                </span>
                <span className="text-[12px] leading-[16px] font-normal text-[#666666]">
                  {tc('Origin', isTc)}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Delivery & Click & Collect Info Card */}
        <section className={`bg-card rounded-lg-token ${padAll} space-y-[12px]`}>
          <div className="rounded-card p-[12px] text-[12px] leading-[16px] text-[#1A1A1A] bg-brand-50">
            {isTc ? (
              <>
                現時落單，預計於 <strong className="font-semibold">11月19日 18:00-21:00</strong> 送達
              </>
            ) : (
              <>
                Place an order now to get delivery between{' '}
                <strong className="font-semibold">18:00-21:00 on 19 Nov</strong>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={() => setDeliveryDrawerOpen(true)}
            className="w-full flex items-center justify-between text-left"
          >
            <div className="flex flex-wrap items-center gap-[8px]">
              <span className="bg-subtle px-[8px] py-[4px] rounded-sm-token inline-flex items-center gap-[4px] text-[12px] leading-[16px] font-normal text-[#1A1A1A]">
                <BrandIcon name="cnc-bag" size={16} color="var(--color-brand-primary)" />
                {tc('Click & Collect', isTc)}
              </span>
              <span className="bg-subtle px-[8px] py-[4px] rounded-sm-token inline-flex items-center gap-[4px] text-[12px] leading-[16px] font-normal text-[#1A1A1A]">
                <BrandIcon name="truck" size={16} color="var(--color-brand-primary)" />
                {isTc ? '送貨上門' : 'Delivery'}
              </span>
            </div>
            <BrandIcon name="chevron-right" size={16} color="#666666" />
          </button>
        </section>

        {/* 5. Offers + Stamp + Bundle Discount */}
        <section id="pdp-offers" className="space-y-[8px]">
          <div className="bg-card rounded-lg-token overflow-hidden">
            <div className={padAll}>
              <h2
                className="text-[16px] leading-[24px] font-bold text-[#1A1A1A]"
                style={mpHeadingStyle}
              >
                {tc('Offers', isTc)}
              </h2>
            </div>
            <div className={padX}>
              <div className="flex items-center gap-[12px] pt-[4px] pb-[12px] border-b border-default">
                <img
                  src={ASSETS.wineBottleClean}
                  alt=""
                  className="w-[52px] h-[52px] object-contain shrink-0"
                />
                <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
                  <PromoTag label="50% Off" className="self-start" />
                  <p className="text-[12px] leading-[16px] text-[#3D3D3D]">
                    {tc('Selected brand items enjoy a 50% off discount, while stocks last.', isTc)}
                  </p>
                </div>
                <BrandIcon name="chevron-right" size={16} color="#666666" />
              </div>
              <div className="flex items-center gap-[12px] py-[12px]">
                <div className="w-[56px] h-[56px] bg-white flex items-center justify-center shrink-0 overflow-hidden">
                  <img
                    src={ASSETS.eminaCheese}
                    alt=""
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
                  <PromoTag label="Free Gift" className="self-start" />
                  <p className="text-[12px] leading-[16px] text-[#3D3D3D]">
                    {tc('Purchase any Burge wine over $100 and receive cheese.', isTc)}
                  </p>
                </div>
                <BrandIcon name="chevron-right" size={16} color="#666666" />
              </div>
            </div>
          </div>

          {/* Stamp Card */}
          <div
            className={`relative overflow-hidden bg-card rounded-lg-token ${padX} py-[8px] flex items-center gap-[12px]`}
          >
            <img
              src={ICONS.stampRewardBg}
              alt=""
              className="w-[72px] h-[72px] absolute right-[-9px] top-[-13px] pointer-events-none select-none opacity-60"
            />
            <div className="w-[40px] h-[40px] rounded-card overflow-hidden relative shrink-0 z-10">
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[48px] h-[32.3px] overflow-hidden">
                <img
                  src={ASSETS.mugStamp}
                  alt="Stamp"
                  className="absolute max-w-none h-[350%] w-[673.08%] left-[-32.69%] top-[-125%]"
                />
              </div>
            </div>
            <div className="flex-1 min-w-0 relative z-10 flex flex-col gap-[2px]">
              <p className="text-[12px] leading-[16px] font-semibold text-[#1A1A1A]">
                {isTc ? (
                  <>
                    再儲 <span className="text-brand">1 個印花</span> 即可換領馬克杯。
                  </>
                ) : (
                  <>
                    Collect <span className="text-brand">1 more stamp</span> to redeem a mug.
                  </>
                )}
              </p>
              <p className="text-[12px] leading-[16px] font-normal text-[#3D3D3D]">
                {isTc
                  ? '購買此貨品即可參與儲印花活動。'
                  : 'Purchase this item to participate in stamp collecting.'}
              </p>
            </div>
          </div>

          {/* Bundle Discount Card */}
          <div className="bg-card rounded-lg-token overflow-hidden">
            <div className={`${padAll} flex flex-col gap-[4px]`}>
              <h2
                className="text-[16px] leading-[24px] font-bold text-[#1A1A1A]"
                style={mpHeadingStyle}
              >
                {tc('Bundle discount', isTc)}
              </h2>
              <p className="text-[12px] leading-[16px] font-normal text-[#666666]">
                {tc('Buy together and enjoy a special discount!', isTc)}
              </p>
            </div>
            <div className={`${padX} pb-[12px] space-y-[12px]`}>
              <div className="pt-[4px] flex items-center gap-[8px]">
                {[
                  {
                    img: ASSETS.wineBottleClean,
                    name: 'Grant Burge GB51 Cabernet Shiraz 750ML',
                    price: 135,
                  },
                  {
                    img: ASSETS.eminaCheese,
                    name: 'Emina Vanilla Dess Nuts 6PC',
                    price: 68,
                  },
                  {
                    img: ASSETS.ferrariniHam,
                    name: 'Ferrarini Italian Parma Ham Slice 18 Mth 90GM',
                    price: 80,
                  },
                ].map((b, idx) => (
                  <React.Fragment key={b.name}>
                    {idx > 0 && <BrandIcon name="plus" size={14} color="#666666" />}
                    <div className="flex-1 min-w-0 overflow-hidden bg-white border border-default rounded-card flex flex-col">
                      <div className="w-full h-[80px] flex items-center justify-center bg-white">
                        <img src={b.img} alt={b.name} className="w-full h-full object-contain" />
                      </div>
                      <div className="px-[4px] pt-[4px] pb-[8px] flex flex-col gap-[8px]">
                        <p className="text-[12px] leading-[16px] font-semibold text-[#1A1A1A] line-clamp-2 min-h-[32px]">
                          {tc(b.name, isTc)}
                        </p>
                        <span className="inline-flex items-start font-bold text-price font-price">
                          <span className="text-[10px] leading-[16px]">&#36;</span>
                          <span className="text-[16px] leading-[20px]">{b.price}</span>
                          <span className="text-[10px] leading-[16px]">.00</span>
                        </span>
                      </div>
                    </div>
                  </React.Fragment>
                ))}
              </div>
              <div className="pt-[12px] border-t border-default flex items-center justify-between gap-[12px]">
                <div className="flex items-baseline gap-[4px] min-w-0">
                  <span className="text-[14px] leading-[20px] font-normal text-[#1A1A1A]">
                    {tc('Total', isTc)}
                  </span>
                  <span className="text-[16px] leading-[20px] font-bold text-price font-price">
                    &#36;200.00
                  </span>
                  <span className="bg-brand-tint text-brand text-[10px] leading-[14px] font-medium px-[4px] rounded-xs-token whitespace-nowrap">
                    {tc('Saved $83.00', isTc)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleAddBundle}
                  className="h-[32px] px-[12px] rounded-sm-token bg-brand text-on-brand text-[12px] leading-[16px] font-semibold shrink-0 active:opacity-90"
                >
                  {tc('Add to cart', isTc)}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 6. Reviews */}
        <section id="pdp-reviews" className="bg-card rounded-lg-token overflow-hidden">
          <div className={`${padAll} flex items-center gap-[8px]`}>
            <div className="flex-1 flex items-center gap-[4px] min-w-0">
              <h2
                className="text-[16px] leading-[24px] font-bold text-[#1A1A1A]"
                style={mpHeadingStyle}
              >
                {tc('Reviews', isTc)}
              </h2>
              <span className="text-[14px] leading-[20px] font-normal text-[#666666]">
                (1.2k+)
              </span>
            </div>
            <div className="inline-flex items-center gap-[4px] shrink-0">
              <span className="text-[16px] leading-[24px] font-bold text-[#1A1A1A]">4.9</span>
              <BrandIcon name="star-solid" size={18} color="#FFB800" />
            </div>
            <BrandIcon name="chevron-right" size={16} color="#666666" />
          </div>

          <div className={`${padX} pt-[4px] pb-[8px] space-y-[8px]`}>
            <div className="flex flex-wrap gap-[8px]">
              {[
                { label: 'Beautifully packaged', count: '(500+)' },
                { label: 'Tastes good', count: '(100+)' },
                { label: 'Price is reasonable', count: '(100+)' },
                { label: 'Stunning', count: '(100+)' },
              ].map((tag) => (
                <span
                  key={tag.label}
                  className="h-[28px] px-[12px] rounded-full bg-subtle text-[12px] leading-[16px] inline-flex items-center gap-[4px]"
                >
                  <span className="text-[#1A1A1A]">{tc(tag.label, isTc)}</span>
                  <span className="text-[#666666]">{tag.count}</span>
                </span>
              ))}
            </div>

            <div>
              <div className="py-[12px] border-b border-default space-y-[8px]">
                <div className="flex items-center justify-between">
                  <div className="inline-flex items-center gap-[8px]">
                    <span className="text-[12px] leading-[16px] font-semibold text-[#1A1A1A]">
                      Lucy
                    </span>
                    <span className="inline-flex items-center gap-[2px]">
                      {[0, 1, 2, 3, 4].map((i) => (
                        <BrandIcon key={i} name="star-solid" size={14} color="#FFB800" />
                      ))}
                    </span>
                  </div>
                  <span className="text-[12px] leading-[16px] text-[#666666]">20 Sep 2026</span>
                </div>
                <div className="flex items-start gap-[12px]">
                  <p className="flex-1 text-[14px] leading-[20px] text-[#3D3D3D] line-clamp-3">
                    {tc(
                      "This bottle of liquor is very delicious, and the packaging is also very exquisite. When I got it, I thought it was a work of art and couldn't bear to open it.",
                      isTc
                    )}
                  </p>
                  <img
                    src={ASSETS.wineBottleClean}
                    alt=""
                    className="w-[60px] h-[60px] bg-white object-contain shrink-0"
                  />
                </div>
              </div>
              <div className="py-[12px] space-y-[8px]">
                <div className="flex items-center justify-between">
                  <div className="inline-flex items-center gap-[8px]">
                    <span className="text-[12px] leading-[16px] font-semibold text-[#1A1A1A]">
                      An
                    </span>
                    <span className="inline-flex items-center gap-[2px]">
                      {[0, 1, 2, 3, 4].map((i) => (
                        <BrandIcon key={i} name="star-solid" size={14} color="#FFB800" />
                      ))}
                    </span>
                  </div>
                  <span className="text-[12px] leading-[16px] text-[#666666]">19 Sep 2026</span>
                </div>
                <p className="text-[14px] leading-[20px] text-[#3D3D3D]">
                  {tc("I've repurchased it many times, and it's still great.", isTc)}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 7. Related Products */}
        <section className="bg-card rounded-lg-token py-[12px] overflow-hidden">
          <h2
            className={`${padX} text-[16px] leading-[24px] font-bold text-[#1A1A1A] mb-[8px]`}
            style={mpHeadingStyle}
          >
            {tc('Related Products', isTc)}
          </h2>
          <div className={`flex gap-[8px] overflow-x-auto no-scrollbar ${padX}`}>
            {relatedProducts.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                variant="compact"
                className="w-[132px] shrink-0"
              />
            ))}
          </div>
        </section>

        {/* 8. Product Details + Dynamic <BrandStatement /> */}
        <section
          id="pdp-details"
          className={`bg-card overflow-hidden ${isMp ? '' : '-mx-[8px]'}`}
        >
          <button
            type="button"
            onClick={() => setDetailsOpen((o) => !o)}
            className={`w-full ${padAll} flex items-center justify-between`}
          >
            <h2
              className="text-[16px] leading-[24px] font-bold text-[#1A1A1A]"
              style={mpHeadingStyle}
            >
              {tc('Product details', isTc)}
            </h2>
            <BrandIcon
              name={detailsOpen ? 'chevron-up' : 'chevron-down'}
              size={18}
              color="#666666"
            />
          </button>

          {detailsOpen && (
            <div className="space-y-[16px]">
              <div className={`${padX} space-y-[16px]`}>
                <div className="bg-subtle rounded-lg-token p-[12px] space-y-[16px]">
                  <div className="space-y-[8px]">
                    <p className="text-[12px] leading-[16px] text-[#666666]">{i18n('Size')}</p>
                    <p className="text-[14px] leading-[20px] text-[#1A1A1A]">
                      {tc(product.specs?.size ?? product.shortSpec ?? '750ML/pc', isTc)}
                    </p>
                  </div>
                  <div className="space-y-[8px]">
                    <p className="text-[12px] leading-[16px] text-[#666666]">{i18n('Storage')}</p>
                    <p className="text-[14px] leading-[20px] text-[#1A1A1A]">
                      {tc(product.specs?.storage ?? 'Ambient', isTc)}
                    </p>
                  </div>
                  <div className="space-y-[8px]">
                    <p className="text-[12px] leading-[16px] text-[#666666]">{i18n('Origins')}</p>
                    <p className="text-[14px] leading-[20px] text-[#1A1A1A]">
                      {tc(product.specs?.origin ?? 'Australia', isTc)}
                    </p>
                  </div>
                  {!isMp && (
                    <div className="space-y-[8px]">
                      <p className="text-[12px] leading-[16px] text-[#666666]">
                        {isTc ? '取貨期限' : 'Pick up period'}
                      </p>
                      <p className="text-[14px] leading-[20px] text-[#1A1A1A]">
                        {isTc
                          ? '到貨通知起計 3 日內到店自取'
                          : 'Within 3 days from ready-for-pickup notice'}
                      </p>
                    </div>
                  )}
                  <div className="space-y-[8px]">
                    <p className="text-[12px] leading-[16px] text-[#666666]">
                      {i18n('Brand / Category')}
                    </p>
                    <div className="flex flex-wrap gap-[8px]">
                      {(product.specs?.brandCategories ?? ['Grant Burge', 'Red wine']).map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => submitSearch(c)}
                          className="h-[32px] min-w-[64px] px-[13px] rounded-full border border-[#858585] text-[14px] leading-[20px] text-[#1A1A1A] inline-flex items-center justify-center cursor-pointer active:bg-[#E8E8E8] transition-colors"
                        >
                          {tc(c, isTc)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="text-[14px] leading-[20px] text-[#3D3D3D] space-y-[12px]">
                  {product.specs?.grape && (
                    <p>
                      {isTc ? '葡萄品種：' : 'Grape: '}
                      {product.specs.grape}
                    </p>
                  )}
                  {displayDescription && <p>{displayDescription}</p>}
                </div>

                {product.detailImages && product.detailImages.length > 0 && (
                  <div className="space-y-[8px]">
                    {product.detailImages.map((img, i) => (
                      <img
                        key={i}
                        src={img}
                        alt=""
                        className="w-full object-contain bg-white"
                        loading="lazy"
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Tokenized <BrandStatement /> (WE 80+ Years vs MP Quality Commitment 3 shield-checks) */}
              <BrandStatement className="border-t border-subtle" />
            </div>
          )}
        </section>

        {/* 9. You May Like (with "See all >" & borderless clean cards) */}
        <section
          id="pdp-recommend"
          className="bg-card rounded-lg-token py-[12px] overflow-hidden"
        >
          <div className={`${padX} mb-[8px] flex items-center justify-between gap-[8px]`}>
            <h2
              className="text-[16px] leading-[24px] font-bold text-[#1A1A1A]"
              style={mpHeadingStyle}
            >
              {tc('You May Like', isTc)}
            </h2>
            <button
              type="button"
              onClick={() =>
                submitSearch(product.specs?.brandCategories?.[1] ?? 'Milk')
              }
              className="h-[24px] inline-flex items-center gap-[2px] text-[12px] leading-[16px] text-[#666666] whitespace-nowrap shrink-0 active:opacity-75"
            >
              <span>{tc('See all', isTc)}</span>
              <BrandIcon name="chevron-right" size={16} color="#666666" />
            </button>
          </div>
          <div className={`flex gap-[8px] overflow-x-auto no-scrollbar ${padX}`}>
            {youMayLike.map((item) => (
              <ProductCard
                key={`pdp-rec-${item.id}`}
                product={item}
                variant="compact"
                className="w-[136px] shrink-0"
              />
            ))}
          </div>
        </section>
      </div>

      {/* Sticky Footer (MP Stepper: left/right -/+ #2B5979, middle qty #1A1A1A) */}
      <footer
        className={`app-fixed-bar bottom-0 z-30 bg-card border-t border-subtle ${padX} pt-[12px] pb-[max(14px,env(safe-area-inset-bottom))] flex items-center justify-between shadow-[0_-2px_8px_rgba(0,0,0,0.06)]`}
      >
        <button
          type="button"
          onClick={() => navigate('cart')}
          aria-label={i18n('Cart')}
          className="relative w-[36px] h-[40px] flex items-center justify-center shrink-0"
        >
          <BrandIcon
            name="tab-cart"
            size={26}
            color={t.isMpOpt1 ? '#28443C' : '#1A1A1A'}
          />
          {totalCartCount > 0 && (
            <span
              className="absolute top-[2px] right-0 min-w-[14px] h-[14px] px-[3px] rounded-full text-[10px] leading-[12px] font-medium flex items-center justify-center border border-white"
              style={
                t.isMpOpt1
                  ? { backgroundColor: '#DDB97D', color: '#1A1A1A' }
                  : t.isMpBefore
                    ? { backgroundColor: '#155D2D', color: '#FFFFFF' }
                    : { backgroundColor: '#FFCF00', color: '#1A1A1A' }
              }
            >
              {totalCartCount}
            </span>
          )}
        </button>

        <div className="flex items-center gap-[16px]">
          <div className="flex items-center gap-[4px]">
            <button
              type="button"
              onClick={() => setPendingQty((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="w-[40px] h-[40px] rounded-btn bg-subtle flex items-center justify-center active:bg-[#EAEAEA]"
              style={{ color: pdpStepperBtnColor }}
            >
              <BrandIcon name="minus" size={20} color={pdpStepperBtnColor} />
            </button>
            <span className="w-[40px] text-center text-[16px] leading-[24px] font-bold text-[#1A1A1A] tabular-nums">
              {pendingQty}
            </span>
            <button
              type="button"
              onClick={() => setPendingQty((q) => q + 1)}
              aria-label="Increase quantity"
              className="w-[40px] h-[40px] rounded-btn bg-subtle flex items-center justify-center active:bg-[#EAEAEA]"
              style={{ color: pdpStepperBtnColor }}
            >
              <BrandIcon name="plus" size={20} color={pdpStepperBtnColor} />
            </button>
          </div>

          <button
            type="button"
            onClick={handlePrimaryAddToCart}
            className="h-[40px] px-[16px] rounded-btn bg-brand text-on-brand text-[14px] leading-[20px] font-semibold active:opacity-90 transition-opacity whitespace-nowrap"
          >
            {tc('Add to Cart', isTc)}
          </button>
        </div>
      </footer>

      {/* Drawer 1: Select Option (bg-canvas sheet, pure white selected card + 1px brand border, borderless thumb) */}
      <BottomSheetDrawer
        open={optionDrawerOpen}
        onClose={() => setOptionDrawerOpen(false)}
        title={i18n('Select Option')}
        sheetBgClass="bg-canvas"
        footer={
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                setOptionDrawerOpen(false);
                navigate('cart');
              }}
              className="relative w-[36px] h-[40px] flex items-center justify-center shrink-0"
            >
              <BrandIcon
                name="tab-cart"
                size={26}
                color={t.isMpOpt1 ? '#28443C' : '#1A1A1A'}
              />
              {totalCartCount > 0 && (
                <span
                  className="absolute top-[2px] right-0 min-w-[14px] h-[14px] px-[3px] rounded-full text-[#1A1A1A] text-[10px] leading-[12px] flex items-center justify-center border border-white"
                  style={{ backgroundColor: 'var(--color-accent-gold)' }}
                >
                  {totalCartCount}
                </span>
              )}
            </button>
            <div className="flex items-center gap-[16px]">
              <div className="flex items-center gap-[4px]">
                <button
                  type="button"
                  onClick={() => setPendingQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-[40px] h-[40px] rounded-btn bg-subtle flex items-center justify-center active:bg-[#EAEAEA]"
                  style={{ color: pdpStepperBtnColor }}
                >
                  <BrandIcon name="minus" size={20} color={pdpStepperBtnColor} />
                </button>
                <span className="w-[40px] text-center text-[16px] leading-[24px] font-bold text-[#1A1A1A] tabular-nums">
                  {pendingQty}
                </span>
                <button
                  type="button"
                  onClick={() => setPendingQty((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="w-[40px] h-[40px] rounded-btn bg-subtle flex items-center justify-center active:bg-[#EAEAEA]"
                  style={{ color: pdpStepperBtnColor }}
                >
                  <BrandIcon name="plus" size={20} color={pdpStepperBtnColor} />
                </button>
              </div>
              <button
                type="button"
                onClick={handlePrimaryAddToCart}
                className="h-[40px] px-[16px] rounded-btn bg-brand text-on-brand text-[14px] leading-[20px] font-semibold whitespace-nowrap"
              >
                {tc('Add to Cart', isTc)}
              </button>
            </div>
          </div>
        }
      >
        <div className="p-4 space-y-3 bg-canvas">
          {product.variants?.map((v) => {
            const active = v.id === activeVariant?.id;
            return (
              <div
                key={v.id}
                onClick={() => setSelectedVariantId(v.id)}
                className={`rounded-lg-token p-3 border bg-card flex items-center gap-3 cursor-pointer transition-colors ${
                  active ? 'border-brand' : 'border-transparent'
                }`}
              >
                <div className="relative w-[72px] h-[72px] rounded-card bg-white flex items-center justify-center shrink-0 overflow-hidden">
                  <img
                    src={v.image}
                    alt={v.label}
                    className="w-full h-full object-contain"
                  />
                  {v.badge && (
                    <div className="absolute top-0 right-0 z-10">
                      <ProductBadge type={v.badge} />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold text-[#1A1A1A] line-clamp-2">
                    {tc(v.fullTitle, isTc)}
                  </p>
                  {v.soldText && (
                    <p className="text-[11px] text-[#858585] mt-0.5">
                      {tc(v.soldText, isTc)}
                    </p>
                  )}
                  {v.promoTag && (
                    <div className="mt-1">
                      <PromoTag label={v.promoTag} />
                    </div>
                  )}
                  <div className="mt-1.5">
                    <PriceBlock
                      price={v.price}
                      originalPrice={v.isCaseDeal ? undefined : v.originalPrice}
                      unitPriceText={v.unitPriceText}
                      size="md"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </BottomSheetDrawer>

      {/* Drawer 2: Delivery Method (tap card directly to select & close; single-line subtitle) */}
      <BottomSheetDrawer
        open={deliveryDrawerOpen}
        onClose={() => setDeliveryDrawerOpen(false)}
        title={i18n('Delivery method')}
        headerVariant="transparent"
        sheetBgClass="bg-canvas"
      >
        <div className="px-4 pb-[max(20px,env(safe-area-inset-bottom))] pt-1 space-y-3 bg-canvas">
          <button
            type="button"
            onClick={() => {
              setFulfillment('delivery');
              setDeliveryDrawerOpen(false);
            }}
            className={`w-full text-left bg-card rounded-lg-token p-4 border flex items-center justify-between gap-3 transition-colors active:opacity-90 ${
              fulfillmentMode === 'delivery' ? 'border-brand' : 'border-transparent'
            }`}
          >
            <div className="flex items-start gap-3 min-w-0">
              <BrandIcon
                name="truck"
                size={22}
                color="var(--color-brand-primary)"
                className="mt-0.5"
              />
              <div className="min-w-0">
                <p className="text-[15px] leading-[22px] font-bold text-[#1A1A1A]">
                  {i18n('Home Delivery')}
                </p>
                <p className="text-[13px] leading-[18px] text-[#666666] mt-0.5">
                  {isTc
                    ? '買滿 $399 即享免費送貨上門。'
                    : 'Free delivery on orders over $399.'}
                </p>
              </div>
            </div>
            <BrandIcon
              name={fulfillmentMode === 'delivery' ? 'radio-checked' : 'radio-blank'}
              size={20}
              color={
                fulfillmentMode === 'delivery'
                  ? 'var(--color-brand-primary)'
                  : '#B8B8B8'
              }
            />
          </button>

          <button
            type="button"
            onClick={() => {
              setFulfillment('click_and_collect');
              setDeliveryDrawerOpen(false);
            }}
            className={`w-full text-left bg-card rounded-lg-token p-4 border flex items-center justify-between gap-3 transition-colors active:opacity-90 ${
              fulfillmentMode === 'click_and_collect'
                ? 'border-brand'
                : 'border-transparent'
            }`}
          >
            <div className="flex items-start gap-3 min-w-0">
              <BrandIcon
                name="cnc-bag"
                size={22}
                color="var(--color-brand-primary)"
                className="mt-0.5"
              />
              <div className="min-w-0">
                <p className="text-[15px] leading-[22px] font-bold text-[#1A1A1A]">
                  {i18n('Click & Collect')}
                </p>
                <p className="text-[13px] leading-[18px] text-[#666666] mt-0.5">
                  {isTc
                    ? '買滿 $50 即享免費網購店取。'
                    : 'Free Pick-up on orders over $50.'}
                </p>
              </div>
            </div>
            <BrandIcon
              name={
                fulfillmentMode === 'click_and_collect'
                  ? 'radio-checked'
                  : 'radio-blank'
              }
              size={20}
              color={
                fulfillmentMode === 'click_and_collect'
                  ? 'var(--color-brand-primary)'
                  : '#B8B8B8'
              }
            />
          </button>
        </div>
      </BottomSheetDrawer>

      {/* Drawer 3: Users often buy together (Figma `after added recommend` 11216:416612 — WE & MP) */}
      <BottomSheetDrawer
        open={afterAddedOpen}
        onClose={() => setAfterAddedOpen(false)}
        title={i18n('Users often buy together')}
        sheetBgClass="bg-canvas"
        footer={
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                setAfterAddedOpen(false);
                navigate('cart');
              }}
              className={`h-[44px] rounded-btn ${
                isMp ? 'bg-brand-50' : 'bg-brand-tint'
              } text-brand text-[14px] font-bold flex items-center justify-center active:opacity-85 transition-opacity`}
            >
              {i18n('Go to cart')}
            </button>
            <button
              type="button"
              onClick={() => setAfterAddedOpen(false)}
              className="h-[44px] rounded-btn bg-brand text-on-brand text-[14px] font-bold flex items-center justify-center active:opacity-90 transition-opacity"
            >
              {i18n('Continue shopping')}
            </button>
          </div>
        }
      >
        <div className="p-3 bg-canvas grid grid-cols-3 gap-2">
          {oftenBought.map((p) => (
            <ProductCard
              key={`often-${p.id}`}
              product={p}
              variant="compact"
              onCardClick={(item) => {
                setAfterAddedOpen(false);
                navigate('pdp', item.id);
              }}
            />
          ))}
        </div>
      </BottomSheetDrawer>
    </div>
  );
};
