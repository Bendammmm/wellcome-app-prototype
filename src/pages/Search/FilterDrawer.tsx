import React, { useEffect, useState } from 'react';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { useI18n } from '../../i18n/mpTc';
import type { Product } from '../../types';

export interface FilterGroup {
  id: string;
  label: string;
  options: string[];
}

export const FILTER_GROUPS: FilterGroup[] = [
  {
    id: 'suggested',
    label: 'Suggested',
    options: [
      'High score',
      'Quality Pick',
      'New',
      'Only Here',
      'Limited Edition',
      'Our Own Brand',
      'Try it!',
    ],
  },
  {
    id: 'origin',
    label: 'Origin',
    options: ['Australia', 'Japan', 'New Zealand', 'China', 'Hong Kong', 'USA', 'Italy', 'Peru'],
  },
  {
    id: 'promotions',
    label: 'Promotions',
    options: ['Special price', 'Save $5', '20% Off', '15% off', '10% off', 'Case deal'],
  },
  {
    id: 'flavour',
    label: 'Flavour',
    options: ['Full Cream', 'Low Fat', 'Skimmed', 'Sesame', 'Vanilla'],
  },
  {
    id: 'dietary',
    label: 'Dietary Needs',
    options: ['Organic', 'High Protein', 'Lactose Free', 'Hi-Calcium'],
  },
  {
    id: 'type',
    label: 'Type',
    options: ['Fresh Milk', 'UHT Milk', 'Red Wine', 'Fresh Fruit', 'Hot Pot'],
  },
  {
    id: 'wine_variety',
    label: 'Wine Variety',
    options: ['Shiraz', 'Cabernet Sauvignon'],
  },
  {
    id: 'wine_sweetness',
    label: 'Wine Sweetness',
    options: ['Dry', 'Medium Dry'],
  },
];

export function productMatchesFilterOption(product: Product, option: string): boolean {
  const opt = option.toLowerCase();
  if (product.searchTags?.some((t) => t.toLowerCase() === opt)) return true;
  if (product.badge?.toLowerCase() === opt) return true;
  if (product.promoTags?.some((t) => t.toLowerCase() === opt)) return true;
  if (product.specs?.origin?.toLowerCase() === opt) return true;
  if (product.specs?.brandCategories?.some((b) => b.toLowerCase().includes(opt))) return true;
  if (product.specs?.grape?.toLowerCase().includes(opt)) return true;
  if (product.name.toLowerCase().includes(opt)) return true;
  return false;
}

interface FilterDrawerProps {
  open: boolean;
  selectedFilters: Record<string, string[]>;
  baseProducts: Product[];
  onClose: () => void;
  onApply: (next: Record<string, string[]>) => void;
}

