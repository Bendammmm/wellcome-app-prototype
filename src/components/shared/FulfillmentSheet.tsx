import React, { useEffect, useState } from 'react';
import { DELIVERY_ADDRESSES, ICONS } from '../../data/catalog';
import { useAppStore } from '../../store/useAppStore';
import type { FulfillmentMode } from '../../types';
import { BottomSheetDrawer } from './BottomSheetDrawer';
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
          className="w-full h-[46px] rounded-[10px] bg-[#E40032] text-white text-[15px] font-bold active:opacity-90 transition-opacity"
        >
          Continue
        </button>
      }
    >
      {/* Dual mode slanted curved folder tabs (1:1 Figma Fulfillment tab 424:17266 with real Figma icons) */}
      <CurvedFolderTabs
        tabs={[
          {
            id: 'delivery',
            label: 'Home Delivery',
            iconSrc: ICONS.truck,
          },
          {
            id: 'click_and_collect',
            label: 'Click & Collect',
            iconSrc: ICONS.cncBag,
          },
        ]}
        activeId={tab}
        onChange={(id) => setTab(id as FulfillmentMode)}
      />

      {tab === 'delivery' ? (
        <div className="p-4 space-y-3 min-h-[380px]">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[#3D3D3D]">
              Select delivery address
            </span>
            <button
              type="button"
              onClick={() => showToast('Add new address is mocked in this demo')}
              className="inline-flex items-center gap-[4px] text-[13px] font-medium text-[#666666] active:opacity-75"
            >
              <span
                aria-hidden="true"
                className="block w-[14px] h-[14px]"
                style={{
                  backgroundColor: '#666666',
                  WebkitMaskImage: `url(${ICONS.plusDark})`,
                  maskImage: `url(${ICONS.plusDark})`,
                  WebkitMaskRepeat: 'no-repeat',
                  maskRepeat: 'no-repeat',
                  WebkitMaskPosition: 'center',
                  maskPosition: 'center',
                  WebkitMaskSize: 'contain',
                  maskSize: 'contain',
                }}
              />
              Add
            </button>
          </div>

          {DELIVERY_ADDRESSES.map((addr) => {
            const active = draftAddressId === addr.id;
            return (
              <div
                key={addr.id}
                onClick={() => setDraftAddressId(addr.id)}
                className={`rounded-[12px] p-3.5 border transition-colors cursor-pointer flex items-center gap-3 ${
                  active ? 'border-[#E40032] bg-white' : 'border-[#E5E5E5] bg-white'
                }`}
              >
                <img
                  src={active ? ICONS.radioChecked : ICONS.radioBlank}
                  alt=""
                  className="w-[22px] h-[22px] object-contain shrink-0"
                />

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    {addr.tag && (
                      <span className="text-[10px] font-semibold text-[#E40032] border border-[#E40032] rounded-[4px] px-1.5 py-[0.5px] leading-[14px] shrink-0">
                        {addr.tag}
                      </span>
                    )}
                    <p className="text-[15px] font-bold text-[#1A1A1A] truncate">
                      {addr.title}
                    </p>
                  </div>
                  <p className="text-[13px] text-[#3D3D3D] mt-1 leading-[18px]">
                    {addr.address}
                  </p>
                  <p className="text-[12px] text-[#858585] mt-1">
                    {addr.recipient} &nbsp; {addr.phone}
                  </p>
                </div>

                {/* Official Figma Edit icon (ICONS.edit) */}
                <button
                  type="button"
                  aria-label="Edit address"
                  onClick={(e) => {
                    e.stopPropagation();
                    showToast('Address editing is mocked in this demo');
                  }}
                  className="w-[28px] h-[28px] flex items-center justify-center shrink-0 active:opacity-70"
                >
                  <span
                    aria-hidden="true"
                    className="block w-[20px] h-[20px]"
                    style={{
                      backgroundColor: '#666666',
                      WebkitMaskImage: `url(${ICONS.edit})`,
                      maskImage: `url(${ICONS.edit})`,
                      WebkitMaskRepeat: 'no-repeat',
                      maskRepeat: 'no-repeat',
                      WebkitMaskPosition: 'center',
                      maskPosition: 'center',
                      WebkitMaskSize: 'contain',
                      maskSize: 'contain',
                    }}
                  />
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
