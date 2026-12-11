import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ASSETS, PRODUCTS, SEARCH_ASSETS } from '../../data/catalog';
import { getTotalCartCount, useAppStore } from '../../store/useAppStore';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { CartCountBadge } from '../../components/shared/CartCountBadge';
import { FilterPill } from '../../components/shared/FilterPill';
import { ProductCard } from '../../components/shared/ProductCard';
import { SearchBar } from '../../components/shared/SearchBar';
import { FilterDrawer, productMatchesFilterOption } from './FilterDrawer';
import { useEffectiveTheme } from '../../theme/themeConfig';
import { tc, useI18n } from '../../i18n/mpTc';
import type { Product } from '../../types';

type SortMode = 'relevance' | 'sales' | 'price_asc' | 'price_desc';

interface QuickFilterItem {
  id: string;
  label: string;
  image: string;
  imgClass: string;
  match?: (product: Product) => boolean;
}

const QUICK_FILTERS_MILK: QuickFilterItem[] = [
  {
    id: 'Organic',
    label: 'Organic',
    image: SEARCH_ASSETS.qfOrganic,
    imgClass:
      'absolute h-[738.45%] left-[-231.1%] max-w-none top-[-520.61%] w-[341.23%]',
  },
  {
    id: 'Low fat',
    label: 'Low fat',
    image: SEARCH_ASSETS.qfLowfat,
    imgClass:
      'absolute h-[253.51%] left-[-8.57%] max-w-none top-[-76.75%] w-[117.14%]',
  },
  {
    id: 'Milk powder',
    label: 'Milk powder',
    image: SEARCH_ASSETS.qfPowder,
    imgClass: 'w-full h-full object-cover',
  },
  {
    id: 'Fresh milk',
    label: 'Fresh milk',
    image: SEARCH_ASSETS.qfFresh,
    imgClass: 'w-full h-full object-cover',
  },
  {
    id: 'Pure milk',
    label: 'Pure milk',
    image: SEARCH_ASSETS.qfPure,
    imgClass: 'w-full h-full object-cover',
  },
];

const QUICK_FILTERS_WINE: QuickFilterItem[] = [
  {
    id: 'Red wine',
    label: 'Red wine',
    image: ASSETS.wineBottleClean,
    imgClass: 'w-full h-full object-contain p-[6px]',
    match: (p) =>
      /red wine|shiraz|cabernet/i.test(
        `${p.name} ${(p.specs?.brandCategories ?? []).join(' ')} ${(p.searchTags ?? []).join(' ')}`
      ),
  },
  {
    id: 'Champagne',
    label: 'Champagne',
    image: '/assets/figma/mp/preorder-champagne-1.png',
    imgClass: 'w-full h-full object-contain p-[6px]',
    match: (p) =>
      /champagne|sparkling|blanc de blancs/i.test(
        `${p.name} ${(p.specs?.brandCategories ?? []).join(' ')} ${(p.searchTags ?? []).join(' ')}`
      ),
  },
  {
    id: 'Whisky',
    label: 'Whisky',
    image: '/assets/figma/mp-v2/prod-aultmore-12yo.png',
    imgClass: 'w-full h-full object-contain p-[6px]',
    match: (p) =>
      /whisky|single malt|islay|speyside/i.test(
        `${p.name} ${(p.specs?.brandCategories ?? []).join(' ')} ${(p.searchTags ?? []).join(' ')}`
      ),
  },
  {
    id: 'Sake',
    label: 'Sake',
    image: '/assets/figma/mp-v2/prod-ryusei-sake.png',
    imgClass: 'w-full h-full object-contain p-[6px]',
    match: (p) =>
      /sake|junmai/i.test(
        `${p.name} ${(p.specs?.brandCategories ?? []).join(' ')} ${(p.searchTags ?? []).join(' ')}`
      ),
  },
  {
    id: 'White wine',
    label: 'White wine',
    image: '/assets/figma/mp/quality-rose.png',
    imgClass: 'w-full h-full object-contain p-[6px]',
    match: (p) =>
      /white wine|rosé|rose|chardonnay/i.test(
        `${p.name} ${(p.specs?.brandCategories ?? []).join(' ')} ${(p.searchTags ?? []).join(' ')}`
      ),
  },
];

