import React, { useEffect } from 'react';
import { SEARCH_ASSETS } from '../../data/catalog';

interface BottomSheetDrawerProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  hideHeader?: boolean;
  headerVariant?: 'white' | 'transparent';
  sheetBgClass?: string;
  maxHeightClass?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export const BottomSheetDrawer: React.FC<BottomSheetDrawerProps> = ({
  open,
  onClose,
  title,
  hideHeader = false,
  headerVariant = 'white',
  sheetBgClass = 'bg-white',
  maxHeightClass = 'max-h-[86dvh]',
  footer,
  children,
}) => {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-center items-end">
      {/* Scrim */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/45 animate-fade-in"
      />

      {/* Mobile full-width / Desktop 393px constrained drawer */}
      <div
        className={`relative z-10 w-full max-w-[393px] max-[480px]:max-w-full ${sheetBgClass} rounded-t-[16px] flex flex-col overflow-hidden animate-drawer-up shadow-2xl ${maxHeightClass}`}
      >
        {!hideHeader && (
          <div
            className={`relative flex items-center h-[48px] px-[12px] gap-[8px] shrink-0 ${
              headerVariant === 'transparent'
                ? 'bg-transparent'
                : 'bg-white border-b border-[#F2F2F2]'
            }`}
          >
            <button
              type="button"
              aria-label="Close drawer"
              onClick={onClose}
              className="w-[36px] h-[36px] flex items-center justify-center rounded-full shrink-0 active:bg-black/5"
            >
              <img
                src={SEARCH_ASSETS.close}
                alt=""
                className="w-[28px] h-[28px] object-contain"
              />
            </button>
            <h3 className="flex-1 text-center text-[16px] leading-[24px] font-bold text-[#1A1A1A] truncate">
              {title}
            </h3>
            <div className="w-[36px] h-[36px] shrink-0" aria-hidden="true" />
          </div>
        )}

        <div className="flex-1 overflow-y-auto no-scrollbar">{children}</div>

        {footer && (
          <div className="shrink-0 bg-white border-t border-[#F0F0F0] px-4 pt-3 pb-[max(14px,env(safe-area-inset-bottom))]">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
