import React, { useEffect } from 'react';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { useI18n } from '../../i18n';

interface EReceiptLightboxProps {
  open: boolean;
  orderId?: string;
  onClose: () => void;
}

export const EReceiptLightbox: React.FC<EReceiptLightboxProps> = ({
  open,
  orderId,
  onClose,
}) => {
  const { isTc, isMp, t } = useI18n();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const displayOrderId = orderId
    ? isMp
      ? orderId.replace(/^WE/, 'MP')
      : orderId
    : undefined;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('E-invoice')}
      onClick={onClose}
      className="app-fixed-bar inset-y-0 z-50 bg-black/85 backdrop-blur-[2px] flex flex-col animate-scrim-in"
    >
      {/* Top Lightbox Bar */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="pt-[max(12px,env(safe-area-inset-top))] px-[16px] pb-[10px] flex items-center justify-between text-white shrink-0"
      >
        <div className="min-w-0">
          <p className="text-[15px] leading-[20px] font-bold truncate">
            {isTc ? '電子收據' : 'E-Receipt'}
          </p>
          {displayOrderId && (
            <p className="text-[11px] leading-[15px] text-white/75 tabular-nums truncate">
              #{displayOrderId}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t('Close')}
          className="w-[34px] h-[34px] rounded-full bg-white/15 flex items-center justify-center active:bg-white/25 shrink-0"
        >
          <BrandIcon name="close" size={18} color="#FFFFFF" />
        </button>
      </div>

      {/* Fullscreen Scrollable Receipt Image */}
      <div
        onClick={onClose}
        className="flex-1 min-h-0 overflow-y-auto px-[16px] pb-[max(24px,env(safe-area-inset-bottom))] flex items-center justify-center"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-[356px] rounded-[8px] overflow-hidden bg-white shadow-2xl"
        >
          <img
            src="/assets/figma/e-receipt-sample.png"
            alt={isTc ? '電子收據預覽' : 'E-Receipt preview'}
            className="w-full h-auto max-h-[78dvh] object-contain block"
          />
        </div>
      </div>
    </div>
  );
};
