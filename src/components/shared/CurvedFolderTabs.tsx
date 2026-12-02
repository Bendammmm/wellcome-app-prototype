import React from 'react';

export interface CurvedFolderTabOption {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

interface CurvedFolderTabsProps {
  tabs: [CurvedFolderTabOption, CurvedFolderTabOption];
  activeId: string;
  onChange: (id: string) => void;
  className?: string;
}

/**
 * 1:1 implementation of Wellcome Component Library `Fulfillment tab` (424:17266):
 * - Diagonal S-curved folder tab with pink-to-white top gradient on the active tab
 *   and recessed #F7F7F7 rounded backing on the inactive tab.
 * - Used in FulfillmentSheet (Home Delivery | Click & Collect) and OrderListPage (Online Order | In-store).
 */
export const CurvedFolderTabs: React.FC<CurvedFolderTabsProps> = ({
  tabs,
  activeId,
  onChange,
  className = '',
}) => {
  const isLeftActive = activeId === tabs[0].id;
  const gradId = React.useId().replace(/:/g, '');

  return (
    <div className={`relative h-[48px] w-full bg-white select-none overflow-hidden ${className}`}>
      {/* SVG Backdrop: recessed grey inactive tab + slanted pink-to-white active tab */}
      <svg
        viewBox="0 0 393 48"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`activeTabGrad-${gradId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFE4E7" />
            <stop offset="68%" stopColor="#FFF7F8" />
            <stop offset="100%" stopColor="#FFFFFF" />
          </linearGradient>
        </defs>

        {isLeftActive ? (
          <>
            {/* Inactive Right Tab (recessed #F7F7F7, 4px lower top edge, rounded outer right corner) */}
            <path
              d="M 196,4 L 381,4 Q 393,4 393,16 L 393,48 L 210,48 Q 204,48 201,40 L 188,12 Q 185,4 196,4 Z"
              fill="#F5F5F5"
            />
            {/* Active Left Tab (pink-to-white gradient with smooth diagonal right slant) */}
            <path
              d="M 0,0 L 178,0 Q 190,0 195,11 L 207,38 Q 211,48 223,48 L 0,48 Z"
              fill={`url(#activeTabGrad-${gradId})`}
            />
          </>
        ) : (
          <>
            {/* Inactive Left Tab (recessed #F7F7F7, 4px lower top edge, rounded outer left corner) */}
            <path
              d="M 12,4 L 197,4 Q 208,4 205,12 L 192,40 Q 189,48 183,48 L 0,48 L 0,16 Q 0,4 12,4 Z"
              fill="#F5F5F5"
            />
            {/* Active Right Tab (pink-to-white gradient with smooth diagonal left slant) */}
            <path
              d="M 393,0 L 215,0 Q 203,0 198,11 L 186,38 Q 182,48 170,48 L 393,48 Z"
              fill={`url(#activeTabGrad-${gradId})`}
            />
          </>
        )}
      </svg>

      {/* Interactive Tab Buttons */}
      <div className="relative z-10 grid grid-cols-2 h-full">
        {tabs.map((tab) => {
          const active = tab.id === activeId;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              className={`h-full flex items-center justify-center gap-[6px] text-[14px] leading-[20px] transition-colors ${
                active
                  ? 'text-[#E40032] font-bold'
                  : 'text-[#3D3D3D] font-normal pt-[2px]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
