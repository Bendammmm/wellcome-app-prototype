import React, { useState } from 'react';
import { PRODUCTS, SEARCH_ASSETS } from '../../data/catalog';
import { RECIPES } from '../../data/recipes';
import { getTotalCartCount, useAppStore } from '../../store/useAppStore';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { FilterPill } from '../../components/shared/FilterPill';
import { PriceBlock } from '../../components/shared/PriceBlock';
import { ProductAddControl } from '../../components/shared/ProductAddControl';
import { useEffectiveTheme } from '../../theme/themeConfig';
import { tc, useI18n } from '../../i18n/mpTc';

const DISCOVER_TERMS = [
  'Wine',
  'Noodles',
  'Milk',
  'Buy Cognac, Get 2 Bottles of Red or White Wine',
  'Zespri Kiwifruit',
];

const TRENDING_CAMPAIGNS = [
  {
    id: 'camp-1',
    title: 'Chocolate butter roll',
    subtitle:
      'French classic, with 24 layers of laminated pastry for crispness in every layer.',
    image: SEARCH_ASSETS.campaign1,
    query: 'Milk',
  },
  {
    id: 'camp-2',
    title: 'Raw chocolate lava cake',
    subtitle: 'Celebrate Mid-Autumn Together',
    image: SEARCH_ASSETS.campaign2,
    query: 'Cheese',
  },
  {
    id: 'camp-3',
    title: 'Quick breakfast dish',
    subtitle: 'Thick-cut bread special',
    image: SEARCH_ASSETS.campaign3,
    query: 'Milk',
  },
  {
    id: 'camp-4',
    title: 'Seafood hot pot',
    subtitle:
      'Low in fat and high in protein! A selection of 5 ingredients including black tiger shrimp and baby squid.',
    image: SEARCH_ASSETS.campaign4,
    query: 'Beef',
  },
  {
    id: 'camp-5',
    title: 'Selected kiwi fruit',
    subtitle: 'Imported Thai kiwi, fragrant and delicious',
    image: SEARCH_ASSETS.campaign5,
    productId: 'zespri-kiwi',
  },
];

const TOP_MEAT_IDS = [
  'aus-ribeye-200g',
  'peppercorn-beef-burgers',
  'imported-ribeye-800g',
  'us-beef-blade',
  'wagyu-ribeye-200g',
];

