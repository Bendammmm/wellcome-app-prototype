import React from 'react';

export interface CurvedFolderTabOption {
  id: string;
  label: string;
  iconSrc?: string;
}

interface CurvedFolderTabsProps {
  tabs: [CurvedFolderTabOption, CurvedFolderTabOption];
  activeId: string;
  onChange: (id: string) => void;
  className?: string;
}

/**
 * 1:1 pixel-accurate implementation of Wellcome Component Library `Fulfillment tab` (424:17266):
 * - Active tab: full 48px height, flush on its outer edge, smooth R12 inner top corner,
 *   slanted ~21° diagonal bevel down to bottom edge, soft warm pink-to-white top gradient.
 * - Clean ~6px pure-white diagonal seam separating the two tabs.
 * - Inactive tab: recessed 44px height (starts at y=4), #F5F5F5 fill, R12 outer top corner,
 *   R12 inner bottom corner, parallel slanted bevel.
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
      <svg
        viewBox="0 0 393 48"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`activeTabGrad-${gradId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFE8E6" />
            <stop offset="55%" stopColor="#FFF6F5" />
            <stop offset="100%" stopColor="#FFFFFF" />
          </linearGradient>
        </defs>

        {isLeftActive ? (
          <>
            {/* Active Left Tab: flush left, R12 top-right, clean diagonal slant to bottom */}
            <path
              d="M 0,0 L 176,0 C 185,0 189,4 192,12 L 205,48 L 0,48 Z"
              fill={`url(#activeTabGrad-${gradId})`}
            />
            {/* Inactive Right Tab: recessed 4px, 6px white diagonal gap, R12 bottom-left & top-right */}
            <path
              d="M 197,4 L 381,4 C 388,4 393,9 393,16 L 393,48 L 222,48 C 213,48 209,44 206,36 L 194,7 C 193,5 194.5,4 197,4 Z"
              fill="#F5F5F5"
            />
          </>
        ) : (
          <>
            {/* Inactive Left Tab: exact mirror of inactive right tab */}
            <path
              d="M 196,4 L 12,4 C 5,4 0,9 0,16 L 0,48 L 171,48 C 180,48 184,44 187,36 L 199,7 C 200,5 198.5,4 196,4 Z"
              fill="#F5F5F5"
            />
            {/* Active Right Tab: flush right, R12 top-left, clean diagonal slant to bottom */}
            <path
              d="M 393,0 L 217,0 C 208,0 204,4 201,12 L 188,48 L 393,48 Z"
              fill={`url(#activeTabGrad-${gradId})`}
            />
          </>
        )}
      </svg>

      {/* Interactive Tab Labels + Figma Icons */}
      <div className="relative z-10 grid grid-cols-2 h-full">
        {tabs.map((tab, idx) => {
          const active = tab.id === activeId;
          const color = active ? '#E40032' : '#3D3D3D';
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              className={`h-full flex items-center justify-center gap-[6px] text-[15px] leading-[20px] transition-colors ${
                active ? 'font-semibold' : 'font-normal pt-[4px]'
              } ${idx === 0 ? 'pr-[6px]' : 'pl-[6px]'}`}
              style={{ color }}
            >
              {tab.iconSrc && (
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
              )}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
