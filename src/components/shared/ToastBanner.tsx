import React from 'react';
import { useAppStore } from '../../store/useAppStore';

type ToastTone = 'success' | 'warning' | 'info';

function resolveToastTone(text: string): ToastTone {
  const lower = text.toLowerCase();
  if (
    /please|請先|maximum|最多|error|failed|失敗|不能|無法|invalid|無效|not found|未找到/.test(
      lower
    )
  ) {
    return 'warning';
  }
  if (/no new|暫無|viewing|正在查看|coming soon|即將/.test(lower)) {
    return 'info';
  }
  return 'success';
}

const TOAST_TONE_STYLES: Record<
  ToastTone,
  { bg: string; border: string }
> = {
  success: {
    bg: '#FAFFFA',
    border: '1px solid #DAECDA',
  },
  warning: {
    bg: '#FFFDF5',
    border: '1px solid #F3E2A9',
  },
  info: {
    bg: '#F6FAFF',
    border: '1px solid #E0E0E0',
  },
};

const ToastIcon: React.FC<{ tone: ToastTone }> = ({ tone }) => {
  if (tone === 'warning') {
    return (
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        className="shrink-0"
        aria-hidden="true"
      >
        <path
          d="M9.134 2.5C9.519 1.833 10.481 1.833 10.866 2.5L18.227 15.25C18.612 15.917 18.131 16.75 17.361 16.75H2.639C1.869 16.75 1.388 15.917 1.773 15.25L9.134 2.5Z"
          fill="#B7791F"
        />
        <path
          d="M10 7.25V11.25"
          stroke="#FFFFFF"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <circle cx="10" cy="13.75" r="1" fill="#FFFFFF" />
      </svg>
    );
  }

  if (tone === 'info') {
    return (
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        className="shrink-0"
        aria-hidden="true"
      >
        <circle cx="10" cy="10" r="9" fill="#1976D2" />
        <circle cx="10" cy="6.25" r="1.1" fill="#FFFFFF" />
        <path
          d="M10 9.25V14.25"
          stroke="#FFFFFF"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      className="shrink-0"
      aria-hidden="true"
    >
      <circle cx="10" cy="10" r="9" fill="#178A4A" />
      <path
        d="M6.25 10.25L8.75 12.75L13.75 7.5"
        stroke="#FFFFFF"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

/**
 * 1:1 Figma `Wellcome Component library -> ◆ Toast (728:9098)`:
 * - Light card with semantic surface & border (`Success`, `Warning / Error`, `Informational`).
 * - Radius tokenized via `var(--radius-card)` (WE `8px` / MP `0px`) with soft elevation shadow.
 */
export const ToastBanner: React.FC = () => {
  const toast = useAppStore((s) => s.toast);
  const dismissToast = useAppStore((s) => s.dismissToast);

  if (!toast) return null;

  const tone = resolveToastTone(toast.text);
  const toneStyle = TOAST_TONE_STYLES[tone];

  return (
    <div className="fixed top-[68px] left-1/2 -translate-x-1/2 z-[60] w-[calc(100%-32px)] max-w-[343px] pointer-events-none flex justify-center">
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-auto ios-toast-in w-full min-h-[56px] px-[16px] py-[14px] flex items-center gap-[8px]"
        style={{
          backgroundColor: toneStyle.bg,
          border: toneStyle.border,
          borderRadius: 'var(--radius-card)',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.12)',
        }}
      >
        <ToastIcon tone={tone} />
        <span className="flex-1 min-w-0 text-[14px] leading-[20px] font-semibold text-[#1A1A1A]">
          {toast.text}
        </span>
        {toast.undoLabel && toast.onUndo ? (
          <button
            type="button"
            onClick={() => {
              toast.onUndo?.();
              dismissToast();
            }}
            className="text-[12px] leading-[16px] font-semibold text-[#666666] underline shrink-0 cursor-pointer"
          >
            {toast.undoLabel}
          </button>
        ) : (
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Close notification"
            className="w-[16px] h-[16px] inline-flex items-center justify-center text-[#666666] hover:text-[#1A1A1A] shrink-0 cursor-pointer"
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2.5 2.5L9.5 9.5M9.5 2.5L2.5 9.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
};
