import React from 'react';
import { useAppStore } from '../../store/useAppStore';
import { useEffectiveViewport } from '../director/ViewportContext';

export const ToastBanner: React.FC = () => {
  const toast = useAppStore((s) => s.toast);
  const dismissToast = useAppStore((s) => s.dismissToast);
  const { brand } = useEffectiveViewport();

  if (!toast) return null;

  return (
    <div className="fixed top-[68px] left-1/2 -translate-x-1/2 z-[60] w-[calc(100%-32px)] max-w-[361px] pointer-events-none flex justify-center">
      <div
        className={`pointer-events-auto ios-toast-in bg-[#1A1A1A]/92 backdrop-blur-sm text-white text-[13px] leading-[18px] px-4 py-2.5 shadow-lg flex items-center gap-3 ${
          brand === 'mp' ? 'rounded-none' : 'rounded-full'
        }`}
      >
        <span>{toast.text}</span>
        {toast.undoLabel && toast.onUndo && (
          <button
            type="button"
            onClick={() => {
              toast.onUndo?.();
              dismissToast();
            }}
            className="font-bold underline shrink-0"
            style={{ color: 'var(--color-accent-gold)' }}
          >
            {toast.undoLabel}
          </button>
        )}
      </div>
    </div>
  );
};