const QUICK_FILTERS_NOODLES: QuickFilterItem[] = [
  {
    id: 'Instant Noodles',
    label: 'Instant Noodles',
    image: ASSETS.nissinBowl,
    imgClass: 'w-full h-full object-contain p-[6px]',
    match: (p) =>
      /noodle|nissin/i.test(
        `${p.name} ${(p.specs?.brandCategories ?? []).join(' ')} ${(p.searchTags ?? []).join(' ')}`
      ),
  },
  {
    id: 'Bowl Noodle',
    label: 'Bowl Noodle',
    image: ASSETS.nissinBowl,
    imgClass: 'w-full h-full object-contain p-[6px]',
    match: (p) => /bowl/i.test(p.name),
  },
  {
    id: 'Case Deal',
    label: 'Case Deal',
    image: ASSETS.nissinPack,
    imgClass: 'w-full h-full object-contain p-[6px]',
    match: (p) =>
      /case/i.test(`${p.name} ${(p.specs?.brandCategories ?? []).join(' ')}`),
  },
  {
    id: 'Hong Kong',
    label: 'Hong Kong',
    image: ASSETS.nissinBowl,
    imgClass: 'w-full h-full object-contain p-[6px]',
    match: (p) => p.specs?.origin?.toLowerCase() === 'hong kong',
  },
  {
    id: 'Pantry',
    label: 'Pantry',
    image: '/assets/figma/home-v2/prod-golden-elephant-rice.png',
    imgClass: 'w-full h-full object-contain p-[6px]',
    match: (p) => p.category === 'Noodles & Pantry',
  },
];

const QUICK_FILTERS_GENERAL: QuickFilterItem[] = [
  {
    id: 'Meat & Seafood',
    label: 'Meat & Seafood',
    image: SEARCH_ASSETS.meatRibeye200g,
    imgClass: 'w-full h-full object-contain p-[6px]',
    match: (p) => p.category === 'Meat & Seafood',
  },
  {
    id: 'Fruit & Vegetable',
    label: 'Fruit & Vegetable',
    image: ASSETS.kiwi,
    imgClass: 'w-full h-full object-contain p-[6px]',
    match: (p) => p.category === 'Fruit & Vegetable',
  },
  {
    id: 'Snacks & Dairy',
    label: 'Snacks & Dairy',
    image: SEARCH_ASSETS.milkMeadowsFull,
    imgClass: 'w-full h-full object-contain p-[6px]',
    match: (p) => p.category === 'Snacks & Dairy',
  },
  {
    id: 'Wine & Spirits',
    label: 'Wine & Spirits',
    image: ASSETS.wineBottleClean,
    imgClass: 'w-full h-full object-contain p-[6px]',
    match: (p) => p.category === 'Wine & Spirits',
  },
  {
    id: 'Noodles & Pantry',
    label: 'Noodles & Pantry',
    image: ASSETS.nissinBowl,
    imgClass: 'w-full h-full object-contain p-[6px]',
    match: (p) => p.category === 'Noodles & Pantry',
  },
];

const QUERY_SYNONYMS: Record<string, string[]> = {
  酒: ['wine', 'spirits', 'shiraz', 'cabernet', 'champagne', 'whisky', 'sake', '酒'],
  酒类: ['wine', 'spirits', 'shiraz', 'cabernet', 'champagne', 'whisky', 'sake', '酒'],
  酒類: ['wine', 'spirits', 'shiraz', 'cabernet', 'champagne', 'whisky', 'sake', '酒'],
  红酒: ['wine', 'red wine', 'shiraz', 'cabernet'],
  紅酒: ['wine', 'red wine', 'shiraz', 'cabernet'],
  wine: ['wine', 'spirits', 'shiraz', 'cabernet', 'champagne', 'whisky', 'sake'],
  面条: ['noodle', 'noodles', 'nissin', '麵'],
  麵條: ['noodle', 'noodles', 'nissin', '麵'],
  面: ['noodle', 'noodles', 'nissin', '麵'],
  麵: ['noodle', 'noodles', 'nissin', '麵'],
  粉麵快食: ['noodle', 'noodles', 'nissin', '麵'],
  noodles: ['noodle', 'noodles', 'nissin'],
  noodle: ['noodle', 'noodles', 'nissin'],
  牛奶: ['milk', '鲜奶', '鮮奶', '牛奶', '豆漿', '豆乳'],
  鲜奶: ['milk', 'fresh milk', '鮮奶'],
  鮮奶: ['milk', 'fresh milk', '鮮奶'],
  milk: ['milk', 'dairy', 'soya milk'],
  牛肉: ['beef', 'ribeye', 'wagyu', 'steak'],
  水果: ['fruit', 'apple', 'kiwi', 'cherry', 'grape', 'strawberry', 'blueberry'],
  奇异果: ['kiwi', 'kiwifruit'],
  奇異果: ['kiwi', 'kiwifruit'],
};

