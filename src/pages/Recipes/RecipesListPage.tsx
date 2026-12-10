import React, { useEffect, useMemo, useState } from 'react';
import { RECIPE_CATEGORIES, getRecipesByCategory } from '../../data/recipes';
import { useAppStore } from '../../store/useAppStore';
import { useEffectiveViewport } from '../../components/director/ViewportContext';
import { useEffectiveTheme } from '../../theme/themeConfig';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { FilterPill } from '../../components/shared/FilterPill';
import { SearchPage } from '../Search/SearchPage';
import type { RecipeCategory } from '../../types';

export const RecipesListPage: React.FC = () => {
  const goBack = useAppStore((s) => s.goBack);
  const navigate = useAppStore((s) => s.navigate);
  const openRecipeDetail = useAppStore((s) => s.openRecipeDetail);

  const { brand: effectiveBrand, lang, isSplitViewport } = useEffectiveViewport();
  const t = useEffectiveTheme();
  const isTc = lang === 'tc';

  const [activeCategory, setActiveCategory] = useState<RecipeCategory>('Recommend');

  // Brand isolation guard: WE never has recipes; redirect single-viewport WE to Search
  useEffect(() => {
    if (!isSplitViewport && effectiveBrand === 'we') {
      navigate('search');
    }
  }, [effectiveBrand, isSplitViewport, navigate]);

  const recipes = useMemo(
    () => getRecipesByCategory(activeCategory),
    [activeCategory]
  );

  if (effectiveBrand === 'we') {
    return <SearchPage />;
  }

  return (
    <div className="min-h-dvh pb-[36px] bg-card">
      {/* Sticky White Top Bar + Horizontal FilterPill Category Bar (Figma 11309:220788) */}
      <header className="sticky top-0 z-40 bg-card pt-[env(safe-area-inset-top)]">
        <div className="h-[48px] px-[12px] flex items-center justify-between gap-[8px]">
          <button
            type="button"
            onClick={goBack}
            aria-label={isTc ? '返回' : 'Back'}
            className="w-[36px] h-[36px] flex items-center justify-center shrink-0 active:opacity-70"
          >
            <BrandIcon name="chevron-left" size={24} color="#1A1A1A" />
          </button>

          <h1 className="flex-1 text-center text-[16px] leading-[24px] font-bold font-sans text-[#1A1A1A] truncate">
            {isTc ? '精選食譜' : 'Recipes'}
          </h1>

          <div className="w-[36px] shrink-0" />
        </div>

        {/* Category Filter Pills (Recommend active: #0F3655 bg + #DDB97D gold text via --color-pill-*) */}
        <div className="px-[16px] py-[10px] flex items-center gap-[8px] overflow-x-auto no-scrollbar">
          {RECIPE_CATEGORIES.map((cat) => (
            <FilterPill
              key={cat.id}
              selected={activeCategory === cat.id}
              onClick={() => setActiveCategory(cat.id)}
            >
              {isTc ? cat.labelTc : cat.label}
            </FilterPill>
          ))}
        </div>
      </header>

      {/* Editorial Recipe Blocks Stream (1:1 Figma 11309:220788: pure white canvas, 361x200 0px photo + Lora title + 0px tags) */}
      <div className="px-[16px] pt-[6px] flex flex-col gap-[20px]">
        {recipes.map((recipe) => {
          const displayTitle = isTc ? recipe.titleTc : recipe.title;
          const displayTags =
            (isTc ? recipe.tagsTc : recipe.tags) ?? [
              isTc ? (recipe.prepTimeTc ?? recipe.prepTime) : recipe.prepTime,
              isTc ? (recipe.difficultyTc ?? recipe.difficulty) : recipe.difficulty,
              isTc ? (recipe.servingsTagTc ?? recipe.servingsTag) : recipe.servingsTag,
            ];

          return (
            <button
              key={recipe.id}
              type="button"
              onClick={() => openRecipeDetail(recipe.id)}
              className="w-full bg-card rounded-none text-left flex flex-col cursor-pointer active:opacity-90 transition-opacity"
            >
              <div className="relative w-full h-[200px] bg-[#EAE6DE] rounded-none overflow-hidden shrink-0">
                <img
                  src={recipe.heroImage}
                  alt={displayTitle}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="pt-[10px] flex flex-col gap-[8px] w-full">
                <h3 className="text-[16px] leading-[24px] font-bold font-heading text-[#1A1A1A]">
                  {displayTitle}
                </h3>

                <div className="flex flex-wrap items-center gap-[6px]">
                  {displayTags.map((tag) => (
                    <span
                      key={tag}
                      className="px-[8px] py-[2px] border border-[#E0E0E0] rounded-none text-[11px] leading-[16px] text-[#3D3D3D] bg-white"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
