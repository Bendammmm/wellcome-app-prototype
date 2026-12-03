import React, { useState } from 'react';
import { ASSETS, PICKUP_STORES } from '../../data/catalog';
import { useAppStore } from '../../store/useAppStore';
import { useEffectiveViewport } from '../director/ViewportContext';
import { BrandIcon } from './BrandIcon';

interface StorePickerContentProps {
  selectedStoreId: string;
  onSelectStore: (storeId: string) => void;
}

/**
 * Shared Store Picker body (Figma 5832:128512) — fully tokenized for WE & MP:
 * - Expandable map with brand-aware store pins
 * - Expand / collapse chevron handle above search bar
 * - Address / building search bar with <BrandIcon /> + GPS crosshair
 * - Region filter chips + selectable store list
 */
export const StorePickerContent: React.FC<StorePickerContentProps> = ({
  selectedStoreId,
  onSelectStore,
}) => {
  const showToast = useAppStore((s) => s.showToast);
  const { brand } = useEffectiveViewport();
  const isMp = brand === 'mp';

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
      {/* Interactive Expandable Map Preview */}
      <div
        className={`relative w-full rounded-lg-token overflow-hidden border border-[var(--color-border-subtle)] transition-[height] duration-300 ease-out ${
          mapExpanded ? 'h-[310px]' : 'h-[168px]'
        }`}
      >
        <img
          src={ASSETS.mapImage}
          alt="Store locations map"
          className="w-full h-full object-cover"
        />
        <div
          className="absolute top-3 left-[24%] bg-brand text-on-brand text-[10px] font-bold px-2 py-1 rounded-sm-token shadow-md"
        >
          {isMp ? 'MARKET PLACE' : '惠康 wellcome'}
        </div>
        <div
          className="absolute top-[40%] left-[36%] bg-brand text-on-brand text-[10px] font-bold px-2 py-1 rounded-sm-token shadow-md"
        >
          {isMp ? 'MARKET PLACE' : '惠康 wellcome'}
        </div>
        <div className="absolute top-[60%] right-[12%] bg-[#1A1A1A] text-white text-[9px] font-bold px-1.5 py-1 rounded-sm-token shadow-md">
          {isMp ? '3hreesixty' : 'MARKET PLACE'}
        </div>
      </div>

      {/* Expand / Collapse Map Chevron Handle */}
      <button
        type="button"
        onClick={() => setMapExpanded((v) => !v)}
        aria-label={mapExpanded ? 'Collapse map' : 'Expand map'}
        className="w-full h-[24px] -my-[2px] flex items-center justify-center rounded-sm-token text-[var(--color-icon-secondary)] active:bg-subtle transition-colors"
      >
        <BrandIcon
          name="chevron-down"
          size={18}
          className={`opacity-75 transition-transform duration-300 ${
            mapExpanded ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Search input with dual-brand icons */}
      <div className="flex items-center gap-2">
        <div className="flex-1 h-[38px] rounded-input border border-[var(--color-border-default)] px-2.5 flex items-center gap-2 bg-card">
          <BrandIcon name="search" size={16} className="text-[var(--color-icon-secondary)]" />
          <input
            type="text"
            value={storeQuery}
            onChange={(e) => setStoreQuery(e.target.value)}
            placeholder="Enter address/ building"
            className="flex-1 text-[13px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-placeholder)] outline-none bg-transparent"
          />
          <BrandIcon name="qr-scan" size={20} className="text-[var(--color-icon-default)]" />
        </div>
        <button
          type="button"
          onClick={() =>
            showToast(
              isMp ? 'Located nearest Market Place store' : 'Located nearest Wellcome store'
            )
          }
          aria-label="Locate nearest store"
          className="w-[38px] h-[38px] rounded-input border border-[var(--color-border-default)] flex items-center justify-center bg-card text-[var(--color-icon-primary)] active:bg-subtle"
        >
          <BrandIcon name="crosshair" size={20} />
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
            className={`h-[30px] px-3 text-[12px] font-medium inline-flex items-center gap-1 border transition-colors ${
              isMp ? 'rounded-none' : 'rounded-full'
            }`}
            style={
              regionFilter === 'New territories'
                ? {
                    borderColor: 'var(--color-brand-primary)',
                    color: 'var(--color-brand-primary)',
                    backgroundColor: 'var(--color-brand-50)',
                  }
                : {
                    borderColor: 'var(--color-border-default)',
                    color: 'var(--color-text-secondary)',
                    backgroundColor: 'var(--color-surface-subtle)',
                  }
            }
          >
            {regionFilter === 'New territories' ? 'New territories' : 'All regions'}
            <BrandIcon name="chevron-down" size={14} />
          </button>
          <span
            className={`h-[30px] px-3 text-[12px] text-[var(--color-text-secondary)] bg-subtle inline-flex items-center gap-1 ${
              isMp ? 'rounded-none border border-[var(--color-border-subtle)]' : 'rounded-full'
            }`}
          >
            District
            <BrandIcon name="chevron-down" size={14} />
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            setRegionFilter('All');
            setStoreQuery('');
          }}
          className="text-[12px] font-semibold text-brand underline"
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
              className="rounded-lg-token p-3.5 border transition-colors cursor-pointer flex items-center gap-3"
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
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[15px] font-bold text-[var(--color-text-primary)]">
                    {store.name}
                  </p>
                  <span className="text-[12px] text-[var(--color-text-placeholder)]">
                    {store.distance}
                  </span>
                </div>
                <p className="text-[12px] text-[var(--color-text-secondary)] mt-1 leading-[17px]">
                  {store.address}
                </p>
              </div>

              <BrandIcon
                name="chevron-right"
                size={16}
                className="text-[var(--color-icon-secondary)] opacity-65"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};