export const FilterDrawer: React.FC<FilterDrawerProps> = ({
  open,
  selectedFilters,
  baseProducts,
  onClose,
  onApply,
}) => {
  const { t } = useI18n();
  const [activeGroupId, setActiveGroupId] = useState<string>(FILTER_GROUPS[0].id);
  const [draft, setDraft] = useState<Record<string, string[]>>(selectedFilters);
  const [mounted, setMounted] = useState(open);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (open) {
      setDraft(selectedFilters);
      setMounted(true);
      setClosing(false);
      return;
    }
    if (!mounted) return;
    setClosing(true);
    const timer = window.setTimeout(() => {
      setMounted(false);
      setClosing(false);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [open, mounted, selectedFilters]);

  useEffect(() => {
    if (!mounted) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mounted]);

  if (!mounted) return null;

  const activeGroup =
    FILTER_GROUPS.find((g) => g.id === activeGroupId) ?? FILTER_GROUPS[0];

  const toggleOption = (groupId: string, option: string) => {
    setDraft((prev) => {
      const current = prev[groupId] ?? [];
      const exists = current.includes(option);
      const nextGroup = exists
        ? current.filter((item) => item !== option)
        : [...current, option];
      return {
        ...prev,
        [groupId]: nextGroup,
      };
    });
  };

  const handleClear = () => setDraft({});

  const handleContinue = () => {
    onApply(draft);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-center items-end">
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-black/40 ${closing ? 'animate-scrim-out' : 'animate-scrim-in'}`}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={t('Filter')}
        className={`relative z-10 w-full max-w-[393px] max-[480px]:max-w-full h-[88dvh] max-h-[793px] bg-canvas rounded-sheet flex flex-col overflow-hidden shadow-2xl ${
          closing ? 'animate-drawer-down' : 'animate-drawer-up'
        }`}
      >
        {/* Top NavigationBar */}
        <div className="bg-card h-[48px] px-[12px] flex items-center gap-[8px] shrink-0 border-b border-subtle">
          <button
            type="button"
            onClick={onClose}
            aria-label={t('Close')}
            className="w-[36px] h-[36px] flex items-center justify-center shrink-0"
          >
            <BrandIcon name="close" size={24} color="var(--color-icon-primary)" />
          </button>

          <h2 className="flex-1 text-center text-[16px] leading-[24px] font-bold text-heading font-heading truncate">
            {t('Filter')}
          </h2>

          <button
            type="button"
            onClick={handleClear}
            className="h-[40px] px-[4px] text-[14px] leading-[20px] font-semibold text-[#666666] active:text-[#1A1A1A] shrink-0"
          >
            {t('Clear')}
          </button>
        </div>

        {/* Two-column Category Content */}
        <div className="flex-1 flex min-h-0 overflow-hidden">
          <nav className="w-[104px] bg-canvas overflow-y-auto no-scrollbar shrink-0">
            {FILTER_GROUPS.map((group) => {
              const isActive = group.id === activeGroup.id;
              const selectedCount = draft[group.id]?.length ?? 0;
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => setActiveGroupId(group.id)}
                  className={`relative w-full text-left p-[8px] min-h-[48px] flex items-center justify-between transition-colors ${
                    isActive
                      ? 'bg-card border-l-4 border-brand text-brand font-semibold'
                      : 'bg-transparent border-l-4 border-transparent text-[#3D3D3D] font-normal'
                  }`}
                >
                  <span className="text-[12px] leading-[16px] pr-[4px] break-words">
                    {t(group.label)}
                  </span>
                  {selectedCount > 0 && (
                    <span
                      className="shrink-0 min-w-[14px] h-[14px] px-[3px] rounded-full border border-white text-[10px] leading-[12px] font-medium text-[#1A1A1A] inline-flex items-center justify-center"
                      style={{ backgroundColor: 'var(--color-accent-gold)' }}
                    >
                      {selectedCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex-1 bg-card overflow-y-auto py-[8px]">
            {activeGroup.options.map((option) => {
              const checked = (draft[activeGroup.id] ?? []).includes(option);
              const matchCount = baseProducts.filter((p) =>
                productMatchesFilterOption(p, option)
              ).length;

              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => toggleOption(activeGroup.id, option)}
                  className="w-full px-[16px] py-[12px] flex items-center gap-[6px] text-left active:bg-[#FAFAFA] transition-colors"
                >
                  <BrandIcon
                    name={checked ? 'checkbox-checked' : 'checkbox-blank'}
                    size={22}
                    color={checked ? 'var(--color-brand-primary)' : '#858585'}
                  />
                  <span className="text-[14px] leading-[20px] font-normal text-[#1A1A1A]">
                    {t(option)}
                    {checked && matchCount > 0 && (
                      <>
                        {' ('}
                        <span className="text-brand">{matchCount}</span>
                        {')'}
                      </>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="bg-card p-[12px] pb-[max(12px,env(safe-area-inset-bottom))] shrink-0 border-t border-subtle">
          <button
            type="button"
            onClick={handleContinue}
            className="w-full h-[48px] rounded-btn bg-brand text-on-brand text-[16px] leading-[24px] font-bold flex items-center justify-center active:opacity-90 transition-opacity"
          >
            {t('Continue')}
          </button>
        </div>
      </div>
    </div>
  );
};
