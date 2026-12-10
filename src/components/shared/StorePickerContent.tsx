import React, { useEffect, useRef, useState } from 'react';
import { ASSETS, PICKUP_STORES } from '../../data/catalog';
import { useAppStore } from '../../store/useAppStore';
import { useEffectiveViewport } from '../director/ViewportContext';
import { tc } from '../../i18n/mpTc';
import { BrandIcon } from './BrandIcon';
import { FilterPill } from './FilterPill';

interface StorePickerContentProps {
  selectedStoreId: string;
  onSelectStore: (storeId: string) => void;
  fillHeight?: boolean;
}

/**
 * Shared Store Picker body (Figma `5832:128512` & `Delivery or pickup? - onscroll`):
 * - Pure `#FFFFFF` store cards with `1px` brand primary border highlight when selected
 * - `16px/24px Bold` `font-heading` store titles (`Lora` on MP)
 * - `<FilterPill />` region filter capsules (`rounded-full` across WE & MP, `#0F3655` bg + `#DDB97D` gold text on MP New)
 * - Automatic smooth map collapse when scrolling the store list downward `> 24px`
 */
export const StorePickerContent: React.FC<StorePickerContentProps> = ({
  selectedStoreId,
  onSelectStore,
  fillHeight = false,
}) => {
  const showToast = useAppStore((s) => s.showToast);
  const navigate = useAppStore((s) => s.navigate);
  const selectedAddressId = useAppStore((s) => s.selectedAddressId);
  const setFulfillment = useAppStore((s) => s.setFulfillment);
  const closeFulfillmentSheet = useAppStore((s) => s.closeFulfillmentSheet);
  const { brand, lang } = useEffectiveViewport();
  const isMp = brand === 'mp';
  const isTc = lang === 'tc';

  const rootRef = useRef<HTMLDivElement | null>(null);
  const [storeQuery, setStoreQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<'All' | 'New territories'>(
    'New territories'
  );
  const [mapState, setMapState] = useState<'default' | 'expanded' | 'collapsed'>(
    'default'
  );

  // Listen to outer BottomSheetDrawer scroll container as well as inner store list scroll
  useEffect(() => {
    const scrollParent = rootRef.current?.closest('.overflow-y-auto');
    if (!scrollParent) return;

    const handleParentScroll = () => {
      if (scrollParent.scrollTop > 24) {
        setMapState((prev) => (prev !== 'collapsed' ? 'collapsed' : prev));
      }
    };

    scrollParent.addEventListener('scroll', handleParentScroll, { passive: true });
    return () => {
      scrollParent.removeEventListener('scroll', handleParentScroll);
    };
  }, []);

  const handleListScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (e.currentTarget.scrollTop > 24 && mapState !== 'collapsed') {
      setMapState('collapsed');
    }
  };

  const filteredStores = PICKUP_STORES.filter((store) => {
    const matchRegion = regionFilter === 'All' || store.region === regionFilter;
    const matchQuery =
      !storeQuery.trim() ||
      store.name.toLowerCase().includes(storeQuery.toLowerCase()) ||
      store.address.toLowerCase().includes(storeQuery.toLowerCase());
    return matchRegion && matchQuery;
  });

  const mapHeightClass =
    mapState === 'expanded'
      ? 'h-[310px] opacity-100 border border-[var(--color-border-subtle)]'
      : mapState === 'collapsed'
        ? 'h-0 opacity-0 border-0 pointer-events-none'
        : 'h-[168px] opacity-100 border border-[var(--color-border-subtle)]';

  const handleToggleMap = () => {
    setMapState((prev) =>
      prev === 'collapsed'
        ? 'default'
        : prev === 'default'
          ? 'expanded'
          : 'default'
    );
  };

  return (
    <div
      ref={rootRef}
      className={
        fillHeight
          ? 'h-full flex flex-col overflow-hidden p-4 pt-3 gap-2.5'
          : 'p-4 pt-3 space-y-2.5'
      }
    >
      {/* Interactive Expandable / Auto-Collapsible Map Preview */}
      <div
        className={`relative w-full shrink-0 rounded-lg-token overflow-hidden transition-all duration-300 ease-out ${mapHeightClass}`}
      >
        <img
          src={ASSETS.mapImage}
          alt="Store locations map"
          className="w-full h-full object-cover"
        />
        <div className="absolute top-3 left-[24%] bg-brand text-on-brand text-[10px] font-bold px-2 py-1 rounded-sm-token shadow-md">
          {isMp ? 'MARKET PLACE' : '惠康 wellcome'}
        </div>
        <div className="absolute top-[40%] left-[36%] bg-brand text-on-brand text-[10px] font-bold px-2 py-1 rounded-sm-token shadow-md">
          {isMp ? 'MARKET PLACE' : '惠康 wellcome'}
        </div>
        <div className="absolute top-[60%] right-[12%] bg-[#1A1A1A] text-white text-[9px] font-bold px-1.5 py-1 rounded-sm-token shadow-md">
          {isMp ? '3hreesixty' : 'MARKET PLACE'}
        </div>
      </div>

      {/* Expand / Collapse Map Chevron Handle */}
      <button
        type="button"
        onClick={handleToggleMap}
        aria-label={
          mapState === 'expanded'
            ? 'Collapse map'
            : mapState === 'collapsed'
              ? 'Show map'
              : 'Expand map'
        }
        className="w-full h-[24px] -my-[2px] shrink-0 flex items-center justify-center rounded-sm-token text-[var(--color-icon-secondary)] active:bg-subtle transition-colors"
      >
        <BrandIcon
          name={mapState === 'expanded' ? 'chevron-up' : 'chevron-down'}
          size={18}
          className="opacity-75 transition-transform duration-300"
        />
      </button>

      {/* Search input with dual-brand icons */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="flex-1 h-[38px] rounded-input border border-[var(--color-border-default)] px-2.5 flex items-center gap-2 bg-card">
          <BrandIcon
            name="search"
            size={16}
            className="text-[var(--color-icon-secondary)]"
          />
          <input
            type="text"
            value={storeQuery}
            onChange={(e) => setStoreQuery(e.target.value)}
            placeholder={
              isTc ? '輸入地址或大廈名稱' : 'Enter address/ building'
            }
            className="flex-1 text-[13px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-placeholder)] outline-none bg-transparent"
          />
          <BrandIcon
            name="qr-scan"
            size={20}
            className="text-[var(--color-icon-default)]"
          />
        </div>
        <button
          type="button"
          onClick={() =>
            showToast(
              isMp
                ? isTc
                  ? '已定位最近的 Market Place 分店'
                  : 'Located nearest Market Place store'
                : isTc
                  ? '已定位最近的惠康分店'
                  : 'Located nearest Wellcome store'
            )
          }
          aria-label="Locate nearest store"
          className="w-[38px] h-[38px] rounded-input border border-[var(--color-border-default)] flex items-center justify-center bg-card text-[var(--color-icon-primary)] active:bg-subtle"
        >
          <BrandIcon name="crosshair" size={20} />
        </button>
      </div>

      {/* Region filter pills (rounded-full across WE & MP via <FilterPill />) */}
      <div className="flex items-center justify-between pt-0.5 gap-2 shrink-0">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <FilterPill
            size="md"
            selected={regionFilter === 'New territories'}
            showDropdownChevron
            onClick={() =>
              setRegionFilter((r) =>
                r === 'New territories' ? 'All' : 'New territories'
              )
            }
          >
            {regionFilter === 'New territories'
              ? isTc
                ? '新界'
                : 'New territories'
              : isTc
                ? '全部地區'
                : 'All regions'}
          </FilterPill>

          <FilterPill
            size="md"
            selected={false}
            showDropdownChevron
            onClick={() =>
              showToast(
                isTc ? '示範模式下已顯示所有分區' : 'All districts shown in demo'
              )
            }
          >
            {isTc ? '地區' : 'District'}
          </FilterPill>
        </div>

        <button
          type="button"
          onClick={() => {
            setRegionFilter('All');
            setStoreQuery('');
          }}
          className="text-[12px] font-semibold text-brand underline shrink-0"
        >
          {isTc ? '重設' : 'Reset'}
        </button>
      </div>

      {/* Store list (scroll > 24px smoothly collapses top map) */}
      <div
        onScroll={handleListScroll}
        className={
          fillHeight
            ? 'flex-1 min-h-0 space-y-2.5 overflow-y-auto no-scrollbar'
            : `space-y-2.5 overflow-y-auto no-scrollbar transition-[max-height] duration-300 ${
                mapState === 'collapsed' ? 'max-h-[460px]' : 'max-h-[296px]'
              }`
        }
      >
        {filteredStores.map((store) => {
          const active = selectedStoreId === store.id;
          return (
            <div
              key={store.id}
              onClick={() => onSelectStore(store.id)}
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
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[16px] leading-[24px] font-bold font-heading text-[var(--color-text-primary)] line-clamp-2">
                    {tc(store.name, isTc)}
                  </p>
                  <span className="text-[12px] text-[var(--color-text-placeholder)] shrink-0 pt-[3px]">
                    {tc(store.distance, isTc)}
                  </span>
                </div>
                <p className="text-[12px] text-[var(--color-text-secondary)] mt-1 leading-[17px]">
                  {tc(store.address, isTc)}
                </p>
              </div>

              <button
                type="button"
                aria-label="Open store details"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectStore(store.id);
                  setFulfillment('click_and_collect', selectedAddressId, store.id);
                  closeFulfillmentSheet();
                  navigate('in-store');
                }}
                className="w-[32px] h-[32px] -mr-1.5 flex items-center justify-center shrink-0 text-[var(--color-icon-secondary)] opacity-65 active:opacity-100"
              >
                <BrandIcon name="chevron-right" size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