const RELATED_SEARCHES_MILK = [
  { term: 'Milk powder', boldPart: 'Milk', rest: ' powder', boldFirst: true },
  { term: 'Chocolate milk', boldPart: 'milk', rest: 'Chocolate ', boldFirst: false },
  { term: 'Oat milk', boldPart: 'milk', rest: 'Oat ', boldFirst: false },
  { term: 'Yogurt', boldPart: '', rest: 'Yogurt', boldFirst: false },
  { term: 'Butter', boldPart: '', rest: 'Butter', boldFirst: false },
  {
    term: 'Nutritious breakfast',
    boldPart: '',
    rest: 'Nutritious breakfast',
    boldFirst: false,
  },
];

const YOU_MAY_LIKE_IDS = [
  'belena-shiraz',
  'bin-180-wine',
  'nissin-bowl',
  'jumbo-blueberry',
  'zespri-kiwi',
  'fuji-apple',
];

function matchProductByQuery(product: Product, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;
  const haystacks = [
    product.name,
    product.nameTc ?? '',
    product.description ?? '',
    product.descriptionTc ?? '',
    product.category,
    product.specs?.origin ?? '',
    ...(product.specs?.brandCategories ?? []),
    ...(product.searchTags ?? []),
    ...(product.promoTags ?? []),
  ]
    .join(' ')
    .toLowerCase();

  if (haystacks.includes(q)) return true;
  const expandedTerms = QUERY_SYNONYMS[q];
  if (expandedTerms && expandedTerms.some((syn) => haystacks.includes(syn))) {
    return true;
  }
  const tokens = q.split(/\s+/).filter((tok) => tok.length >= 3);
  if (tokens.length > 1) {
    return tokens.some((tok) => haystacks.includes(tok));
  }
  return false;
}

