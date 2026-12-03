import React, { useEffect, useState } from 'react';
import { DELIVERY_ADDRESSES } from '../../data/catalog';
import { useAppStore } from '../../store/useAppStore';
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
      title="Delivery or pickup?"
      hideHeaderBorder
      maxHeightClass="max-h-[90dvh]"
      footer={
        <button
          type="button"
          onClick={handleConfirm}
          className="w-full h-[46px] rounded-btn bg-brand text-on-brand text-[15px] font-bold active:opacity-90 transition-opacity"
        >
          Continue
        </button>
      }
    >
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

      {tab === 'delivery' ? (
        <div className="p-4 space-y-3 min-h-[380px]">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[var(--color-text-secondary)]">
              Select delivery address
            </span>
            <button
              type="button"
              onClick={() => showToast('Add new address is mocked in this demo')}
              className="inline-flex items-center gap-[4px] text-[13px] font-medium text-[var(--color-text-muted)] active:opacity-75"
            >
              <BrandIcon name="plus" size={14} />
              Add
            </button>
          </div>

          {DELIVERY_ADDRESSES.map((addr) => {
            const active = draftAddressId === addr.id;
            return (
              <div
                key={addr.id}
                onClick={() => setDraftAddressId(addr.id)}
                className="rounded-lg-token p-3.5 border transition-colors cursor-pointer flex items-center gap-3 bg-card"
                style={{
                  borderColor: active
                    ? 'var(--color-brand-primary)'
                    : 'var(--color-border-default)',
                  backgroundColor: active
                    ? 'var(--color-brand-50)'
                    : 'var(--color-surface-card)',
                }}
              >
                <BrandIcon
                  name={active ? 'radio-checked' : 'radio-blank'}
                  size={22}
                  color={
                    active
                      ? 'var(--color-brand-primary)'
                      : 'var(--color-icon-placeholder)'
                  }
                />

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    {addr.tag && (
                      <span
                        className="text-[10px] font-semibold border rounded-sm-token px-1.5 py-[0.5px] leading-[14px] shrink-0"
                        style={{
                          color: 'var(--color-brand-primary)',
                          borderColor: 'var(--color-brand-primary)',
                          backgroundColor: 'var(--color-surface-card)',
                        }}
                      >
                        {addr.tag}
                      </span>
                    )}
                    <p className="text-[15px] font-bold text-[var(--color-text-primary)] truncate">
                      {addr.title}
                    </p>
                  </div>
                  <p className="text-[13px] text-[var(--color-text-secondary)] mt-1 leading-[18px]">
                    {addr.address}
                  </p>
                  <p className="text-[12px] text-[var(--color-text-placeholder)] mt-1">
                    {addr.recipient} &nbsp; {addr.phone}
                  </p>
                </div>

                <button
                  type="button"
                  aria-label="Edit address"
                  onClick={(e) => {
                    e.stopPropagation();
                    showToast('Address editing is mocked in this demo');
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
        <StorePickerContent
          selectedStoreId={draftStoreId}
          onSelectStore={setDraftStoreId}
        />
      )}
    </BottomSheetDrawer>
  );
};
