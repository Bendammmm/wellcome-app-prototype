import React, { useMemo, useState } from 'react';
import {
  ASSETS,
  PRODUCTS,
  SEARCH_ASSETS,
  getRealisticSoldText,
} from '../../data/catalog';
import { useAppStore } from '../../store/useAppStore';
import { useEffectiveTheme } from '../../theme/themeConfig';
import { tc, useI18n } from '../../i18n/mpTc';
import type { Product } from '../../types';
import { AppTabBar } from '../../components/shared/AppTabBar';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { FilterPill } from '../../components/shared/FilterPill';
import { PriceBlock } from '../../components/shared/PriceBlock';
import { ProductAddControl } from '../../components/shared/ProductAddControl';
import {
  ProductBadge,
  type ProductBadgeType,
  resolveProductBadgeSpec,
} from '../../components/shared/ProductBadge';
import { PromoTag } from '../../components/shared/PromoTag';
import { ThresholdProgressBar } from '../../components/shared/ThresholdProgressBar';
import { FilterDrawer, productMatchesFilterOption } from '../Search/FilterDrawer';

const CAT_ASSETS = {
  fresh: '/assets/figma/categories/cat-fresh.png',
  wine: '/assets/figma/categories/cat-wine.png',
  beverages: '/assets/figma/categories/cat-beverages.png',
  home: '/assets/figma/categories/cat-home.png',
  frozen: '/assets/figma/categories/cat-frozen.png',
  vegetable: '/assets/figma/categories/cat-fresh.png',
  banner: '/assets/figma/categories/cat-banner.png',
  ribeye200: '/assets/figma/categories/prod-ribeye-200g.png',
  burgers: '/assets/figma/categories/prod-burgers.png',
  ribeye800: '/assets/figma/categories/prod-ribeye-800g.png',
};

interface TopCategory {
  id: string;
  label: string;
  image: string;
  bg: string;
  subCategories: string[];
}

// 6 unified L1 pastel circular illustration categories across WE (5904:439756) & MP (11216:412299)
const TOP_CATEGORIES: TopCategory[] = [
  {
    id: 'fresh',
    label: 'Fresh',
    image: CAT_ASSETS.fresh,
    bg: '#DDF6DF',
    subCategories: [
      'Beef',
      'Fruit',
      'Veg & Salads',
      'Mushrooms',
      'Rice',
      'Canned & Dried',
      'Frozen',
      'Wine Offers',
    ],
  },
  {
    id: 'wine',
    label: 'Beer, Wine, Spirits',
    image: CAT_ASSETS.wine,
    bg: '#FFF2CC',
    subCategories: ['Red Wine', 'Case Deals', 'White Wine', 'Sparkling', 'Beer & Cider', 'Spirits'],
  },
  {
    id: 'beverages',
    label: 'Beverages',
    image: CAT_ASSETS.beverages,
    bg: '#DCF6EE',
    subCategories: ['Soft Drinks', 'Tea & Coffee', 'Juice', 'Water', 'Energy Drinks'],
  },
  {
    id: 'home',
    label: 'Home Essentials',
    image: CAT_ASSETS.home,
    bg: '#E8E4FA',
    subCategories: ['Cleaning', 'Paper Goods', 'Laundry', 'Kitchen', 'Bath'],
  },
  {
    id: 'frozen',
    label: 'Frozen Food',
    image: CAT_ASSETS.frozen,
    bg: '#FFF1DE',
    subCategories: ['Beef & Meat', 'Seafood', 'Dim Sum', 'Ice Cream', 'Ready Meals'],
  },
  {
    id: 'vegetable',
    label: 'Vegetable',
    image: CAT_ASSETS.vegetable,
    bg: '#E6F7E2',
    subCategories: ['Veg & Salads', 'Organic', 'Mushrooms', 'Fruit'],
  },
];

