import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { PRODUCTS, SEARCH_ASSETS } from '../../data/catalog';
import { getTotalCartCount, useAppStore } from '../../store/useAppStore';
import { PriceBlock } from '../../components/shared/PriceBlock';
import { ProductAddControl } from '../../components/shared/ProductAddControl';
import { getThemeTokens } from '../../theme/themeConfig';
import { tc } from '../../i18n/mpTc';

const MP_TRENDING_RECIPES = [
  {
    id: 'recipe-1',
    title: 'Grilled Chicken & Avocado Salad',
    image: '/assets/figma/mp/recipe-salad.png',
    tags: ['15min', 'Easy', 'One-person meal'],
    query: 'Beef',
  },
  {
    id: 'recipe-2',
    title: 'Creamy Shrimp Pasta',
    image: '/assets/figma/mp/recipe-pasta.png',
    tags: ['30min', 'Easy'],
    query: 'Milk',
  },
  {
    id: 'recipe-3',
    title: 'Margherita Pizza',
    image: '/assets/figma/mp/recipe-pizza.png',
    tags: ['30min', 'Easy'],
    query: 'Wine',
  },
];

const DISCOVER_TERMS = [
  'Buy Cognac, Get 2 Bottles of Red or White Wine',
  'Mooncake Offers',
  'Zespri Kiwifruit',
  'Milk',
];

