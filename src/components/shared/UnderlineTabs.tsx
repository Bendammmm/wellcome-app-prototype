import React from 'react';
import { useEffectiveViewport } from '../director/ViewportContext';
import { tc } from '../../i18n/mpTc';

export interface UnderlineTabItem {
  id: string;
  label: string;
  badge?: number | string;
}

export interface UnderlineTabsProps {
  tabs: readonly UnderlineTabItem[];
  activeId: string;
  onChange: (id: string) => void;
  layout?: 'scrollable' | 'equal';
  showBottomBorder?: boolean;
  className?: string;
}

/**
 * 1:1 Figma `▸ Tabs` (`_Tabs states` `1532:11896`):
 * - Fixed `48px` height container supporting `scrollable` (`px-[12px] gap-[8px]`) and `equal` layouts.
 * - Every tab enforces `min-w-[52px] h-[48px] px-[10px]` with centered text (prevents short words like `"All"` from becoming too narrow).
 * - Active tab: `14px font-bold` brand primary + centered `2px` high brand underline (`min-w-[24px] w-[60%] rounded-full`).
 * - Inactive tab: `14px font-normal text-[#3D3D3D]`.
 */
export const UnderlineTabs: React.FC<UnderlineTabsProps> = ({
  tabs,
  activeId,
  onChange,
  layout = 'scrollable',
  showBottomBorder = true,
  className = '',
}) => {
  const { lang } = useEffectiveViewport();
  const isTc = lang === 'tc';

  const containerLayoutCls =
    layout === 'equal'
      ? 'flex items-stretch overflow-x-auto no-scrollbar'
      : 'flex items-center overflow-x-auto no-scrollbar px-[12px] gap-[8px]';

  return (
    <div
      role="tablist"
      className={`h-[48px] w-full bg-card ${
        showBottomBorder ? 'border-b border-[var(--color-border-subtle)]' : ''
      } ${containerLayoutCls} ${className}`}
    >
      {tabs.map((tab) => {
        const active = tab.id === activeId;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={`relative h-[48px] min-w-[52px] px-[10px] inline-flex items-center justify-center gap-[4px] text-center whitespace-nowrap shrink-0 transition-colors cursor-pointer select-none ${
              layout === 'equal' ? 'flex-1' : ''
            }`}
          >
            <span
              className={`text-[14px] leading-[20px] ${
                active
                  ? 'font-bold text-brand'
                  : 'font-normal text-[#3D3D3D]'
              }`}
            >
              {tc(tab.label, isTc)}
            </span>

            {tab.badge !== undefined && tab.badge !== '' && (
              <span
                className={`text-[11px] leading-[14px] tabular-nums ${
                  active ? 'font-bold text-brand' : 'font-normal text-[#858585]'
                }`}
              >
                {tab.badge}
              </span>
            )}

            {active && (
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-1/2 -translate-x-1/2 h-[2px] min-w-[24px] w-[60%] rounded-full bg-brand"
              />
            )}
          </button>
        );
      })}
    </div>
  );
};