// 18 distinct cutout product icons for Categories - Expand (rendered borderless on bg-canvas with mix-blend-multiply)
const EXPANDED_GRID_CATEGORIES: { id: string; label: string; image: string }[] = [
  { id: 'fresh', label: 'Rice, Oil & Noodles', image: ASSETS.yellowOil },
  { id: 'home', label: 'Canned, Preserved, Dry Food', image: ASSETS.buyAgain3 },
  { id: 'beverages', label: 'Condiment, Sauce & Soup', image: ASSETS.buyAgain2 },
  { id: 'home', label: 'Outdoor Travel & Sundries', image: SEARCH_ASSETS.milkHokkaido },
  { id: 'frozen', label: 'Meat & Seafood', image: CAT_ASSETS.ribeye200 },
  { id: 'vegetable', label: 'Fruits & Vegetables', image: CAT_ASSETS.fresh },
  { id: 'fresh', label: 'Seasonal Items', image: ASSETS.orange },
  { id: 'home', label: 'Kitchen & Dining', image: ASSETS.nissinBowl },
  { id: 'home', label: 'Beauty & Personal Care', image: SEARCH_ASSETS.qfFresh },
  { id: 'home', label: 'Household Supplies', image: CAT_ASSETS.home },
  { id: 'fresh', label: 'Dairy, Chilled & Eggs', image: ASSETS.eminaCheese },
  { id: 'beverages', label: 'Choco, Chips, Snacks', image: ASSETS.greenPouch },
  { id: 'beverages', label: 'Beverages', image: CAT_ASSETS.beverages },
  { id: 'wine', label: 'Wines, Beers & Spirits', image: ASSETS.wineBottleClean },
  { id: 'fresh', label: 'Health', image: ASSETS.blueberry },
  { id: 'fresh', label: 'Bakery & Breakfast', image: SEARCH_ASSETS.milkMeadowsFull },
  { id: 'frozen', label: 'Frozen Food', image: CAT_ASSETS.frozen },
  { id: 'home', label: 'Mother & Baby', image: SEARCH_ASSETS.qfPowder },
];

const QUICK_CHIPS = [
  { id: 'Bestsellers', en: 'Bestsellers', tc: '熱賣榜' },
  { id: 'Offers', en: 'Offers', tc: '優惠' },
  { id: 'SeasonalPicks', en: 'Seasonal Picks', tc: '時令精選' },
  { id: 'Champagne', en: 'Champagne', tc: '香檳' },
] as const;

type QuickChipId = (typeof QUICK_CHIPS)[number]['id'];

interface CategoryRowItem {
  id: string;
  catalogProductId: string;
  name: string;
  image: string;
  price: number;
  originalPrice?: number;
  soldText: string;
  badge?: ProductBadgeType | string;
  inheritCatalogBadge?: boolean;
  promoTag?: string;
  topCat: string;
  subHint?: string[];
  filterTags: QuickChipId[];
}

// Supplemental category-specific rows matching Figma 5904:439756 & 11216:412299
const CATEGORY_FEATURED_ROWS: CategoryRowItem[] = [
  {
    id: 'cat-ribeye-200',
    catalogProductId: 'aus-ribeye-200g',
    name: 'Australian original-cut ribeye steak 200g (Chilled)',
    image: CAT_ASSETS.ribeye200,
    price: 35,
    originalPrice: 45,
    soldText: '2k sold',
    badge: 'New',
    inheritCatalogBadge: false,
    promoTag: '20% Off',
    topCat: 'fresh',
    subHint: ['Beef', 'Beef & Meat'],
    filterTags: ['Bestsellers', 'Offers', 'SeasonalPicks'],
  },
  {
    id: 'cat-burgers',
    catalogProductId: 'beef-burgers',
    name: 'Peppercorn 6 Pack Extra Lean Beef Burgers 500g Pack',
    image: CAT_ASSETS.burgers,
    price: 35,
    originalPrice: 45,
    soldText: '2k sold',
    inheritCatalogBadge: false,
    topCat: 'fresh',
    subHint: ['Beef', 'Beef & Meat'],
    filterTags: ['Bestsellers', 'SeasonalPicks'],
  },
  {
    id: 'cat-ribeye-800',
    catalogProductId: 'imported-ribeye-800g',
    name: 'Imported original-cut ribeye steak 800g (4-5 slices)',
    image: CAT_ASSETS.ribeye800,
    price: 35,
    originalPrice: 45,
    soldText: '2k sold',
    inheritCatalogBadge: false,
    topCat: 'fresh',
    subHint: ['Beef', 'Beef & Meat', 'Frozen'],
    filterTags: ['Bestsellers', 'Offers'],
  },
];

