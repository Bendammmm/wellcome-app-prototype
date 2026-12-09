import React from 'react';
import { useEffectiveViewport } from '../director/ViewportContext';
import { tc } from '../../i18n/mpTc';
import { BrandIcon } from './BrandIcon';

export interface ModuleTitleProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  badgeSlot?: React.ReactNode;
  onSeeAll?: () => void;
  seeAllLabel?: string;
  rightSlot?: React.ReactNode;
  className?: string;
}

/**
 * 1:1 Figma `▤ Module` (`353:44474`) standard section header:
 * - Left: `16px/24px Bold` `font-heading` + optional subtitle / badge slot
 * - Right: optional `"See all"` (`12px #666666` + `16px` `chevron-right`) or custom rightSlot
 */
export const ModuleTitle: React.FC<ModuleTitleProps> = ({
  title,
  subtitle,
  badgeSlot,
  onSeeAll,
  seeAllLabel = 'See all',
  rightSlot,
  className = '',
}) => {
  const { lang } = useEffectiveViewport();
  const isTc = lang === 'tc';

  const renderedTitle =
    typeof title === 'string' ? tc(title, isTc) : title;
  const renderedSubtitle =
    typeof subtitle === 'string' ? tc(subtitle, isTc) : subtitle;

  return (
    <div className={`flex items-start justify-between gap-[8px] ${className}`}>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-[8px] min-w-0">
          <h2 className="text-[16px] leading-[24px] font-bold font-heading text-heading truncate">
            {renderedTitle}
          </h2>
          {badgeSlot}
        </div>
        {renderedSubtitle && (
          <p className="text-[12px] leading-[16px] text-[var(--color-text-muted)] mt-[2px]">
            {renderedSubtitle}
          </p>
        )}
      </div>

      {rightSlot ??
        (onSeeAll ? (
          <button
            type="button"
            onClick={onSeeAll}
            className="h-[24px] inline-flex items-center gap-[2px] text-[12px] leading-[16px] text-[#666666] whitespace-nowrap shrink-0 active:opacity-75"
          >
            <span>{tc(seeAllLabel, isTc)}</span>
            <BrandIcon name="chevron-right" size={16} color="#666666" />
          </button>
        ) : null)}
    </div>
  );
};

export interface ModuleShelfProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Horizontal product shelf slot inside `<Module />` with standard `gap-[4px]` card rhythm.
 */
export const ModuleShelf: React.FC<ModuleShelfProps> = ({
  children,
  className = '',
}) => (
  <div
    className={`flex items-stretch gap-[4px] overflow-x-auto no-scrollbar ${className}`}
  >
    {children}
  </div>
);

export interface ModuleProps {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  badgeSlot?: React.ReactNode;
  onSeeAll?: () => void;
  seeAllLabel?: string;
  rightSlot?: React.ReactNode;
  /** Wrap `children` in a `gap-[4px]` horizontal scroll shelf automatically */
  shelf?: boolean;
  /** Omit horizontal `mx-[8px]` on WE when the parent container already applies `px-page-inset` */
  noInset?: boolean;
  className?: string;
  headerClassName?: string;
  shelfClassName?: string;
  children: React.ReactNode;
}

/**
 * 1:1 Figma `▤ Module` (`353:44474`) standard floor container:
 * - WE: `mx-[8px] rounded-[12px] p-[12px] bg-white`
 * - MP: `mx-0 rounded-none p-[16px] bg-white`
 */
export const Module: React.FC<ModuleProps> = ({
  title,
  subtitle,
  badgeSlot,
  onSeeAll,
  seeAllLabel,
  rightSlot,
  shelf = false,
  noInset = false,
  className = '',
  headerClassName = '',
  shelfClassName = '',
  children,
}) => {
  const { brand } = useEffectiveViewport();
  const isMp = brand === 'mp';

  const shellClass = isMp
    ? 'mx-0 rounded-none p-[16px] bg-card'
    : `${noInset ? 'mx-0' : 'mx-[8px]'} rounded-[12px] p-[12px] bg-card`;

  return (
    <section className={`flex flex-col gap-[12px] ${shellClass} ${className}`}>
      {title !== undefined && (
        <ModuleTitle
          title={title}
          subtitle={subtitle}
          badgeSlot={badgeSlot}
          onSeeAll={onSeeAll}
          seeAllLabel={seeAllLabel}
          rightSlot={rightSlot}
          className={headerClassName}
        />
      )}
      {shelf ? (
        <ModuleShelf className={shelfClassName}>{children}</ModuleShelf>
      ) : (
        children
      )}
    </section>
  );
};