export const SearchPage: React.FC = () => {
  const goBack = useAppStore((s) => s.goBack);
  const navigate = useAppStore((s) => s.navigate);
  const openRecipeDetail = useAppStore((s) => s.openRecipeDetail);
  const searchHistory = useAppStore((s) => s.searchHistory);
  const submitSearch = useAppStore((s) => s.submitSearch);
  const clearSearchHistory = useAppStore((s) => s.clearSearchHistory);
  const t = useEffectiveTheme();
  const { isTc } = useI18n();
  const cartCount = useAppStore((s) => getTotalCartCount(s.cartItems));

  const [inputValue, setInputValue] = useState('');

  const topMeatProducts = TOP_MEAT_IDS.map((id) =>
    PRODUCTS.find((p) => p.id === id)
  ).filter((p): p is NonNullable<typeof p> => Boolean(p));

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const term = inputValue.trim() || 'Milk';
    submitSearch(term);
  };

  const mpHeadingStyle = t.isMp
    ? { fontFamily: t.headingFont, color: t.headingColor, fontWeight: 700 }
    : undefined;

  return (
    <div
      className="min-h-dvh pb-[32px]"
      style={{ backgroundColor: t.canvasBg }}
    >
      {/* Sticky Navigation Search Bar (Figma 6834:66928 WE / 11309:220513 MP) */}
      <header className="sticky top-0 z-40 bg-white pt-[env(safe-area-inset-top)]">
        <form
          onSubmit={handleSearchSubmit}
          className="h-[48px] px-[12px] flex items-center gap-[8px]"
        >
          <button
            type="button"
            onClick={goBack}
            aria-label={tc('Back', isTc)}
            className="w-[36px] h-[40px] flex items-center justify-center shrink-0"
          >
            <BrandIcon name="chevron-left" size={24} color="#1A1A1A" />
          </button>

          <div className="flex-1 h-[36px] bg-white border border-default rounded-input flex items-center overflow-hidden min-w-0">
            <div className="flex-1 h-full flex items-center gap-[8px] pl-[12px] pr-[6px] min-w-0">
              <BrandIcon
                name="search"
                size={16}
                color={t.isMp ? '#858585' : '#1A1A1A'}
              />
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={tc('Search products', isTc)}
                aria-label={tc('Search products', isTc)}
                className="flex-1 min-w-0 bg-transparent text-[14px] leading-[20px] text-[#1A1A1A] placeholder:text-[#858585] outline-none"
              />
              {inputValue.length > 0 && (
                <button
                  type="button"
                  onClick={() => setInputValue('')}
                  aria-label="Clear input"
                  className="w-[18px] h-[18px] rounded-full bg-[#E0E0E0] text-[#666666] flex items-center justify-center shrink-0"
                >
                  <BrandIcon name="close" size={11} color="#666666" />
                </button>
              )}
            </div>

            <div
              className={`h-full flex items-center shrink-0 ${
                t.isMp ? 'pr-[2px] py-[2px]' : 'pr-[4px] py-[4px]'
              }`}
            >
              <button
                type="submit"
                className={
                  t.isMp
                    ? 'h-[30px] min-w-[64px] px-[12px] rounded-sm-token bg-brand-50 text-brand text-[12px] leading-[16px] font-medium flex items-center justify-center active:opacity-80'
                    : 'h-[28px] min-w-[64px] px-[12px] rounded-sm-token bg-brand-50 text-brand text-[12px] leading-[16px] font-semibold flex items-center justify-center active:opacity-80'
                }
              >
                {tc('Search', isTc)}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('cart')}
            aria-label={tc('Cart', isTc)}
            className="relative w-[36px] h-[40px] flex items-center justify-center shrink-0"
          >
            <BrandIcon name="tab-cart" size={24} color="#1A1A1A" />
            {cartCount > 0 && (
              <span
                className="absolute top-[2px] right-0 min-w-[14px] h-[14px] px-[2px] rounded-full border border-white text-[9px] leading-[12px] font-medium text-[#1A1A1A] flex items-center justify-center"
                style={{ backgroundColor: 'var(--color-accent-gold)' }}
              >
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </button>
        </form>
      </header>

      {/* Main Search Entry Content */}
      <div
        className={`pt-[8px] flex flex-col gap-[16px] ${
          t.isMp ? 'px-[16px]' : 'px-[12px]'
        }`}
      >
        {/* Search History — Hidden completely when empty per Figma sticky note 8021:103680 */}
        {searchHistory.length > 0 && (
          <section className="flex flex-col gap-[8px]">
            <div className="h-[40px] py-[8px] flex items-center justify-between">
              <h2
                className="text-[16px] leading-[24px] font-bold text-[#1A1A1A]"
                style={mpHeadingStyle}
              >
                {tc('Search history', isTc)}
              </h2>
              <button
                type="button"
                onClick={clearSearchHistory}
                aria-label="Clear search history"
                className="w-[24px] h-[24px] flex items-center justify-center active:opacity-60"
              >
                <BrandIcon name="trash" size={22} color="#666666" />
              </button>
            </div>

            <div className="flex flex-wrap gap-[8px]">
              {searchHistory.map((term) => (
                <FilterPill
                  key={term}
                  label={tc(term, isTc)}
                  onClick={() => submitSearch(isTc ? tc(term, true) : term)}
                  className="min-w-[64px] font-normal"
                  style={{ backgroundColor: '#FFFFFF' }}
                />
              ))}
            </div>
          </section>
        )}

        {/* Discover Section */}
        <section className="flex flex-col gap-[8px]">
          <div className="h-[40px] py-[8px] flex items-center justify-between">
            <h2
              className="text-[16px] leading-[24px] font-bold text-[#1A1A1A]"
              style={mpHeadingStyle}
            >
              {tc('Discover', isTc)}
            </h2>
          </div>

          <div className="flex flex-wrap gap-[8px]">
            {DISCOVER_TERMS.map((term) => (
              <FilterPill
                key={term}
                label={tc(term, isTc)}
                onClick={() => submitSearch(isTc ? tc(term, true) : term)}
                className="min-w-[64px] font-normal text-left"
                style={{ backgroundColor: '#FFFFFF' }}
              />
            ))}
          </div>
        </section>

        {/* STRICT BRAND ISOLATION:
            - MP ONLY: Trending Recipes (opens RecipesListPage / RecipesDetailPage)
            - WE ONLY: Ranking Horizontal Carousel (Trending picks & Top Meat; NEVER shows Recipes) */}
        {t.isMp ? (
          <section className="flex flex-col gap-[10px] pt-[4px]">
            <div className="h-[40px] flex items-center justify-between">
              <h2
                className="text-[16px] leading-[24px] font-bold"
                style={mpHeadingStyle}
              >
                {tc('Trending Recipes', isTc)}
              </h2>
              <button
                type="button"
                onClick={() => navigate('recipes-list')}
                aria-label={isTc ? '查看全部食譜' : 'View all recipes'}
                className="h-[28px] inline-flex items-center gap-[2px] text-[12px] leading-[16px] text-[#666666] active:opacity-70"
              >
                <span>{tc('View all', isTc)}</span>
                <BrandIcon name="chevron-right" size={16} color="#666666" />
              </button>
            </div>

            <div className="-mx-[16px] px-[16px] flex gap-[12px] overflow-x-auto no-scrollbar pb-[4px]">
              {RECIPES.map((recipe) => {
                const recipeTitle = isTc ? recipe.titleTc : recipe.title;
                const recipeTags = (
                  (isTc ? recipe.tagsTc : recipe.tags) ?? [
                    isTc
                      ? (recipe.prepTimeTc ?? recipe.prepTime)
                      : recipe.prepTime,
                    isTc
                      ? (recipe.difficultyTc ?? recipe.difficulty)
                      : recipe.difficulty,
                  ]
                ).slice(0, 2);

                return (
                  <button
                    key={recipe.id}
                    type="button"
                    onClick={() => openRecipeDetail(recipe.id)}
                    className="w-[152px] shrink-0 text-left flex flex-col cursor-pointer active:opacity-85 transition-opacity"
                  >
                    <div className="w-[152px] h-[102px] overflow-hidden bg-[#EAE6DE] rounded-none shrink-0">
                      <img
                        src={recipe.heroImage}
                        alt={recipeTitle}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <p className="mt-[10px] text-[14px] leading-[20px] font-medium text-[#1A1A1A] line-clamp-2">
                      {recipeTitle}
                    </p>
                    <div className="mt-[8px] flex flex-wrap gap-[6px]">
                      {recipeTags.map((tag) => (
                        <span
                          key={tag}
                          className="px-[6px] py-[2px] border border-[#E0E0E0] text-[11px] leading-[16px] text-[#5E5E5E] bg-white rounded-none"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        ) : (
          <section className="-mx-[12px] px-[12px] py-[12px] flex items-stretch gap-[12px] overflow-x-auto no-scrollbar">
            {/* Card 1: Trending picks */}
            <div
              className="w-[280px] shrink-0 rounded-[12px] border-2 border-white overflow-hidden relative flex flex-col"
              style={{
                backgroundImage:
                  'linear-gradient(208.39deg, #FFE2E0 9.81%, #FFFFFF 30.65%)',
              }}
            >
              <img
                src={SEARCH_ASSETS.rankingBg1}
                alt=""
                aria-hidden="true"
                className="absolute left-[101px] top-[-34px] w-[99px] h-[99px] rotate-[19.46deg] opacity-10 object-cover pointer-events-none"
              />

              <div className="p-[12px] flex items-center justify-between relative z-10">
                <h3 className="text-[16px] leading-[24px] font-bold text-[#1A1A1A]">
                  {tc('Trending picks', isTc)}
                </h3>
                <button
                  type="button"
                  onClick={() => submitSearch('Milk')}
                  className="h-[24px] flex items-center gap-[4px] text-[12px] leading-[16px] font-semibold text-[#666666]"
                >
                  <span>{tc('See all', isTc)}</span>
                  <BrandIcon name="chevron-right" size={16} color="#666666" />
                </button>
              </div>

              <div className="flex flex-col relative z-10">
                {TRENDING_CAMPAIGNS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (item.productId) {
                        navigate('pdp', item.productId);
                      } else if (item.query) {
                        submitSearch(item.query);
                      }
                    }}
                    className="h-[88px] px-[12px] py-[8px] flex items-center gap-[8px] text-left active:bg-black/[0.02] transition-colors"
                  >
                    <div className="w-[64px] h-[64px] rounded-[8px] overflow-hidden shrink-0 bg-[#F7F7F7]">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
                      <p className="text-[14px] leading-[20px] font-semibold text-[#1A1A1A] truncate">
                        {tc(item.title, isTc)}
                      </p>
                      <p className="text-[12px] leading-[16px] font-normal text-[#3D3D3D] line-clamp-2">
                        {tc(item.subtitle, isTc)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Card 2: Top Meat */}
            <div
              className="w-[280px] shrink-0 rounded-[12px] border-2 border-white overflow-hidden relative flex flex-col"
              style={{
                backgroundImage:
                  'linear-gradient(208.39deg, #FFFCF4 9.81%, #FFFFFF 30.65%)',
              }}
            >
              <img
                src={SEARCH_ASSETS.rankingBg2}
                alt=""
                aria-hidden="true"
                className="absolute left-[101px] top-[-34px] w-[99px] h-[99px] rotate-[19.46deg] opacity-[0.12] object-cover pointer-events-none"
              />

              <div className="p-[12px] flex items-center justify-between relative z-10">
                <h3 className="text-[16px] leading-[24px] font-bold text-[#1A1A1A]">
                  {tc('Top Meat', isTc)}
                </h3>
                <button
                  type="button"
                  onClick={() => submitSearch('Beef')}
                  className="h-[24px] flex items-center gap-[4px] text-[12px] leading-[16px] font-semibold text-[#666666]"
                >
                  <span>{tc('See all', isTc)}</span>
                  <BrandIcon name="chevron-right" size={16} color="#666666" />
                </button>
              </div>

              <div className="flex flex-col relative z-10">
                {topMeatProducts.map((product) => (
                  <div
                    key={product.id}
                    onClick={() => navigate('pdp', product.id)}
                    className="h-[88px] px-[12px] py-[8px] flex items-center gap-[8px] cursor-pointer active:bg-black/[0.02] transition-colors"
                  >
                    <div className="w-[64px] h-[64px] rounded-[8px] bg-white overflow-hidden shrink-0 flex items-center justify-center">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="flex-1 min-w-0 h-[72px] flex flex-col justify-between">
                      <p className="text-[13px] leading-[18px] font-normal text-[#1A1A1A] line-clamp-2 pr-[4px]">
                        {tc(product.name, isTc)}
                      </p>
                      <div className="relative flex items-end min-h-[28px]">
                        <PriceBlock price={product.price} size="md" />
                        <ProductAddControl
                          productId={product.id}
                          disabled={product.isOutOfStock}
                          className="absolute bottom-0 right-0 z-10"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
