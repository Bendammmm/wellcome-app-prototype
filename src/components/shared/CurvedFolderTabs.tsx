import React from 'react';
import { useEffectiveViewport } from '../director/ViewportContext';
import { BrandIcon, type BrandIconName } from './BrandIcon';

export interface CurvedFolderTabOption {
  id: string;
  label: string;
  iconName?: BrandIconName;
  iconSrc?: string;
}

interface CurvedFolderTabsProps {
  tabs: [CurvedFolderTabOption, CurvedFolderTabOption];
  activeId: string;
  onChange: (id: string) => void;
  className?: string;
}

/**
 * Dual-brand Fulfillment / Channel Tab Switcher:
 * - WE: 1:1 Figma `Fulfillment tab` (424:17266) curved slanted folder geometry with warm pink gradient.
 * - MP: Architectural R0 straight-edged heritage tabs with active bottom indicator & brand-50 tint.
 */
export const CurvedFolderTabs: React.FC<CurvedFolderTabsProps> = ({
  tabs,
  activeId,
  onChange,
  className = '',
}) => {
  const { brand } = useEffectiveViewport();
  const isMp = brand === 'mp';
  const isLeftActive = activeId === tabs[0].id;
  const gradId = React.useId().replace(/:/g, '');

  const renderIcon = (tab: CurvedFolderTabOption, active: boolean) => {
    const color = active ? 'var(--color-brand-primary)' : 'var(--color-text-secondary)';
    if (tab.iconName) {
      return <BrandIcon name={tab.iconName} size={20} color={color} />;
    }
    if (tab.iconSrc) {
      return (
        <span
          aria-hidden="true"
          className="block w-[20px] h-[20px] shrink-0"
          style={{
            backgroundColor: color,
            WebkitMaskImage: `url(${tab.iconSrc})`,
            maskImage: `url(${tab.iconSrc})`,
            WebkitMaskRepeat: 'no-repeat',
            maskRepeat: 'no-repeat',
            WebkitMaskPosition: 'center',
            maskPosition: 'center',
            WebkitMaskSize: 'contain',
            maskSize: 'contain',
          }}
        />
      );
    }
    return null;
  };

  if (isMp) {
    return (
      <div
        className={`relative h-[46px] w-full bg-card border-y border-[var(--color-border-subtle)] select-none grid grid-cols-2 ${className}`}
      >
        {tabs.map((tab) => {
          const active = tab.id === activeId;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              className="relative h-full flex items-center justify-center gap-[6px] text-[14px] leading-[20px] transition-colors"
              style={{
                backgroundColor: active
                  ? 'var(--color-brand-50)'
                  : 'var(--color-surface-canvas)',
                color: active
                  ? 'var(--color-brand-primary)'
                  : 'var(--color-text-secondary)',
                fontWeight: active ? 600 : 400,
              }}
            >
              {renderIcon(tab, active)}
              <span>{tab.label}</span>
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[2px]"
                  style={{ backgroundColor: 'var(--color-brand-primary)' }}
                />
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className={`relative h-[48px] w-full bg-card select-none overflow-hidden ${className}`}>
      <svg
        viewBox="0 0 393 48"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`activeTabGrad-${gradId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-folder-grad-start)" />
            <stop offset="55%" stopColor="var(--color-folder-grad-mid)" />
            <stop offset="100%" stopColor="#FFFFFF" />
          </linearGradient>
        </defs>

        {isLeftActive ? (
          <>
            <path
              d="M 0,0 L 176,0 C 185,0 189,4 192,12 L 205,48 L 0,48 Z"
              fill={`url(#activeTabGrad-${gradId})`}
            />
            <path
              d="M 197,4 L 381,4 C 388,4 393,9 393,16 L 393,48 L 222,48 C 213,48 209,44 206,36 L 194,7 C 193,5 194.5,4 197,4 Z"
              fill="var(--color-folder-inactive-bg)"
            />
          </>
        ) : (
          <>
            <path
              d="M 196,4 L 12,4 C 5,4 0,9 0,16 L 0,48 L 171,48 C 180,48 184,44 187,36 L 199,7 C 200,5 198.5,4 196,4 Z"
              fill="var(--color-folder-inactive-bg)"
            />
            <path
              d="M 393,0 L 217,0 C 208,0 204,4 201,12 L 188,48 L 393,48 Z"
              fill={`url(#activeTabGrad-${gradId})`}
            />
          </>
        )}
      </svg>

      <div className="relative z-10 grid grid-cols-2 h-full">
        {tabs.map((tab, idx) => {
          const active = tab.id === activeId;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              className={`h-full flex items-center justify-center gap-[6px] text-[15px] leading-[20px] transition-colors ${
                active ? 'font-semibold' : 'font-normal pt-[4px]'
              } ${idx === 0 ? 'pr-[6px]' : 'pl-[6px]'}`}
              style={{
                color: active
                  ? 'var(--color-brand-primary)'
                  : 'var(--color-text-secondary)',
              }}
            >
              {renderIcon(tab, active)}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
