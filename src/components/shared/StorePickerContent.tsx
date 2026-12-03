import React, { useState } from 'react';
import { ASSETS, ICONS, PICKUP_STORES } from '../../data/catalog';
import { useAppStore } from '../../store/useAppStore';

interface StorePickerContentProps {
  selectedStoreId: string;
  onSelectStore: (storeId: string) => void;
}

/**
 * Shared Store Picker body (Figma 5832:128512):
 * - Expandable map with Wellcome / Market Place pins
 * - Expand / collapse chevron handle above search bar
 * - Address / building search bar with Figma icons + GPS crosshair
 * - Region filter chips + selectable store list
 * Reused in BOTH FulfillmentSheet (Click & Collect tab) and InStorePage (store-only picker drawer).
 */
export const StorePickerContent: React.FC<StorePickerContentProps> = ({
  selectedStoreId,
  onSelectStore,
}) => {
  const showToast = useAppStore((s) => s.showToast);
  const [storeQuery, setStoreQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<'All' | 'New territories'>('New territories');
  const [mapExpanded, setMapExpanded] = useState(false);

  const filteredStores = PICKUP_STORES.filter((store) => {
    const matchRegion = regionFilter === 'All' || store.region === regionFilter;
    const matchQuery =
      !storeQuery.trim() ||
      store.name.toLowerCase().includes(storeQuery.toLowerCase()) ||
      store.address.toLowerCase().includes(storeQuery.toLowerCase());
    return matchRegion && matchQuery;
  });

  return (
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
        <div className="absolute top-3 left-[24%] bg-[#E40032] text-white text-[10px] font-bold px-2 py-1 rounded-[6px] shadow-md">
          惠康 wellcome
        </div>
        <div className="absolute top-[40%] left-[36%] bg-[#E40032] text-white text-[10px] font-bold px-2 py-1 rounded-[6px] shadow-md">
          惠康 wellcome
        </div>
        <div className="absolute top-[60%] right-[12%] bg-[#1A1A1A] text-white text-[9px] font-bold px-1.5 py-1 rounded-[6px] shadow-md">
          MARKET PLACE
        </div>
      </div>

      {/* Expand / Collapse Map Chevron Handle above Search Bar */}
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
              setRegionFilter((r) => (r === 'New territories' ? 'All' : 'New territories'))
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
          const active = selectedStoreId === store.id;
          return (
            <div
              key={store.id}
              onClick={() => onSelectStore(store.id)}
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
  );
};
