import React, { useEffect, useRef, useState } from 'react';
import { BrandIcon } from './BrandIcon';

interface BottomSheetDrawerProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  hideHeader?: boolean;
  hideHeaderBorder?: boolean;
  headerVariant?: 'white' | 'transparent';
  sheetBgClass?: string;
  maxHeightClass?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

const SHEET_EXIT_MS = 300;

export const BottomSheetDrawer: React.FC<BottomSheetDrawerProps> = ({
  open,
  onClose,
  title,
  hideHeader = false,
  hideHeaderBorder = false,
  headerVariant = 'white',
  sheetBgClass = 'bg-card',
  maxHeightClass = 'max-h-[86dvh]',
  footer,
  children,
}) => {
  const [mounted, setMounted] = useState(open);
  const [closing, setClosing] = useState(false);
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const touchStartY = useRef<number | null>(null);
  const touchStartTime = useRef<number>(0);

  useEffect(() => {
    if (open) {
      setMounted(true);
      setClosing(false);
      setDragY(0);
      setIsDragging(false);
      return;
    }
    if (!mounted) return;
    setClosing(true);
    const timer = window.setTimeout(() => {
      setMounted(false);
      setClosing(false);
      setDragY(0);
    }, SHEET_EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [open, mounted]);

  useEffect(() => {
    if (!mounted) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mounted]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
    touchStartTime.current = Date.now();
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartY.current === null) return;
    const delta = e.touches[0].clientY - touchStartY.current;
    setDragY(delta > 0 ? delta : delta * 0.15);
  };

  const handleTouchEnd = () => {
    if (touchStartY.current === null) return;
    const elapsed = Math.max(1, Date.now() - touchStartTime.current);
    const velocity = dragY / elapsed;
    touchStartY.current = null;
    setIsDragging(false);
    if (dragY > 72 || velocity > 0.45) {
      onClose();
    } else {
      setDragY(0);
    }
  };

  if (!mounted) return null;

  const dragStyle: React.CSSProperties | undefined =
    isDragging || dragY !== 0
      ? {
          transform: `translate3d(0, ${Math.max(0, dragY)}px, 0)`,
          transition: isDragging ? 'none' : 'transform 320ms cubic-bezier(0.32, 0.72, 0, 1)',
        }
      : undefined;

  return (
    <div className="fixed inset-0 z-50 flex justify-center items-end">
      {/* Scrim */}
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-black/45 ${closing ? 'animate-scrim-out' : 'animate-scrim-in'}`}
      />

      {/* Mobile full-width / Desktop 393px constrained sheet — radius driven by --radius-sheet (WE 16px / MP 0px) */}
      <div
        style={{
          ...dragStyle,
          borderTopLeftRadius: 'var(--radius-sheet)',
          borderTopRightRadius: 'var(--radius-sheet)',
        }}
        className={`relative z-10 w-full max-w-[393px] max-[480px]:max-w-full ${sheetBgClass} flex flex-col overflow-hidden shadow-2xl ${maxHeightClass} ${
          closing ? 'animate-drawer-down' : !isDragging && dragY === 0 ? 'animate-drawer-up' : ''
        }`}
      >
        {!hideHeader && (
          <div
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            className={`relative flex items-center h-[48px] px-[12px] gap-[8px] shrink-0 touch-none ${
              headerVariant === 'transparent'
                ? 'bg-transparent'
                : hideHeaderBorder
                  ? 'bg-card'
                  : 'bg-card border-b border-[var(--color-border-subtle)]'
            }`}
          >
            <button
              type="button"
              aria-label="Close drawer"
              onClick={onClose}
              className="w-[36px] h-[36px] flex items-center justify-center rounded-sm-token shrink-0 text-[var(--color-icon-primary)] active:bg-black/5"
            >
              <BrandIcon name="close" size={24} />
            </button>
            <h3 className="flex-1 text-center text-[16px] leading-[24px] font-bold app-nav-title text-heading truncate">
              {title}
            </h3>
            <div className="w-[36px] h-[36px] shrink-0" aria-hidden="true" />
          </div>
        )}

        <div className="flex-1 overflow-y-auto no-scrollbar">{children}</div>

        {footer && (
          <div className="shrink-0 bg-card border-t border-[var(--color-border-subtle)] px-4 pt-3 pb-[max(14px,env(safe-area-inset-bottom))]">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