const FEATURED_CATALOG_IDS = new Set(
  CATEGORY_FEATURED_ROWS.map((row) => row.catalogProductId)
);

function catalogToRow(p: Product, topCat: string): CategoryRowItem {
  const tags: QuickChipId[] = ['Bestsellers'];
  if ((p.promoTags && p.promoTags.length > 0) || p.originalPrice) {
    tags.push('Offers');
  }
  if (
    p.badge === 'New' ||
    p.badge === 'Quality Pick' ||
    p.badge === 'Limited Edition' ||
    p.isFlashDeal
  ) {
    tags.push('SeasonalPicks');
  }
  const haystack = `${p.id} ${p.name} ${p.category} ${(p.searchTags ?? []).join(' ')}`.toLowerCase();
  if (
    haystack.includes('champagne') ||
    haystack.includes('sparkling') ||
    haystack.includes('ruinart') ||
    haystack.includes('rose') ||
    p.category === 'Wine & Spirits'
  ) {
    tags.push('Champagne');
  }

  return {
    id: `cat-${p.id}`,
    catalogProductId: p.id,
    name: p.name,
    image: p.image,
    price: p.price,
    originalPrice: p.originalPrice,
    soldText: p.soldText ?? '2k sold',
    badge: p.badge,
    inheritCatalogBadge: true,
    promoTag: p.promoTags?.[0],
    topCat,
    filterTags: tags,
  };
}

function rowMatchesSubCat(item: CategoryRowItem, subCat: string, product?: Product): boolean {
  if (item.subHint?.includes(subCat)) return true;
  if (!product) return false;
  const hay = `${product.name} ${product.category} ${(product.searchTags ?? []).join(' ')} ${(
    product.specs?.brandCategories ?? []
  ).join(' ')}`.toLowerCase();
  const s = subCat.toLowerCase();
  if (s === 'beef' || s === 'beef & meat') {
    return hay.includes('beef') || hay.includes('wagyu') || hay.includes('steak') || hay.includes('meat');
  }
  if (s === 'fruit') return hay.includes('fruit') || hay.includes('apple') || hay.includes('kiwi') || hay.includes('blueberry') || hay.includes('grape') || hay.includes('orange');
  if (s === 'veg & salads' || s === 'organic') return hay.includes('vegetable') || hay.includes('salad') || hay.includes('tomato') || hay.includes('avocado') || hay.includes('organic');
  if (s === 'seafood') return hay.includes('seafood') || hay.includes('salmon') || hay.includes('prawn') || hay.includes('shrimp');
  if (s === 'wine offers' || s === 'red wine') return hay.includes('wine') || hay.includes('shiraz');
  if (s === 'white wine') return hay.includes('white wine') || hay.includes('meursault');
  if (s === 'sparkling') return hay.includes('champagne') || hay.includes('sparkling') || hay.includes('rose');
  if (s === 'case deals') return Boolean(product.isExtraLeadTime || hay.includes('case'));
  if (s === 'rice') return hay.includes('oil') || hay.includes('noodle');
  return hay.includes(s);
}

