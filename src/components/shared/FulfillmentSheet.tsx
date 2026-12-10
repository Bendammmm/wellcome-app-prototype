import React, { useEffect, useState } from 'react';
import { DELIVERY_ADDRESSES } from '../../data/catalog';
import { useAppStore } from '../../store/useAppStore';
import { useEffectiveViewport } from '../director/ViewportContext';
import { tc } from '../../i18n/mpTc';
import type { FulfillmentMode } from '../../types';
import { BottomSheetDrawer } from './BottomSheetDrawer';
import { BrandIcon } from './BrandIcon';
import { CurvedFolderTabs } from './CurvedFolderTabs';
import { StorePickerContent } from './StorePickerContent';

export const FulfillmentSheet: React.FC = () => {
  const open = useAppStore((s) => s.fulfillmentSheetOpen);
  const close = useAppStore((s) => s.closeFulfillmentSheet);
  const fulfillmentMode = useAppStore((s) => s.fulfillmentMode);
  const selectedAddressId = useAppStore((s) => s.selectedAddressId);
  const selectedStoreId = useAppStore((s) => s.selectedStoreId);
  const setFulfillment = useAppStore((s) => s.setFulfillment);
  const showToast = useAppStore((s) => s.showToast);
  const { lang, isFramed } = useEffectiveViewport();
  const isTc = lang === 'tc';

  const [tab, setTab] = useState<FulfillmentMode>(fulfillmentMode);
  const [draftAddressId, setDraftAddressId] = useState(selectedAddressId);
  const [draftStoreId, setDraftStoreId] = useState(selectedStoreId);

  useEffect(() => {
    if (open) {
      setTab(fulfillmentMode);
      setDraftAddressId(selectedAddressId);
      setDraftStoreId(selectedStoreId);
    }
  }, [open, fulfillmentMode, selectedAddressId, selectedStoreId]);

  const handleConfirm = () => {
    setFulfillment(tab, draftAddressId, draftStoreId);
  };

  return (
    <BottomSheetDrawer
      open={open}
      onClose={close}
      title={isTc ? '送貨或自取？' : 'Delivery or pickup?'}
      hideHeaderBorder
      maxHeightClass={
        isFramed
          ? 'h-[calc(100%-44px)] max-h-[calc(100%-44px)] flex flex-col'
          : 'h-[calc(100dvh-44px)] max-h-[calc(100dvh-44px)] flex flex-col'
      }
      footer={
        <button
          type="button"
          onClick={handleConfirm}
          className="w-full h-[46px] rounded-btn bg-brand text-on-brand text-[15px] font-bold active:opacity-90 transition-opacity"
        >
          {tc('Continue', isTc)}
        </button>
      }
    >
      <div className="h-full flex flex-col overflow-hidden">
        <div className="shrink-0">
          <CurvedFolderTabs
            tabs={[
              {
                id: 'delivery',
                label: 'Home Delivery',
                iconName: 'truck',
              },
              {
                id: 'click_and_collect',
                label: 'Click & Collect',
                iconName: 'cnc-bag',
              },
            ]}
            activeId={tab}
            onChange={(id) => setTab(id as FulfillmentMode)}
          />
        </div>

        {tab === 'delivery' ? (
          <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-[var(--color-text-secondary)]">
                {isTc ? '選擇送貨地址' : 'Select delivery address'}
              </span>
              <button
                type="button"
                onClick={() =>
                  showToast(
                    isTc
                      ? '示範模式下暫不開放新增地址'
                      : 'Add new address is mocked in this demo'
                  )
                }
                className="inline-flex items-center gap-[4px] text-[13px] font-medium text-[var(--color-text-muted)] active:opacity-75"
              >
                <BrandIcon name="plus" size={14} />
                {tc('Add', isTc)}
              </button>
            </div>

            {DELIVERY_ADDRESSES.map((addr) => {
              const active = draftAddressId === addr.id;
              return (
                <div
                  key={addr.id}
                  onClick={() => setDraftAddressId(addr.id)}
                  className="rounded-lg-token p-3.5 border transition-colors cursor-pointer flex items-start gap-3 bg-[#FFFFFF]"
                  style={{
                    borderColor: active
                      ? 'var(--color-brand-primary)'
                      : 'var(--color-border-default)',
                    backgroundColor: '#FFFFFF',
                  }}
                >
                  <div className="pt-[1px] shrink-0">
                    <BrandIcon
                      name={active ? 'radio-checked' : 'radio-blank'}
                      size={22}
                      color={
                        active
                          ? 'var(--color-brand-primary)'
                          : 'var(--color-icon-placeholder)'
                      }
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-1.5">
                      {addr.tag && (
                        <span
                          className="mt-[3px] text-[10px] font-semibold border rounded-sm-token px-1.5 py-[0.5px] leading-[14px] shrink-0"
                          style={{
                            color: 'var(--color-brand-primary)',
                            borderColor: 'var(--color-brand-primary)',
                            backgroundColor: '#FFFFFF',
                          }}
                        >
                          {tc(addr.tag, isTc)}
                        </span>
                      )}
                      <p className="text-[16px] leading-[24px] font-bold text-[var(--color-text-primary)] line-clamp-2">
                        {tc(addr.title, isTc)}
                      </p>
                    </div>
                    <p className="text-[13px] text-[var(--color-text-secondary)] mt-1 leading-[18px]">
                      {tc(addr.address, isTc)}
                    </p>
                    <p className="text-[12px] text-[var(--color-text-placeholder)] mt-1">
                      {tc(addr.recipient, isTc)} &nbsp; {addr.phone}
                    </p>
                  </div>

                  <button
                    type="button"
                    aria-label="Edit address"
                    onClick={(e) => {
                      e.stopPropagation();
                      showToast(
                        isTc
                          ? '示範模式下暫不開放編輯地址'
                          : 'Address editing is mocked in this demo'
                      );
                    }}
                    className="w-[28px] h-[28px] flex items-center justify-center shrink-0 text-[var(--color-icon-secondary)] active:opacity-70"
                  >
                    <BrandIcon name="edit" size={20} />
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
            <StorePickerContent
              selectedStoreId={draftStoreId}
              onSelectStore={setDraftStoreId}
              fillHeight
            />
          </div>
        )}
      </div>
    </BottomSheetDrawer>
  );
};