export const SearchResultsPage: React.FC = () => {
  const goBack = useAppStore((s) => s.goBack);
  const navigate = useAppStore((s) => s.navigate);
  const searchQuery = useAppStore((s) => s.searchQuery);
  const submitSearch = useAppStore((s) => s.submitSearch);
  const showToast = useAppStore((s) => s.showToast);
  const t = useEffectiveTheme();
  const { isTc } = useI18n();
  const cartCount = useAppStore((s) => getTotalCartCount(s.cartItems));

  const activeColor = 'var(--color-brand-primary)';
  const mpHeadingStyle = t.isMp
    ? { fontFamily: t.headingFont, color: t.headingColor, fontWeight: 700 }
    : undefined;

  const [sortMode, setSortMode] = useState<SortMode>('relevance');
  const [activeQuickFilter, setActiveQuickFilter] = useState<string | null>(null);
  const [selectedFilters, setSelectedFilters] = useState<Record<string, string[]>>({});
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [resultPages, setResultPages] = useState(2);
  const resultsSentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setActiveQuickFilter(null);
    setSelectedFilters({});
    setSortMode('relevance');
    setResultPages(2);
  }, [searchQuery]);

  useEffect(() => {
    setResultPages(2);
  }, [activeQuickFilter, selectedFilters, sortMode]);

  // Sticky note 8506:261761: show bottom divider on Filter bar when scrolled
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const baseMatchedProducts = useMemo(
    () => PRODUCTS.filter((p) => matchProductByQuery(p, searchQuery)),
    [searchQuery]
  );

  const activeFilterEntries = useMemo(() => {
    const entries: { groupId: string; option: string }[] = [];
    for (const [groupId, list] of Object.entries(selectedFilters)) {
      for (const option of list) {
        entries.push({ groupId, option });
      }
    }
    return entries;
  }, [selectedFilters]);

  const activeDrawerFilterCount = activeFilterEntries.length;

  const removeSingleFilter = (groupId: string, option: string) => {
    setSelectedFilters((prev) => {
      const nextGroup = (prev[groupId] ?? []).filter((item) => item !== option);
      return {
        ...prev,
        [groupId]: nextGroup,
      };
    });
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isMilkContext =
    normalizedQuery.includes('milk') || normalizedQuery.includes('奶');
  const isWineContext =
    normalizedQuery.includes('wine') ||
    normalizedQuery.includes('酒') ||
    normalizedQuery.includes('whisky') ||
    normalizedQuery.includes('champagne') ||
    normalizedQuery.includes('sake');
  const isNoodlesContext =
    normalizedQuery.includes('noodle') ||
    normalizedQuery.includes('面') ||
    normalizedQuery.includes('麵');

  const quickFilters = useMemo<QuickFilterItem[]>(() => {
    if (isMilkContext) return QUICK_FILTERS_MILK;
    if (isWineContext) return QUICK_FILTERS_WINE;
    if (isNoodlesContext) return QUICK_FILTERS_NOODLES;

    const matchedCategories = new Set<string>(baseMatchedProducts.map((p) => p.category));
    return [
      ...QUICK_FILTERS_GENERAL.filter((item) => matchedCategories.has(item.id)),
      ...QUICK_FILTERS_GENERAL.filter((item) => !matchedCategories.has(item.id)),
    ];
  }, [isMilkContext, isWineContext, isNoodlesContext, baseMatchedProducts]);

  const filteredAndSortedProducts = useMemo(() => {
    let list = [...baseMatchedProducts];

    if (activeQuickFilter) {
      const qf = quickFilters.find((item) => item.id === activeQuickFilter);
      list = list.filter((p) =>
        qf?.match ? qf.match(p) : productMatchesFilterOption(p, activeQuickFilter)
      );
    }

    // Apply drawer filters (AND across groups, OR within a group)
    for (const options of Object.values(selectedFilters)) {
      if (options.length > 0) {
        list = list.filter((p) =>
          options.some((opt) => productMatchesFilterOption(p, opt))
        );
      }
    }

    if (sortMode === 'sales') {
      list.sort((a, b) => (b.soldCount ?? 1000) - (a.soldCount ?? 1000));
    } else if (sortMode === 'price_asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortMode === 'price_desc') {
      list.sort((a, b) => b.price - a.price);
    }

    return list;
  }, [baseMatchedProducts, activeQuickFilter, quickFilters, selectedFilters, sortMode]);

  const youMayLikeProducts = useMemo(
    () =>
      YOU_MAY_LIKE_IDS.map((id) => PRODUCTS.find((p) => p.id === id)).filter(
        (p): p is Product => Boolean(p)
      ),
    []
  );

  const handlePriceSortClick = () => {
    if (sortMode === 'price_asc') {
      setSortMode('price_desc');
    } else {
      setSortMode('price_asc');
    }
  };

  useEffect(() => {
    const sentinel = resultsSentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setResultPages((prev) => Math.min(prev + 1, 999));
        }
      },
      { rootMargin: '360px 0px' }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [filteredAndSortedProducts.length]);

  const showFilterBar = baseMatchedProducts.length > 0;

  // Split products into left/right waterfall columns matching Figma 5923:73494 (infinite scroll)
  const expandedResults = useMemo(() => {
    if (filteredAndSortedProducts.length === 0) return [];
    return Array.from({ length: resultPages }, (_, pageIdx) =>
      filteredAndSortedProducts.map((product, idx) => ({
        product,
        renderKey: `sr-p${pageIdx}-i${idx}-${product.id}`,
      }))
    ).flat();
  }, [filteredAndSortedProducts, resultPages]);

  const leftCol: { product: Product; renderKey: string }[] = [];
  const rightCol: { product: Product; renderKey: string }[] = [];
  expandedResults.forEach((entry, idx) => {
    if (idx % 2 === 0) leftCol.push(entry);
    else rightCol.push(entry);
  });

  const expandedYouMayLike = useMemo(
    () =>
      Array.from({ length: resultPages }, (_, pageIdx) =>
        youMayLikeProducts.map((product, idx) => ({
          product,
          renderKey: `sr-yml-p${pageIdx}-i${idx}-${product.id}`,
        }))
      ).flat(),
    [youMayLikeProducts, resultPages]
  );

  return (
    <div className="min-h-dvh pb-[36px]" style={{ backgroundColor: t.canvasBg }}>
      {/* Sticky Header: Navigation search bar (SearchBar / State=Filled 257:14790) + Filter bar */}
      <header className="sticky top-0 z-40 bg-white pt-[env(safe-area-inset-top)]">
        {/* Navigation row (h-[48px]) — Filled state: only 16px #858585 search icon + 14px #1A1A1A query text */}
        <div className="h-[48px] px-[12px] flex items-center gap-[8px]">
          <button
            type="button"
            onClick={goBack}
            aria-label={tc('Back', isTc)}
            className="w-[36px] h-[40px] flex items-center justify-center shrink-0"
          >
            <BrandIcon name="chevron-left" size={24} color="#1A1A1A" />
          </button>

          <SearchBar
            state="filled"
            value={searchQuery}
            placeholder="Search products"
            onClick={() => navigate('search')}
            className="flex-1"
          />

          <button
            type="button"
            data-cart-fly-target="true"
            onClick={() => navigate('cart')}
            aria-label={tc('Cart', isTc)}
            className="relative w-[36px] h-[40px] flex items-center justify-center shrink-0"
          >
            <BrandIcon name="tab-cart" size={24} color="#1A1A1A" />
            <CartCountBadge
              count={cartCount}
              className="absolute top-[2px] -right-[2px]"
            />
          </button>
        </div>

        {/* Filter & Sort Bar */}
        {showFilterBar && (
          <div
            className={`h-[40px] bg-white flex items-center transition-colors ${
              scrolled ? 'border-b border-default' : ''
            }`}
          >
            <div className="flex-1 h-full flex items-center px-[8px]">
              <button
                type="button"
                onClick={() => setSortMode('relevance')}
                className={`h-[40px] px-[8px] flex items-center justify-center text-[14px] leading-[20px] whitespace-nowrap ${
                  sortMode === 'relevance'
                    ? 'font-semibold'
                    : 'font-normal text-[#1A1A1A]'
                }`}
                style={sortMode === 'relevance' ? { color: activeColor } : undefined}
              >
                {tc('Relevance', isTc)}
              </button>

              <button
                type="button"
                onClick={() => setSortMode('sales')}
                className={`h-[40px] px-[8px] flex items-center justify-center text-[14px] leading-[20px] whitespace-nowrap ${
                  sortMode === 'sales'
                    ? 'font-semibold'
                    : 'font-normal text-[#1A1A1A]'
                }`}
                style={sortMode === 'sales' ? { color: activeColor } : undefined}
              >
                {tc('Sales', isTc)}
              </button>

              <button
                type="button"
                onClick={handlePriceSortClick}
                className={`h-[40px] px-[8px] flex items-center justify-center gap-[2px] text-[14px] leading-[20px] whitespace-nowrap ${
                  sortMode === 'price_asc' || sortMode === 'price_desc'
                    ? 'font-semibold'
                    : 'font-normal text-[#1A1A1A]'
                }`}
                style={
                  sortMode === 'price_asc' || sortMode === 'price_desc'
                    ? { color: activeColor }
                    : undefined
                }
              >
                <span>{tc('Price', isTc)}</span>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 14 14"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                  className="w-[14px] h-[14px] shrink-0"
                >
                  <path
                    d="M7 1.5L10 5.5H4L7 1.5Z"
                    fill={sortMode === 'price_asc' ? activeColor : '#858585'}
                  />
                  <path
                    d="M7 12.5L4 8.5L10 8.5L7 12.5Z"
                    fill={sortMode === 'price_desc' ? activeColor : '#858585'}
                  />
                </svg>
              </button>
            </div>

            {/* Unified [Icon] [Filter] trigger */}
            <button
              type="button"
              onClick={() => setFilterDrawerOpen(true)}
              className="w-[88px] h-[40px] px-[8px] flex items-center justify-center gap-[4px] shrink-0"
            >
              <BrandIcon
                name="filter"
                size={16}
                color={activeDrawerFilterCount > 0 ? activeColor : '#1A1A1A'}
              />
              <span
                className={`text-[14px] leading-[20px] whitespace-nowrap ${
                  activeDrawerFilterCount > 0
                    ? 'font-semibold'
                    : 'font-normal text-[#1A1A1A]'
                }`}
                style={activeDrawerFilterCount > 0 ? { color: activeColor } : undefined}
              >
                {tc('Filter', isTc)}
              </span>
              {activeDrawerFilterCount > 0 && (
                <span
                  className="min-w-[14px] h-[14px] px-[3px] rounded-full border border-white text-[9px] leading-[12px] font-medium text-[#1A1A1A] flex items-center justify-center shrink-0 tabular-nums"
                  style={{ backgroundColor: 'var(--color-accent-gold)' }}
                >
                  {activeDrawerFilterCount}
                </span>
              )}
            </button>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <div>
        {/* Active Drawer Filter Pills Row */}
        {activeFilterEntries.length > 0 && (
          <div className="px-[12px] pt-[10px] pb-[2px] flex items-center gap-[6px] overflow-x-auto no-scrollbar">
            {activeFilterEntries.map(({ groupId, option }) => (
              <FilterPill
                key={`${groupId}::${option}`}
                label={option}
                selected
                size="sm"
                trailingIcon="close"
                onClick={() => removeSingleFilter(groupId, option)}
              />
            ))}
          </div>
        )}

        {/* Quick Filter Visual Row (Figma 5923:49770) — Always visible whenever results exist (hidden only in no-results state) */}
        {showFilterBar && (
          <div className="flex gap-[8px] overflow-x-auto no-scrollbar pt-[12px] px-[16px] pb-[4px]">
            {quickFilters.map((qf) => {
              const selected = activeQuickFilter === qf.id;
              return (
                <button
                  key={qf.id}
                  type="button"
                  onClick={() => setActiveQuickFilter(selected ? null : qf.id)}
                  className="flex flex-col items-center gap-[2px] shrink-0"
                >
                  <div
                    className={`relative w-[64px] h-[64px] bg-white overflow-hidden border rounded-full transition-colors ${
                      !selected ? 'border-transparent' : ''
                    }`}
                    style={
                      selected
                        ? {
                            borderColor: activeColor,
                            backgroundColor: 'var(--color-brand-50)',
                          }
                        : undefined
                    }
                  >
                    <img
                      src={qf.image}
                      alt={qf.label}
                      className={qf.imgClass}
                    />
                  </div>
                  <span
                    className={`py-[4px] text-[10px] leading-[14px] whitespace-nowrap ${
                      selected ? 'font-semibold' : 'font-medium text-[#1A1A1A]'
                    }`}
                    style={selected ? { color: activeColor } : undefined}
                  >
                    {tc(qf.label, isTc)}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Results Waterfall Grid OR Empty State */}
        {filteredAndSortedProducts.length > 0 ? (
          <>
            <div className="p-[8px] flex gap-[8px] items-start">
              {/* Left Column */}
              <div className="flex-1 min-w-0 flex flex-col gap-[8px]">
                {leftCol.map(({ product, renderKey }) => (
                  <ProductCard
                    key={renderKey}
                    product={product}
                    variant="waterfall"
                  />
                ))}
              </div>

              {/* Right Column (with inline "Do you mean..." card after 2nd card matching Figma 5923:73494) */}
              <div className="flex-1 min-w-0 flex flex-col gap-[8px]">
                {rightCol.slice(0, 2).map(({ product, renderKey }) => (
                  <ProductCard
                    key={renderKey}
                    product={product}
                    variant="waterfall"
                  />
                ))}

                {/* Inline "Do you mean..." Card (Figma 5923:73226) */}
                {isMilkContext && (
                  <div
                    className={`bg-white p-[8px] flex flex-col gap-[8px] shadow-[0_1px_3px_rgba(0,0,0,0.04)] ${
                      t.isMp ? 'rounded-none' : 'rounded-[8px]'
                    }`}
                  >
                    <div className="py-[4px]">
                      <h3
                        className="text-[16px] leading-[24px] font-bold text-[#1A1A1A]"
                        style={mpHeadingStyle}
                      >
                        {tc('Do you mean...', isTc)}
                      </h3>
                    </div>
                    <div className="flex flex-col items-start gap-[8px]">
                      {RELATED_SEARCHES_MILK.map((item) => (
                        <FilterPill
                          key={item.term}
                          onClick={() => submitSearch(item.term)}
                          className="min-w-[64px] font-normal"
                        >
                          {isTc ? (
                            <span>{tc(item.term, true)}</span>
                          ) : item.boldPart ? (
                            item.boldFirst ? (
                              <span>
                                <strong className="font-bold">
                                  {item.boldPart}
                                </strong>
                                {item.rest}
                              </span>
                            ) : (
                              <span>
                                {item.rest}
                                <strong className="font-bold">
                                  {item.boldPart}
                                </strong>
                              </span>
                            )
                          ) : (
                            <span>{item.rest}</span>
                          )}
                        </FilterPill>
                      ))}
                    </div>
                  </div>
                )}

                {rightCol.slice(2).map(({ product, renderKey }) => (
                  <ProductCard
                    key={renderKey}
                    product={product}
                    variant="waterfall"
                  />
                ))}
              </div>
            </div>
            <div
              ref={resultsSentinelRef}
              className="py-4 text-center text-[11px] text-[#858585]"
            >
              {tc('Loading more products…', isTc)}
            </div>
          </>
        ) : (
          /* Empty State + You May Like */
          <div className="flex flex-col items-center">
            <section className="w-full py-[24px] flex items-center justify-center">
              <div className="w-[240px] flex flex-col items-center justify-center gap-[16px] text-center">
                <div className="w-[120px] h-[120px] flex items-center justify-center">
                  <div className="relative w-[119px] h-[103px] overflow-hidden">
                    <img
                      src={SEARCH_ASSETS.emptyBag}
                      alt="No products found"
                      className="absolute h-[207.92%] left-[-31.79%] max-w-none top-[-40.41%] w-[163.57%]"
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-[4px]">
                  <h2
                    className="text-[16px] leading-[24px] font-bold text-[#1A1A1A]"
                    style={mpHeadingStyle}
                  >
                    {tc("Can't find it? Tell us what you need.", isTc)}
                  </h2>
                  <p className="text-[12px] leading-[16px] font-normal text-[#969696]">
                    {tc(
                      "Tell us what you'd like to buy, and we'll see if we can bring it to our store.",
                      isTc
                    )}
                  </p>
                </div>
                <div className="flex flex-col items-center gap-[8px]">
                  <button
                    type="button"
                    onClick={() =>
                      showToast(
                        tc("Thanks! We've logged your product request.", isTc)
                      )
                    }
                    className="h-[32px] px-[12px] bg-brand text-on-brand rounded-sm-token text-[12px] leading-[16px] font-semibold flex items-center justify-center active:opacity-90"
                  >
                    {tc('Contact Us', isTc)}
                  </button>
                  {(activeQuickFilter || activeDrawerFilterCount > 0) && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveQuickFilter(null);
                        setSelectedFilters({});
                      }}
                      className="text-[12px] leading-[16px] font-semibold underline"
                      style={{ color: activeColor }}
                    >
                      {tc('Clear active filters', isTc)}
                    </button>
                  )}
                </div>
              </div>
            </section>

            {/* You May Like 2-Column Adaptive Infinite Waterfall */}
            <section className="w-full px-[8px] flex flex-col gap-[8px]">
              <div className="px-[8px] py-[12px]">
                <h2
                  className="text-[16px] leading-[24px] font-bold text-[#1A1A1A]"
                  style={mpHeadingStyle}
                >
                  {tc('You May Like', isTc)}
                </h2>
              </div>
              <div className="flex gap-[8px] items-start">
                <div className="flex-1 min-w-0 flex flex-col gap-[8px]">
                  {expandedYouMayLike
                    .filter((_, i) => i % 2 === 0)
                    .map(({ product, renderKey }) => (
                      <ProductCard
                        key={renderKey}
                        product={product}
                        variant="waterfall"
                      />
                    ))}
                </div>
                <div className="flex-1 min-w-0 flex flex-col gap-[8px]">
                  {expandedYouMayLike
                    .filter((_, i) => i % 2 === 1)
                    .map(({ product, renderKey }) => (
                      <ProductCard
                        key={renderKey}
                        product={product}
                        variant="waterfall"
                      />
                    ))}
                </div>
              </div>
              <div
                ref={resultsSentinelRef}
                className="py-4 text-center text-[11px] text-[#858585]"
              >
                {tc('Loading more picks…', isTc)}
              </div>
            </section>
          </div>
        )}
      </div>

      {/* Filter Bottom Sheet Drawer (Figma 7569:178191 / 7583:80589) */}
      <FilterDrawer
        open={filterDrawerOpen}
        selectedFilters={selectedFilters}
        baseProducts={baseMatchedProducts}
        onClose={() => setFilterDrawerOpen(false)}
        onApply={(next) => setSelectedFilters(next)}
      />
    </div>
  );
};
