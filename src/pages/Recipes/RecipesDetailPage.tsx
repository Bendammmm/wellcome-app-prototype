import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getProductById } from '../../data/catalog';
import { getRecipeById } from '../../data/recipes';
import { getTotalCartCount, useAppStore } from '../../store/useAppStore';
import { useEffectiveViewport } from '../../components/director/ViewportContext';
import { useEffectiveTheme } from '../../theme/themeConfig';
import { tc } from '../../i18n/mpTc';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { ModuleTitle } from '../../components/shared/Module';
import { PriceBlock } from '../../components/shared/PriceBlock';
import { ProductAddControl } from '../../components/shared/ProductAddControl';
import { ProductCard } from '../../components/shared/ProductCard';
import { SearchPage } from '../Search/SearchPage';
import type { RecipeIngredientRow } from '../../types';

export const RecipesDetailPage: React.FC = () => {
  const activeRecipeId = useAppStore((s) => s.activeRecipeId);
  const goBack = useAppStore((s) => s.goBack);
  const navigate = useAppStore((s) => s.navigate);
  const addAllRecipeItemsToCart = useAppStore((s) => s.addAllRecipeItemsToCart);
  const showToast = useAppStore((s) => s.showToast);
  const cartCount = useAppStore((s) => getTotalCartCount(s.cartItems));

  const { brand: effectiveBrand, lang, isSplitViewport } = useEffectiveViewport();
  const t = useEffectiveTheme();
  const isTc = lang === 'tc';

  const rootRef = useRef<HTMLDivElement | null>(null);
  const [scrolled, setScrolled] = useState(false);

  // Brand isolation guard: WE never renders recipe pages
  useEffect(() => {
    if (!isSplitViewport && effectiveBrand === 'we') {
      navigate('search');
    }
  }, [effectiveBrand, isSplitViewport, navigate]);

  useEffect(() => {
    const scroller = rootRef.current?.closest('.app-viewport-scroller') as HTMLElement | null;
    if (scroller) {
      scroller.scrollTop = 0;
    } else if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
    setScrolled(false);
  }, [activeRecipeId]);

  useEffect(() => {
    const scroller = rootRef.current?.closest('.app-viewport-scroller') as HTMLElement | null;
    const onScroll = () => {
      const y = scroller ? scroller.scrollTop : window.scrollY;
      setScrolled(y > 190);
    };
    onScroll();
    const target: HTMLElement | Window = scroller ?? window;
    target.addEventListener('scroll', onScroll, { passive: true });
    return () => target.removeEventListener('scroll', onScroll);
  }, [activeRecipeId]);

  const recipe = useMemo(() => getRecipeById(activeRecipeId), [activeRecipeId]);

  const pairingProducts = useMemo(
    () => recipe.pairingProductIds.map((id) => getProductById(id)),
    [recipe.pairingProductIds]
  );

  if (effectiveBrand === 'we') {
    return <SearchPage />;
  }

  const displayTitle = isTc ? recipe.titleTc : recipe.title;
  const displaySummary = isTc ? recipe.summaryTc : recipe.summary;
  const totalShoppableItems =
    recipe.ingredients.length + recipe.seasonings.length;

  const metaTags = [
    isTc
      ? `備料：${recipe.prepTimeTc ?? recipe.prepTime}`
      : `Prep: ${recipe.prepTime}`,
    isTc
      ? `烹調：${recipe.cookTimeTc ?? recipe.cookTime}`
      : `Cook: ${recipe.cookTime}`,
    isTc
      ? `熱量：${recipe.caloriesTc ?? recipe.calories}`
      : `Cal: ${recipe.calories}`,
    isTc ? (recipe.difficultyTc ?? recipe.difficulty) : recipe.difficulty,
    isTc ? (recipe.servingsTagTc ?? recipe.servingsTag) : recipe.servingsTag,
  ];

  const handleShare = () => {
    showToast(isTc ? '已複製食譜連結' : 'Recipe link copied');
  };

  const renderShoppableRow = (row: RecipeIngredientRow) => {
    const product = getProductById(row.productId);
    const productTitle =
      isTc && product.nameTc ? product.nameTc : tc(product.name, isTc);
    const amountText = isTc
      ? (row.amountLabelTc ?? row.amountLabel ?? tc(product.shortSpec, true))
      : (row.amountLabel ?? product.shortSpec);

    return (
      <div
        key={row.productId}
        onClick={() => navigate('pdp', product.id)}
        className="py-[10px] border-b border-subtle last:border-b-0 flex items-center gap-[12px] cursor-pointer active:bg-[#FAF9F6] transition-colors"
      >
        <div className="w-[64px] h-[64px] bg-white border border-[#EFECE6] rounded-none shrink-0 overflow-hidden flex items-center justify-center">
          <img
            src={product.image}
            alt={productTitle}
            className="w-full h-full object-contain"
            loading="lazy"
          />
        </div>

        <div className="flex-1 min-w-0 flex flex-col gap-[3px]">
          <p className="text-[14px] leading-[20px] font-normal text-[#1A1A1A] line-clamp-2">
            {productTitle}
          </p>
          {amountText && (
            <p className="text-[12px] leading-[16px] text-[#666666] truncate">
              {amountText}
            </p>
          )}
          <div className="pt-[2px]">
            <PriceBlock
              price={product.price}
              originalPrice={product.originalPrice}
              size="md"
            />
          </div>
        </div>

        <div className="shrink-0 self-end">
          <ProductAddControl
            productId={product.id}
            size="sm"
            disabled={product.isOutOfStock}
          />
        </div>
      </div>
    );
  };

  return (
    <div
      ref={rootRef}
      className="min-h-dvh pb-[92px]"
      style={{ backgroundColor: t.canvasBg }}
    >
      {/* Floating Circular Top Bar (visible over hero photo when not scrolled) */}
      <div
        className={`app-fixed-bar top-0 z-30 px-[12px] pt-[max(12px,env(safe-area-inset-top))] pb-[8px] flex items-center justify-between transition-opacity duration-200 ${
          scrolled ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        <button
          type="button"
          onClick={goBack}
          aria-label={isTc ? '返回' : 'Back'}
          className="w-[36px] h-[36px] rounded-full bg-white/90 backdrop-blur-xs shadow-xs flex items-center justify-center active:scale-95"
        >
          <BrandIcon name="chevron-left" size={24} color="#1A1A1A" />
        </button>

        <button
          type="button"
          onClick={handleShare}
          aria-label={isTc ? '分享' : 'Share'}
          className="w-[36px] h-[36px] rounded-full bg-white/90 backdrop-blur-xs shadow-xs flex items-center justify-center active:scale-95"
        >
          <BrandIcon name="share" size={20} color="#1A1A1A" />
        </button>
      </div>

      {/* Scrolled Sticky Navigation Bar */}
      <header
        className={`app-fixed-bar top-0 z-40 bg-card border-b border-subtle shadow-xs transition-all duration-200 pt-[env(safe-area-inset-top)] ${
          scrolled
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 -translate-y-full pointer-events-none'
        }`}
      >
        <div className="h-[48px] px-[12px] flex items-center justify-between gap-[8px]">
          <div className="w-[36px] flex items-center shrink-0">
            <button
              type="button"
              onClick={goBack}
              aria-label={isTc ? '返回' : 'Back'}
              className="w-[36px] h-[36px] flex items-center justify-center shrink-0"
            >
              <BrandIcon name="chevron-left" size={24} color="#1A1A1A" />
            </button>
          </div>

          <h1 className="flex-1 text-center text-[16px] leading-[24px] font-bold font-sans text-[#1A1A1A] truncate">
            {displayTitle}
          </h1>

          <div className="w-[36px] flex items-center justify-end shrink-0">
            <button
              type="button"
              onClick={handleShare}
              aria-label={isTc ? '分享' : 'Share'}
              className="w-[36px] h-[36px] flex items-center justify-center shrink-0"
            >
              <BrandIcon name="share" size={24} color="#1A1A1A" />
            </button>
          </div>
        </div>
      </header>

      {/* 1. Full-Bleed 393x295 Hero Food Image (Figma 11251:212808) */}
      <section className="relative w-full h-[295px] bg-[#EAE6DE] overflow-hidden">
        <img
          src={recipe.heroImage}
          alt={displayTitle}
          className="w-full h-full object-cover"
        />
        <div
          className="absolute inset-x-0 top-0 h-[84px] bg-gradient-to-b from-black/25 to-transparent pointer-events-none"
          aria-hidden="true"
        />
      </section>

      {/* Main Stacked Editorial Modules */}
      <div className="flex flex-col gap-[12px]">
        {/* 2. Title, Sharp Rectangular Metadata Tags & Summary */}
        <section className="bg-card p-[16px] flex flex-col gap-[12px]">
          <h2
            className="text-[20px] leading-[28px] font-bold font-heading"
            style={{ color: '#1A1A1A' }}
          >
            {displayTitle}
          </h2>

          <div className="flex flex-wrap items-center gap-[6px]">
            {metaTags.map((tag) => (
              <span
                key={tag}
                className="px-[8px] py-[3px] border border-[#E0E0E0] bg-white rounded-none text-[11px] leading-[16px] text-[#3D3D3D]"
              >
                {tag}
              </span>
            ))}
          </div>

          <p className="text-[14px] leading-[21px] text-[#3D3D3D]">
            {displaySummary}
          </p>
        </section>

        {/* 3A. Shoppable Ingredient List */}
        <section className="bg-card p-[16px] flex flex-col gap-[8px]">
          <ModuleTitle
            title={isTc ? '食材清單' : 'Ingredient list'}
            rightSlot={
              <span className="text-[12px] leading-[16px] text-[#666666] shrink-0">
                {isTc
                  ? `共 ${recipe.ingredients.length} 款`
                  : `${recipe.ingredients.length} items`}
              </span>
            }
          />
          <div className="flex flex-col">
            {recipe.ingredients.map(renderShoppableRow)}
          </div>
        </section>

        {/* 3B. Shoppable Seasoning List */}
        <section className="bg-card p-[16px] flex flex-col gap-[8px]">
          <ModuleTitle
            title={isTc ? '調料清單' : 'Seasoning list'}
            rightSlot={
              <span className="text-[12px] leading-[16px] text-[#666666] shrink-0">
                {isTc
                  ? `共 ${recipe.seasonings.length} 款`
                  : `${recipe.seasonings.length} items`}
              </span>
            }
          />
          <div className="flex flex-col">
            {recipe.seasonings.map(renderShoppableRow)}
          </div>
        </section>

        {/* 4. Video Tutorial (if configured) OR Production Steps (1 ~ 5) */}
        {recipe.tutorialVideo ? (
          <section className="bg-card p-[16px] flex flex-col gap-[12px]">
            <ModuleTitle title={isTc ? '教學影片' : 'Video tutorial'} />
            <button
              type="button"
              onClick={() =>
                showToast(
                  isTc
                    ? '全屏影片播放功能暫未開放'
                    : 'Full-screen video playback coming soon'
                )
              }
              aria-label={isTc ? '播放教學影片' : 'Play video tutorial'}
              className="w-full aspect-video relative bg-[#1A1A1A] rounded-none overflow-hidden cursor-pointer group"
            >
              <img
                src={recipe.tutorialVideo.coverImage}
                alt={displayTitle}
                className="w-full h-full object-cover"
              />
              <div
                className="absolute inset-0 bg-black/20 pointer-events-none"
                aria-hidden="true"
              />
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="w-[56px] h-[56px] rounded-full bg-black/55 backdrop-blur-xs border border-white/85 flex items-center justify-center shadow-lg group-active:scale-95 transition-transform">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 20 20"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="translate-x-[1px]"
                    aria-hidden="true"
                  >
                    <path d="M5 3.5L16.5 10L5 16.5V3.5Z" fill="#FFFFFF" />
                  </svg>
                </span>
              </span>
              <span className="absolute bottom-[10px] right-[10px] px-[8px] py-[2px] bg-black/70 text-white text-[11px] leading-[16px] font-medium tabular-nums">
                {recipe.tutorialVideo.duration}
              </span>
            </button>
          </section>
        ) : (
          <section className="bg-card p-[16px] flex flex-col gap-[16px]">
            <ModuleTitle title={isTc ? '製作步驟' : 'Production steps'} />

            <div className="flex flex-col gap-[20px]">
              {recipe.steps.map((step) => {
                const stepTitle = isTc ? step.titleTc : step.title;
                const stepDesc = isTc ? step.descriptionTc : step.description;

                return (
                  <div
                    key={step.stepNumber}
                    className="flex flex-col gap-[10px]"
                  >
                    <div className="flex items-center gap-[8px]">
                      <span
                        className="px-[8px] py-[2px] text-[11px] leading-[16px] font-bold font-heading text-white rounded-none shrink-0"
                        style={{ backgroundColor: 'var(--color-brand-primary)' }}
                      >
                        {isTc ? `步驟 ${step.stepNumber}` : `STEP ${step.stepNumber}`}
                      </span>
                      <h3 className="text-[15px] leading-[22px] font-bold font-heading text-[#1A1A1A]">
                        {stepTitle}
                      </h3>
                    </div>

                    <p className="text-[14px] leading-[21px] text-[#3D3D3D]">
                      {stepDesc}
                    </p>

                    <div className="w-full h-[188px] bg-[#EAE6DE] rounded-none overflow-hidden">
                      <img
                        src={step.image}
                        alt={stepTitle}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* 5. Perfect Pairings Shelf (3 Drinks / Wines with full-width + Add button) */}
        <section className="bg-card p-[16px] flex flex-col gap-[12px]">
          <ModuleTitle
            title={isTc ? '佐餐搭配' : 'Perfect Pairings'}
            subtitle={
              isTc
                ? '精選餐酒與飲品，昇華料理風味'
                : 'Curated wines & drinks to complement this dish'
            }
          />
          <div className="flex items-stretch gap-[8px] overflow-x-auto no-scrollbar">
            {pairingProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                variant="compact"
                className="w-[136px] shrink-0 border border-[#EFECE6]"
              />
            ))}
          </div>
        </section>
      </div>

      {/* 6. Sticky Bottom Footer: Cart Entry + Full-width 48px #28443C "Add all items" CTA */}
      <footer className="app-fixed-bar bottom-0 z-30 bg-card border-t border-subtle px-[16px] pt-[10px] pb-[max(14px,env(safe-area-inset-bottom))] flex items-center gap-[12px] shadow-[0_-2px_8px_rgba(0,0,0,0.06)]">
        <button
          type="button"
          onClick={() => navigate('cart')}
          aria-label={isTc ? '前往購物車' : 'Go to cart'}
          className="relative w-[40px] h-[48px] flex items-center justify-center shrink-0 active:opacity-75"
        >
          <BrandIcon
            name="tab-cart"
            size={24}
            color="var(--color-brand-primary)"
          />
          {cartCount > 0 && (
            <span
              className="absolute top-[4px] right-0 min-w-[15px] h-[15px] px-[3px] rounded-full border border-white text-[10px] leading-[13px] font-medium text-[#1A1A1A] flex items-center justify-center tabular-nums"
              style={{ backgroundColor: 'var(--color-accent-gold)' }}
            >
              {cartCount > 99 ? '99+' : cartCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => addAllRecipeItemsToCart(recipe.id)}
          className="flex-1 h-[48px] rounded-btn bg-brand text-on-brand text-[15px] leading-[22px] font-bold flex items-center justify-center gap-[6px] active:opacity-90 transition-opacity"
        >
          <BrandIcon name="plus" size={16} color="var(--color-brand-on-primary)" />
          <span>
            {isTc
              ? `一鍵加購全部食材 (${totalShoppableItems})`
              : `Add all items (${totalShoppableItems})`}
          </span>
        </button>
      </footer>
    </div>
  );
};
