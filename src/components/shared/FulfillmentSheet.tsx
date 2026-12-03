import React, { useEffect, useState } from 'react';
import { ASSETS, DELIVERY_ADDRESSES, ICONS, PICKUP_STORES } from '../../data/catalog';
import { useAppStore } from '../../store/useAppStore';
import type { FulfillmentMode } from '../../types';
import { BottomSheetDrawer } from './BottomSheetDrawer';
import { CurvedFolderTabs } from './CurvedFolderTabs';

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
  const [storeQuery, setStoreQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<'All' | 'New territories'>('New territories');
  const [mapExpanded, setMapExpanded] = useState(false);

  useEffect(() => {
    if (open) {
      setTab(fulfillmentMode);
      setDraftAddressId(selectedAddressId);
      setDraftStoreId(selectedStoreId);
      setMapExpanded(false);
    }
  }, [open, fulfillmentMode, selectedAddressId, selectedStoreId]);

  const filteredStores = PICKUP_STORES.filter((store) => {
    const matchRegion = regionFilter === 'All' || store.region === regionFilter;
    const matchQuery =
      !storeQuery.trim() ||
      store.name.toLowerCase().includes(storeQuery.toLowerCase()) ||
      store.address.toLowerCase().includes(storeQuery.toLowerCase());
    return matchRegion && matchQuery;
  });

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
        <div className="p-4 pt-3 space-y-2.5">
          {/* Interactive Expandable Map Preview (Figma 5832:128512) */}
          <div
            className={`relative w-full rounded-[12px] overflow-hidden border border-[#EAEAEA] transition-[height] duration-300 ease-out ${
              mapExpanded ? 'h-[310px]' : 'h-[168px]'
            }`}
          >
            <img
              src={ASSETS.mapImage}
              alt="Store locations map"
              className="w-full h-full object-cover"
            />
            {/* Wellcome brand map pins matching 5832:128512 */}
            <div className="absolute top-3 left-[28%] bg-[#E40032] text-white text-[10px] font-bold px-2 py-1 rounded-[6px] shadow-md">
              惠康 wellcome
            </div>
            <div className="absolute top-[42%] left-[52%] bg-[#E40032] text-white text-[10px] font-bold px-2 py-1 rounded-[6px] shadow-md">
              惠康 wellcome
            </div>
            <div className="absolute top-[46%] right-[16%] bg-[#1A1A1A] text-white text-[9px] font-bold px-1.5 py-1 rounded-[6px] shadow-md">
              MARKET PLACE
            </div>
          </div>

          {/* Expand / Collapse Map Chevron Handle above Search Bar (Figma 5832:128512) */}
          <button
            type="button"
            onClick={() => setMapExpanded((v) => !v)}
            aria-label={mapExpanded ? 'Collapse map' : 'Expand map'}
            className="w-full h-[24px] -my-[2px] flex items-center justify-center rounded-[6px] active:bg-[#F5F5F5] transition-colors"
          >
            <img
              src={ICONS.chevronDown}
              alt=""
              className={`w-[20px] h-[20px] object-contain opacity-70 transition-transform duration-300 ${
                mapExpanded ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* Search input with Figma icons */}
          <div className="flex items-center gap-2">
            <div className="flex-1 h-[38px] rounded-[8px] border border-[#E0E0E0] px-2.5 flex items-center gap-2 bg-white">
              <img src={ICONS.search} alt="" className="w-[16px] h-[16px] object-contain shrink-0" />
              <input
                type="text"
                value={storeQuery}
                onChange={(e) => setStoreQuery(e.target.value)}
                placeholder="Enter address/ building"
                className="flex-1 text-[13px] text-[#1A1A1A] placeholder:text-[#858585] outline-none bg-transparent"
              />
              <img src={ICONS.qrScan} alt="" className="w-[20px] h-[20px] object-contain shrink-0" />
            </div>
            <button
              type="button"
              onClick={() => showToast('Located nearest Wellcome store')}
              aria-label="Locate nearest store"
              className="w-[38px] h-[38px] rounded-[8px] border border-[#E0E0E0] flex items-center justify-center bg-white active:bg-[#F5F5F5]"
            >
              <img src={ICONS.crosshair} alt="" className="w-[20px] h-[20px] object-contain" />
            </button>
          </div>

          {/* Region filter chips */}
          <div className="flex items-center justify-between pt-0.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setRegionFilter((r) =>
                    r === 'New territories' ? 'All' : 'New territories'
                  )
                }
                className={`h-[30px] px-3 rounded-full text-[12px] font-medium inline-flex items-center gap-1 border ${
                  regionFilter === 'New territories'
                    ? 'border-[#E40032] text-[#E40032] bg-[#FFF6F5]'
                    : 'border-[#E0E0E0] text-[#3D3D3D] bg-[#F7F7F7]'
                }`}
              >
                {regionFilter === 'New territories' ? 'New territories' : 'All regions'}
                <img src={ICONS.chevronDown} alt="" className="w-[14px] h-[14px] object-contain" />
              </button>
              <span className="h-[30px] px-3 rounded-full text-[12px] text-[#3D3D3D] bg-[#F5F5F5] inline-flex items-center gap-1">
                District
                <img src={ICONS.chevronDown} alt="" className="w-[14px] h-[14px] object-contain" />
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setRegionFilter('All');
                setStoreQuery('');
              }}
              className="text-[12px] font-semibold text-[#E40032] underline"
            >
              Reset
            </button>
          </div>

          {/* Store list */}
          <div className="space-y-2.5">
            {filteredStores.map((store) => {
              const active = draftStoreId === store.id;
              return (
                <div
                  key={store.id}
                  onClick={() => setDraftStoreId(store.id)}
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
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[15px] font-bold text-[#1A1A1A]">{store.name}</p>
                      <span className="text-[12px] text-[#858585]">{store.distance}</span>
                    </div>
                    <p className="text-[12px] text-[#3D3D3D] mt-1 leading-[17px]">
                      {store.address}
                    </p>
                  </div>

                  <img
                    src={ICONS.chevronRight}
                    alt=""
                    className="w-[16px] h-[16px] object-contain shrink-0 opacity-60"
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </BottomSheetDrawer>
  );
};