const TRENDING_CAMPAIGNS = [
  {
    id: 'camp-1',
    title: 'Chocolate butter roll',
    subtitle: 'French classic, with 24 layers of laminated pastry for crispness in every layer.',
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
];

export const SearchPage: React.FC = () => {
  const goBack = useAppStore((s) => s.goBack);
  const navigate = useAppStore((s) => s.navigate);
  const searchHistory = useAppStore((s) => s.searchHistory);
  const submitSearch = useAppStore((s) => s.submitSearch);
  const clearSearchHistory = useAppStore((s) => s.clearSearchHistory);
  const showToast = useAppStore((s) => s.showToast);
  const appTheme = useAppStore((s) => s.appTheme);
  const t = getThemeTokens(appTheme);
  const cartCount = useAppStore((s) => getTotalCartCount(s.cartItems));

  const [inputValue, setInputValue] = useState('');

  const topMeatProducts = TOP_MEAT_IDS.map((id) =>
    PRODUCTS.find((p) => p.id === id)
  ).filter((p): p is NonNullable<typeof p> => Boolean(p));

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const term = inputValue.trim() || (t.isMp ? 'Beef' : 'Milk');
    submitSearch(term);
  };

  const mpHeadingStyle = t.isMp
    ? { fontFamily: t.headingFont, color: t.headingColor, fontWeight: 600 }
    : undefined;

  return (
    <div
      className="min-h-dvh pb-[32px]"
      style={{ backgroundColor: t.canvasBg }}
    >
      {/* Fixed Navigation Search Bar (Figma 6834:66928 WE / 9103:245730 MP) */}
      <header className="app-fixed-bar top-0 z-40 bg-white pt-[env(safe-area-inset-top)]">
        <form
          onSubmit={handleSearchSubmit}
          className="h-[48px] px-[12px] flex items-center gap-[8px]"
        >
          <button
            type="button"
            onClick={goBack}
            aria-label="Back"
            className="w-[36px] h-[40px] flex items-center justify-center shrink-0"
          >
            <img
              src={SEARCH_ASSETS.chevronLeft}
              alt=""
              className="w-[28px] h-[28px] object-contain"
            />
          </button>

          <div
            className={`flex-1 h-[36px] bg-white border border-[#E0E0E0] flex items-center overflow-hidden min-w-0 ${
              t.isMp ? 'rounded-none' : 'rounded-[8px]'
            }`}
          >
            <div className="flex-1 h-full flex items-center gap-[8px] pl-[12px] pr-[6px] min-w-0">
              <img
                src={t.isMp ? t.icons.search : SEARCH_ASSETS.search}
                alt=""
                className="w-[16px] h-[16px] shrink-0 object-contain"
              />
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={t.isMp ? tc('Beef', t.isTc) : 'Search products'}
                aria-label="Search products"
                className="flex-1 min-w-0 bg-transparent text-[14px] leading-[20px] text-[#1A1A1A] placeholder:text-[#858585] outline-none"
              />
              {inputValue.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setInputValue('')}
                  aria-label="Clear input"
                  className="w-[18px] h-[18px] rounded-full bg-[#E0E0E0] text-[#666666] text-[11px] flex items-center justify-center shrink-0"
                >
                  ×
                </button>
              ) : t.isMp ? (
                <button
                  type="button"
                  onClick={() => showToast('该功能暂未实现')}
                  aria-label="Scan barcode"
                  className="w-[24px] h-[24px] flex items-center justify-center shrink-0 active:opacity-70"
                >
                  <img
                    src={t.icons.qrScan}
                    alt=""
                    className="w-[18px] h-[18px] object-contain"
                  />
                </button>
              ) : null}
            </div>

            <div className={`h-full flex items-center shrink-0 ${t.isMp ? 'pr-[2px] py-[2px]' : 'pr-[4px] py-[4px]'}`}>
              <button
                type="submit"
                className={
                  t.isMp
                    ? 'h-[30px] min-w-[64px] px-[12px] rounded-none bg-[#F2F2F2] text-[12px] leading-[16px] font-medium flex items-center justify-center active:opacity-80'
                    : 'h-[28px] min-w-[64px] px-[12px] rounded-[4px] bg-[#FFF6F5] text-[#E40032] text-[12px] leading-[16px] font-semibold flex items-center justify-center active:opacity-80'
                }
                style={t.isMp ? { color: t.primary } : undefined}
              >
                {tc('Search', t.isTc)}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('cart')}
            aria-label="Cart"
            className="relative w-[36px] h-[40px] flex items-center justify-center shrink-0"
          >
            <img
              src={t.isMp ? t.icons.tabCart : SEARCH_ASSETS.cartEntry}
              alt=""
              className={t.isMp ? 'w-[22px] h-[22px] object-contain' : 'w-[28px] h-[28px] object-contain'}
              style={t.isMp ? { filter: 'brightness(0)' } : undefined}
            />
            {cartCount > 0 && (
              <span
                className="absolute top-[2px] right-0 min-w-[14px] h-[14px] px-[2px] rounded-full border border-white text-[9px] leading-[12px] font-medium flex items-center justify-center"
                style={
                  t.isMpOpt1
                    ? { backgroundColor: t.accentBlue, color: t.gold }
                    : { backgroundColor: '#FFCF00', color: '#1A1A1A' }
                }
              >
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </button>
        </form>
      </header>

      {/* Main Search Entry Content (Figma 5908:440003 WE / 9103:245730 MP) */}
      <div className={`pt-[56px] flex flex-col gap-[16px] ${t.isMp ? 'px-[16px]' : 'px-[12px]'}`}>
        {/* Search History — Hidden completely when empty per Figma sticky note 8021:103680 */}
        {searchHistory.length > 0 && (
          <section className="flex flex-col gap-[8px]">
            <div className="h-[40px] py-[8px] flex items-center justify-between">
              <h2
                className="text-[16px] leading-[24px] font-bold text-[#1A1A1A]"
                style={mpHeadingStyle}
              >
                {tc('Search history', t.isTc)}
              </h2>
              <button
                type="button"
                onClick={clearSearchHistory}
                aria-label="Clear search history"
                className="w-[24px] h-[24px] flex items-center justify-center active:opacity-60"
              >
                <img
                  src={SEARCH_ASSETS.trash}
                  alt=""
                  className="w-[24px] h-[24px] object-contain"
                />
              </button>
            </div>

            <div className="flex flex-wrap gap-[8px]">
              {searchHistory.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => submitSearch(term)}
                  className="bg-white h-[32px] min-w-[64px] px-[12px] rounded-full text-[12px] leading-[16px] font-normal text-[#1A1A1A] flex items-center justify-center active:bg-[#EFEFEF] transition-colors"
                >
                  {tc(term, t.isTc)}
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Discover Section (Figma 5908:440020) */}
        <section className="flex flex-col gap-[8px]">
          <div className="h-[40px] py-[8px] flex items-center justify-between">
            <h2
              className="text-[16px] leading-[24px] font-bold text-[#1A1A1A]"
              style={mpHeadingStyle}
            >
              {tc('Discover', t.isTc)}
            </h2>
          </div>

          <div className="flex flex-wrap gap-[8px]">
            {DISCOVER_TERMS.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => submitSearch(term)}
                className="bg-white h-[32px] min-w-[64px] px-[12px] rounded-full text-[12px] leading-[16px] font-normal text-[#1A1A1A] flex items-center justify-center text-left active:bg-[#EFEFEF] transition-colors"
              >
                {tc(term, t.isTc)}
              </button>
            ))}
          </div>
        </section>

        {/* MP: Trending Recipes (Figma 9103:245730) | WE: Ranking Horizontal Carousel */}
        {t.isMp ? (
          <section className="flex flex-col gap-[10px] pt-[4px]">
            <div className="h-[40px] flex items-center justify-between">
              <h2
                className="text-[16px] leading-[24px] font-semibold"
                style={mpHeadingStyle}
              >
                {tc('Trending Recipes', t.isTc)}
              </h2>
              <button
                type="button"
                onClick={() => showToast('该功能暂未实现')}
                aria-label="View all recipes"
                className="w-[24px] h-[24px] flex items-center justify-center text-[#1A1A1A] active:opacity-60"
              >
                <ArrowRight className="w-[18px] h-[18px]" strokeWidth={1.6} />
              </button>
            </div>

            <div className="-mx-[16px] px-[16px] flex gap-[12px] overflow-x-auto no-scrollbar pb-[4px]">
              {MP_TRENDING_RECIPES.map((recipe) => (
                <button
                  key={recipe.id}
                  type="button"
                  onClick={() => submitSearch(recipe.query)}
                  className="w-[144px] shrink-0 text-left flex flex-col active:opacity-85 transition-opacity"
                >
                  <div className="w-[144px] h-[96px] overflow-hidden bg-[#EAE6DE] shrink-0">
                    <img
                      src={recipe.image}
                      alt={recipe.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="mt-[10px] text-[14px] leading-[19px] font-medium text-[#1A1A1A] line-clamp-2">
                    {tc(recipe.title, t.isTc)}
                  </p>
                  <div className="mt-[8px] flex flex-wrap gap-[6px]">
                    {recipe.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-[6px] py-[2px] border border-[#D4D4D4] text-[11px] leading-[16px] text-[#5E5E5E] bg-transparent rounded-none"
                      >
                        {tc(tag, t.isTc)}
                      </span>
                    ))}
                  </div>
                </button>
              ))}
            </div>
          </section>
        ) : (
        <section className="-mx-[12px] px-[12px] py-[12px] flex gap-[12px] overflow-x-auto no-scrollbar">
          {/* Card 1: Trending picks (Figma 8506:124187) */}
          <div
            className="w-[280px] shrink-0 rounded-[12px] border-2 border-white overflow-hidden relative flex flex-col"
            style={{
              backgroundImage:
                'linear-gradient(208.39deg, #FFE2E0 9.81%, #FFFFFF 30.65%)',
            }}
          >
            {/* Decorative Trophy Watermark */}
            <img
              src={SEARCH_ASSETS.rankingBg1}
              alt=""
              aria-hidden="true"
              className="absolute left-[101px] top-[-34px] w-[99px] h-[99px] rotate-[19.46deg] opacity-10 object-cover pointer-events-none"
            />

            {/* Module Header */}
            <div className="p-[12px] flex items-center justify-between relative z-10">
              <h3 className="text-[16px] leading-[24px] font-bold text-[#1A1A1A]">
                Trending picks
              </h3>
              <button
                type="button"
                onClick={() => submitSearch('Milk')}
                className="h-[24px] flex items-center gap-[4px] text-[12px] leading-[16px] font-semibold text-[#666666]"
              >
                <span>See all</span>
                <img
                  src={SEARCH_ASSETS.seeAllChevron}
                  alt=""
                  className="w-[16px] h-[16px] object-contain"
                />
              </button>
            </div>

            {/* Campaign List (Figma 7130:304768) */}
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
                      {item.title}
                    </p>
                    <p className="text-[12px] leading-[16px] font-normal text-[#3D3D3D] line-clamp-2">
                      {item.subtitle}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Card 2: Top Meat (Figma 8506:124196) */}
          <div
            className="w-[280px] shrink-0 rounded-[12px] border-2 border-white overflow-hidden relative flex flex-col"
            style={{
              backgroundImage:
                'linear-gradient(208.39deg, #FFFCF4 9.81%, #FFFFFF 30.65%)',
            }}
          >
            {/* Decorative Watermark */}
            <img
              src={SEARCH_ASSETS.rankingBg2}
              alt=""
              aria-hidden="true"
              className="absolute left-[101px] top-[-34px] w-[99px] h-[99px] rotate-[19.46deg] opacity-[0.12] object-cover pointer-events-none"
            />

            {/* Module Header */}
            <div className="p-[12px] flex items-center justify-between relative z-10">
              <h3 className="text-[16px] leading-[24px] font-bold text-[#1A1A1A]">
                Top Meat
              </h3>
              <button
                type="button"
                onClick={() => submitSearch('Beef')}
                className="h-[24px] flex items-center gap-[4px] text-[12px] leading-[16px] font-semibold text-[#666666]"
              >
                <span>See all</span>
                <img
                  src={SEARCH_ASSETS.seeAllChevron}
                  alt=""
                  className="w-[16px] h-[16px] object-contain"
                />
              </button>
            </div>

            {/* Meat Product Rows */}
            <div className="flex flex-col px-[4px] pb-[8px] relative z-10">
              {topMeatProducts.map((product) => (
                <div
                  key={product.id}
                  onClick={() => navigate('pdp', product.id)}
                  className="flex items-start gap-[8px] pt-[8px] pb-[4px] pl-[8px] pr-[4px] cursor-pointer active:bg-black/[0.02]"
                >
                  <div className="w-[64px] h-[64px] rounded-[4px] bg-white overflow-hidden shrink-0 flex items-center justify-center">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between min-h-[76px]">
                    <p className="text-[14px] leading-[20px] font-normal text-[#1A1A1A] line-clamp-2 pr-[4px]">
                      {product.name}
                    </p>
                    <div className="relative flex items-end min-h-[32px] pt-[4px]">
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