export const CategoriesPage: React.FC = () => {
  const navigate = useAppStore((s) => s.navigate);
  const t = useEffectiveTheme();
  const { isTc } = useI18n();

  const [activeTopCatId, setActiveTopCatId] = useState<string>('fresh');
  const [activeSubCat, setActiveSubCat] = useState<string>('Beef');
  const [activeChip, setActiveChip] = useState<QuickChipId>('Bestsellers');
  const [expandOpen, setExpandOpen] = useState(false);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState<Record<string, string[]>>({});

  const activeDrawerFilterCount = useMemo(
    () => Object.values(selectedFilters).reduce((sum, list) => sum + list.length, 0),
    [selectedFilters]
  );

  const activeTopCat =
    TOP_CATEGORIES.find((c) => c.id === activeTopCatId) ?? TOP_CATEGORIES[0];

  const handleSelectTopCat = (catId: string) => {
    const found = TOP_CATEGORIES.find((c) => c.id === catId) ?? TOP_CATEGORIES[0];
    setActiveTopCatId(found.id);
    setActiveSubCat(found.subCategories[0]);
    setExpandOpen(false);
  };

  const productLookup = useMemo(() => {
    const map = new Map<string, Product>();
    for (const p of PRODUCTS) {
      map.set(p.id, p);
    }
    return map;
  }, []);

  const rows = useMemo(() => {
    const mappedCatalog: CategoryRowItem[] = PRODUCTS.map((p) => {
      if (p.category === 'Wine & Spirits') return catalogToRow(p, 'wine');
      if (
        p.id === 'organic-vine-tomatoes' ||
        p.id === 'aus-hass-avocado'
      ) {
        return catalogToRow(p, 'vegetable');
      }
      if (p.category === 'Noodles & Pantry') return catalogToRow(p, 'beverages');
      if (p.category === 'Snacks & Dairy') return catalogToRow(p, 'home');
      if (p.category === 'Meat & Seafood') return catalogToRow(p, 'frozen');
      return catalogToRow(p, 'fresh');
    });

    const base =
      activeTopCatId === 'fresh'
        ? [
            ...CATEGORY_FEATURED_ROWS,
            ...mappedCatalog.filter((r) => !FEATURED_CATALOG_IDS.has(r.catalogProductId)),
          ]
        : [
            ...mappedCatalog.filter((r) => r.topCat === activeTopCatId),
            ...mappedCatalog.filter((r) => r.topCat !== activeTopCatId),
          ];

    // Sort active L2 subcategory matches to the top while preserving full browse continuity
    const subMatched: CategoryRowItem[] = [];
    const subRest: CategoryRowItem[] = [];
    for (const item of base) {
      if (rowMatchesSubCat(item, activeSubCat, productLookup.get(item.catalogProductId))) {
        subMatched.push(item);
      } else {
        subRest.push(item);
      }
    }
    const ordered = subMatched.length > 0 ? [...subMatched, ...subRest] : base;

    return ordered.filter((item) => {
      if (activeChip === 'Offers' && !item.promoTag && !item.originalPrice) return false;
      if (activeChip === 'SeasonalPicks' && !item.filterTags.includes('SeasonalPicks')) {
        return false;
      }
      if (activeChip === 'Champagne' && !item.filterTags.includes('Champagne')) {
        return false;
      }
      const catalogProduct = productLookup.get(item.catalogProductId);
      if (catalogProduct) {
        for (const options of Object.values(selectedFilters)) {
          if (
            options.length > 0 &&
            !options.some((opt) => productMatchesFilterOption(catalogProduct, opt))
          ) {
            return false;
          }
        }
      }
      return true;
    });
  }, [activeTopCatId, activeSubCat, activeChip, selectedFilters, productLookup]);

  const firstExpandedActiveIdx = useMemo(
    () => EXPANDED_GRID_CATEGORIES.findIndex((c) => c.id === activeTopCatId),
    [activeTopCatId]
  );

  return (
    <div className="min-h-dvh pb-[118px] relative bg-canvas">
      {/* 1. Sticky Top Search Bar — MP: #28443C (matches TabBar), WE: #FFFFFF */}
      <header
        className={`sticky top-0 z-30 pt-[env(safe-area-inset-top)] ${
          t.isMp ? '' : 'bg-white'
        }`}
        style={t.isMp ? { backgroundColor: 'var(--color-tabbar-bg)' } : undefined}
      >
        <div className="h-[48px] px-[12px] flex items-center">
          <button
            type="button"
            onClick={() => navigate('search')}
            className="h-[36px] w-full bg-white border border-default flex items-center pl-[12px] pr-[4px] gap-[8px] text-left rounded-input"
          >
            <BrandIcon name="search" size={16} color="#858585" />
            <span className="flex-1 min-w-0 text-[14px] leading-[20px] text-[#858585] truncate">
              {tc('Search products', isTc)}
            </span>
            <span className="h-[28px] px-[12px] text-[12px] leading-[16px] font-semibold shrink-0 inline-flex items-center justify-center rounded-sm-token bg-brand-50 text-brand">
              {tc('Search', isTc)}
            </span>
          </button>
        </div>
      </header>

      {/* 2. Top L1 Circular Category Bar (MP: #F7F5F0 warm canvas + #EAE6DD divider; WE: #FFFFFF + #E0E0E0 divider) */}
      <section
        className={`relative border-b ${
          t.isMp ? 'border-[#EAE6DD]' : 'bg-white border-[#E0E0E0]'
        }`}
        style={t.isMp ? { backgroundColor: 'var(--color-surface-canvas)' } : undefined}
      >
        <div className="px-[8px] py-[8px] pr-[64px] flex items-start gap-[4px] overflow-x-auto no-scrollbar">
          {TOP_CATEGORIES.map((cat) => {
            const active = cat.id === activeTopCatId;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectTopCat(cat.id)}
                className="w-[78px] shrink-0 flex flex-col items-center gap-[4px]"
              >
                <div
                  className="w-[54px] h-[54px] rounded-full flex items-center justify-center overflow-hidden"
                  style={{ backgroundColor: cat.bg }}
                >
                  <img
                    src={cat.image}
                    alt={cat.label}
                    className="w-[46px] h-[46px] object-contain"
                  />
                </div>
                <div className="min-h-[32px] flex items-start justify-center">
                  <span
                    className={`text-[12px] leading-[16px] text-center line-clamp-2 transition-colors ${
                      active
                        ? 'text-[#1A1A1A] font-bold'
                        : 'font-normal text-[#3D3D3D]'
                    }`}
                  >
                    {tc(cat.label, isTc)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Pinned View all button — MP: #F7F5F0 with warm fade mask; WE: #FFFFFF */}
        <button
          type="button"
          onClick={() => setExpandOpen((o) => !o)}
          className={`absolute right-0 inset-y-0 w-[62px] flex flex-col items-center justify-center gap-[2px] px-[6px] ${
            t.isMp
              ? ''
              : 'bg-white shadow-[-6px_0_10px_-2px_rgba(0,0,0,0.08)]'
          }`}
          style={t.isMp ? { backgroundColor: 'var(--color-surface-canvas)' } : undefined}
        >
          {t.isMp && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -left-[16px] inset-y-0 w-[16px]"
              style={{
                background:
                  'linear-gradient(90deg, rgba(247,245,240,0) 0%, #F7F5F0 100%)',
              }}
            />
          )}
          <span className="text-[12px] leading-[16px] font-semibold text-[#666666] whitespace-nowrap">
            {tc('View all', isTc)}
          </span>
          <BrandIcon
            name="chevron-down"
            size={16}
            color="#666666"
            className={`transition-transform ${expandOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {/* Categories - Expand Full-Categories Overlay (bg-canvas, borderless cutouts, 40px blended collapse bar) */}
        {expandOpen && (
          <>
            <div
              onClick={() => setExpandOpen(false)}
              className="fixed inset-0 top-[48px] bg-black/40 z-30"
            />
            <div
              className={`absolute left-0 right-0 top-0 bg-canvas z-40 shadow-lg overflow-hidden ${
                t.isMp ? 'rounded-none' : 'rounded-b-[16px]'
              }`}
              style={{ backgroundColor: 'var(--color-surface-canvas)' }}
            >
              <div className="grid grid-cols-5 gap-y-[14px] gap-x-[4px] px-[8px] pt-[12px] pb-[8px]">
                {EXPANDED_GRID_CATEGORIES.map((item, idx) => {
                  const isHighlighted =
                    idx === (firstExpandedActiveIdx >= 0 ? firstExpandedActiveIdx : 0);
                  return (
                    <button
                      key={`${item.label}-${idx}`}
                      type="button"
                      onClick={() => handleSelectTopCat(item.id)}
                      className="flex flex-col items-center gap-[4px]"
                    >
                      <div className="w-[52px] h-[52px] flex items-center justify-center overflow-hidden">
                        <img
                          src={item.image}
                          alt={item.label}
                          className="w-[46px] h-[46px] object-contain mix-blend-multiply"
                        />
                      </div>
                      <span
                        className={`text-[11px] leading-[14px] text-center line-clamp-2 ${
                          isHighlighted
                            ? 'font-bold text-brand'
                            : 'font-normal text-[#3D3D3D]'
                        }`}
                      >
                        {tc(item.label, isTc)}
                      </span>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => setExpandOpen(false)}
                aria-label="Collapse categories"
                className="w-full h-[40px] bg-canvas flex items-center justify-center active:opacity-75"
                style={{ backgroundColor: 'var(--color-surface-canvas)' }}
              >
                <BrandIcon name="chevron-up" size={18} color="#666666" />
              </button>
            </div>
          </>
        )}
      </section>

      {/* 3. Split Left L2 Side Navigation + Right Product Feed */}
      <div className="flex items-stretch bg-white min-h-[calc(100dvh-220px)]">
        {/* Sticky Left Sidebar (88px) — warm #F7F5F0 rail on MP, #F7F7F7 on WE */}
        <div className="w-[88px] shrink-0 bg-canvas">
          <aside className="sticky top-[48px] max-h-[calc(100dvh-160px)] overflow-y-auto no-scrollbar">
            {activeTopCat.subCategories.map((sub) => {
              const active = sub === activeSubCat;
              return (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setActiveSubCat(sub)}
                  className={`w-full text-left px-[8px] py-[12px] text-[12px] leading-[16px] transition-colors border-l-4 ${
                    active
                      ? 'bg-white border-brand text-brand font-bold'
                      : 'border-transparent text-[#3D3D3D] font-normal'
                  }`}
                >
                  <span className="line-clamp-2">{tc(sub, isTc)}</span>
                </button>
              );
            })}
          </aside>
        </div>

        {/* Right Product List */}
        <div className="flex-1 min-w-0 bg-white">
          {/* Top 60px Dark Promo Banner (#DDB97D gold eyebrow + 12px white divider + Lora subtitle) */}
          <div className="px-[10px] pt-[10px]">
            <div className="relative h-[60px] overflow-hidden bg-[#1A1A1A] rounded-card">
              <img
                src={CAT_ASSETS.banner}
                alt="Premium Selection"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-transparent px-[12px] py-[7px] flex flex-col justify-center gap-[3px]">
                <span className="text-[9px] leading-[12px] tracking-[0.08em] uppercase font-semibold text-[#DDB97D]">
                  PREMIUM SELECTION
                </span>
                <span
                  aria-hidden="true"
                  className="block w-[12px] h-[1px] bg-white/85 shrink-0"
                />
                <p
                  className="text-[11px] leading-[14px] text-white/95 font-normal font-heading truncate"
                  style={{ fontFamily: "'Lora', var(--font-heading)" }}
                >
                  A great evening, beautifully simple.
                </p>
              </div>
            </div>
          </div>

          {/* Sticky Quick Filter Row (<FilterPill /> 4 items + [funnel icon] [Filter] [count]) */}
          <div className="sticky top-[48px] z-20 bg-white px-[10px] py-[10px] flex items-center justify-between gap-[6px]">
            <div className="flex items-center gap-[6px] overflow-x-auto no-scrollbar flex-1 min-w-0 pr-[8px]">
              {QUICK_CHIPS.map((chip) => (
                <FilterPill
                  key={chip.id}
                  size="sm"
                  selected={activeChip === chip.id}
                  onClick={() => setActiveChip(chip.id)}
                >
                  {isTc ? chip.tc : chip.en}
                </FilterPill>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setFilterDrawerOpen(true)}
              className={`relative z-10 inline-flex items-center gap-[4px] pl-[10px] py-[4px] shadow-[-8px_0_12px_-6px_rgba(0,0,0,0.12)] bg-white text-[12px] leading-[16px] font-medium shrink-0 ${
                activeDrawerFilterCount > 0 ? 'text-brand' : 'text-[#1A1A1A]'
              }`}
            >
              <BrandIcon
                name="filter"
                size={16}
                color={
                  activeDrawerFilterCount > 0 ? 'var(--color-brand-primary)' : '#1A1A1A'
                }
              />
              <span>{tc('Filter', isTc)}</span>
              {activeDrawerFilterCount > 0 && (
                <span
                  className="min-w-[14px] h-[14px] px-[2px] rounded-full text-[8px] leading-[12px] font-semibold text-[#1A1A1A] inline-flex items-center justify-center"
                  style={{ backgroundColor: 'var(--color-accent-gold)' }}
                >
                  {activeDrawerFilterCount}
                </span>
              )}
            </button>
          </div>

          {/* Product Rows */}
          <div className="px-[10px] divide-y divide-[#EFEFEF]">
            {rows.map((item) => {
              const catalogProduct = productLookup.get(item.catalogProductId);
              const rawBadge =
                item.badge ??
                (item.inheritCatalogBadge !== false ? catalogProduct?.badge : undefined);
              const badgeSpec = resolveProductBadgeSpec(rawBadge);
              const displayTitle =
                isTc && catalogProduct?.nameTc && item.name === catalogProduct.name
                  ? catalogProduct.nameTc
                  : tc(item.name, isTc);

              return (
                <div
                  key={item.id}
                  className="pt-[8px] pb-[6px] flex items-start gap-[8px]"
                >
                  <button
                    type="button"
                    onClick={() => navigate('pdp', item.catalogProductId)}
                    className="relative w-[80px] h-[80px] rounded-sm-token bg-white flex items-center justify-center shrink-0 overflow-hidden"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-contain"
                    />
                    {badgeSpec && rawBadge && (
                      <div
                        className={`absolute z-10 pointer-events-none ${
                          t.isMp ? 'top-0 right-0' : 'top-[2px] right-[2px]'
                        }`}
                      >
                        <ProductBadge type={rawBadge} />
                      </div>
                    )}
                  </button>

                  <div className="flex-1 min-w-0 min-h-[84px] flex flex-col justify-between gap-[4px]">
                    <div className="flex flex-col pr-[4px]">
                      <button
                        type="button"
                        onClick={() => navigate('pdp', item.catalogProductId)}
                        className="text-left block w-full"
                      >
                        <p className="text-[13px] leading-[18px] font-product-name text-[#1A1A1A] line-clamp-2">
                          {displayTitle}
                        </p>
                      </button>
                      <p className="mt-[2px] text-[11px] leading-[16px] text-[#666666]">
                        {tc(getRealisticSoldText(item.id), isTc)}
                      </p>
                      {item.promoTag && (
                        <div className="mt-[4px] flex items-center">
                          <PromoTag label={item.promoTag} />
                        </div>
                      )}
                    </div>

                    <div className="min-h-[32px] flex items-center justify-between gap-[8px]">
                      <div className="py-[4px] min-w-0">
                        <PriceBlock
                          price={item.price}
                          originalPrice={item.originalPrice}
                          size="sm"
                        />
                      </div>
                      <ProductAddControl productId={item.catalogProductId} size="sm" />
                    </div>
                  </div>
                </div>
              );
            })}

            {rows.length === 0 && (
              <div className="py-12 text-center text-[13px] text-[#858585]">
                {tc('No matching products.', isTc)}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Shared Filter Bottom Sheet Drawer */}
      <FilterDrawer
        open={filterDrawerOpen}
        selectedFilters={selectedFilters}
        baseProducts={PRODUCTS}
        onClose={() => setFilterDrawerOpen(false)}
        onApply={(next) => setSelectedFilters(next)}
      />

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
