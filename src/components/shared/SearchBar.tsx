import React, { useState } from 'react';
import { useEffectiveViewport } from '../director/ViewportContext';
import { tc } from '../../i18n/mpTc';
import { BrandIcon } from './BrandIcon';
import { PromoTag } from './PromoTag';

export type SearchBarState = 'default' | 'filled' | 'activate';

export interface SearchBarProps {
  state?: SearchBarState;
  size?: 'md' | 'lg';
  borderless?: boolean;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  promoTag?: string;
  showScanIcon?: boolean;
  showSearchButton?: boolean;
  searchButtonLabel?: string;
  autoFocus?: boolean;
  inputAriaLabel?: string;
  onChange?: (value: string) => void;
  onSubmit?: (value: string) => void;
  onClear?: () => void;
  onScanClick?: () => void;
  onClick?: () => void;
  className?: string;
}

/**
 * 1:1 Figma `◉ Search Bar` (`257:14808`) three-state standard component:
 * - `default`: `36px` (`md`) or `40px` (`lg`), white fill, optional `1px #E0E0E0` border, `var(--radius-button)`,
 *   left `16px #858585` search icon + `#858585` placeholder + optional `promoTag` + optional `qr-scan` + embedded `Search` button.
 * - `filled` (`257:14790`): Strictly restrained — ONLY `[16px #858585 search icon] + [14px #1A1A1A keyword text]`;
 *   zero `×` clear button, zero `qr-scan` icon, zero `Search` button. Clicking triggers `onClick` to enter `activate`.
 * - `activate` (`546:75845`): Left `16px` search icon + live `<input>` + `16px` solid gray `×` clear circle when non-empty
 *   (no `qr-scan` icon) + embedded `Search` submit button.
 */
export const SearchBar: React.FC<SearchBarProps> = ({
  state = 'default',
  size = 'md',
  borderless = false,
  value: controlledValue,
  defaultValue = '',
  placeholder = 'Search products',
  promoTag,
  showScanIcon,
  showSearchButton = true,
  searchButtonLabel = 'Search',
  autoFocus = false,
  inputAriaLabel,
  onChange,
  onSubmit,
  onClear,
  onScanClick,
  onClick,
  className = '',
}) => {
  const { brand, lang } = useEffectiveViewport();
  const isMp = brand === 'mp';
  const isTc = lang === 'tc';

  const [internalValue, setInternalValue] = useState(defaultValue);
  const currentValue = controlledValue !== undefined ? controlledValue : internalValue;

  const heightCls = size === 'lg' ? 'h-[40px]' : 'h-[36px]';
  const borderCls = borderless
    ? 'border border-transparent'
    : 'border border-[#E0E0E0]';

  const searchBtnBg = isMp ? '#F3F8F5' : '#FFF0F2';
  const searchBtnColor = isMp ? 'var(--color-brand-primary)' : '#E40032';
  const searchBtnRadius = isMp ? 'rounded-none' : 'rounded-[6px]';
  const searchBtnHeight = size === 'lg' ? 'h-[32px]' : 'h-[28px]';

  const updateValue = (next: string) => {
    if (controlledValue === undefined) {
      setInternalValue(next);
    }
    onChange?.(next);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    updateValue('');
    onClear?.();
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (onSubmit) {
      onSubmit(currentValue);
    } else {
      onClick?.();
    }
  };

  // State: filled (completed) — strictly [search icon + keyword text], zero clear / scan / Search buttons
  if (state === 'filled') {
    const displayText = currentValue.trim()
      ? currentValue
      : tc(placeholder, isTc);

    return (
      <button
        type="button"
        onClick={onClick}
        className={`w-full ${heightCls} bg-white ${borderCls} rounded-btn px-[12px] flex items-center gap-[8px] text-left min-w-0 active:opacity-85 transition-opacity ${className}`}
      >
        <BrandIcon
          name="search"
          size={16}
          color="#858585"
          className="shrink-0"
        />
        <span
          className={`flex-1 min-w-0 text-[14px] leading-[20px] truncate ${
            currentValue.trim() ? 'text-[#1A1A1A]' : 'text-[#858585]'
          }`}
        >
          {displayText}
        </span>
      </button>
    );
  }

  // State: activate (editing) — input + 16px solid gray × clear when non-empty (no scan icon) + Search button
  if (state === 'activate') {
    return (
      <form
        onSubmit={handleSubmit}
        className={`w-full ${heightCls} bg-white ${borderCls} rounded-btn flex items-center overflow-hidden min-w-0 ${className}`}
      >
        <div className="flex-1 h-full flex items-center gap-[8px] pl-[12px] pr-[6px] min-w-0">
          <BrandIcon
            name="search"
            size={16}
            color="#858585"
            className="shrink-0"
          />
          <input
            type="text"
            value={currentValue}
            autoFocus={autoFocus}
            onChange={(e) => updateValue(e.target.value)}
            placeholder={tc(placeholder, isTc)}
            aria-label={inputAriaLabel ?? tc(placeholder, isTc)}
            className="flex-1 min-w-0 bg-transparent text-[14px] leading-[20px] text-[#1A1A1A] placeholder:text-[#858585] outline-none"
          />
          {currentValue.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              aria-label={isTc ? '清除搜尋內容' : 'Clear search'}
              className="w-[16px] h-[16px] rounded-full bg-[#BDBDBD] text-white flex items-center justify-center shrink-0 active:opacity-75"
            >
              <BrandIcon name="close" size={9} color="#FFFFFF" />
            </button>
          )}
        </div>

        {showSearchButton && (
          <div className="h-full flex items-center shrink-0 pr-[4px]">
            <button
              type="submit"
              className={`${searchBtnHeight} px-[10px] ${searchBtnRadius} text-[12px] leading-[16px] font-semibold inline-flex items-center justify-center whitespace-nowrap active:opacity-80`}
              style={{
                backgroundColor: searchBtnBg,
                color: searchBtnColor,
              }}
            >
              {tc(searchButtonLabel, isTc)}
            </button>
          </div>
        )}
      </form>
    );
  }

  // State: default — placeholder + optional promoTag + optional qr-scan (WE default on, MP default off) + Search button
  const resolvedShowScan = showScanIcon ?? !isMp;

  return (
    <div
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={`w-full ${heightCls} bg-white ${borderCls} rounded-btn flex items-center overflow-hidden min-w-0 ${
        onClick ? 'cursor-pointer active:opacity-90' : ''
      } ${className}`}
    >
      <div className="flex-1 h-full flex items-center gap-[8px] pl-[12px] pr-[6px] min-w-0">
        <BrandIcon
          name="search"
          size={16}
          color="#858585"
          className="shrink-0"
        />
        <span className="text-[14px] leading-[20px] text-[#858585] truncate min-w-0 flex-1 text-left">
          {tc(placeholder, isTc)}
        </span>
        {promoTag && <PromoTag label={promoTag} className="shrink-0" />}
        {resolvedShowScan && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onScanClick?.();
            }}
            aria-label={isTc ? '掃描條碼' : 'Scan barcode'}
            className="w-[24px] h-[24px] flex items-center justify-center shrink-0 active:opacity-70"
          >
            <BrandIcon name="qr-scan" size={18} color="#3D3D3D" />
          </button>
        )}
      </div>

      {showSearchButton && (
        <div className="h-full flex items-center shrink-0 pr-[4px]">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleSubmit();
            }}
            className={`${searchBtnHeight} px-[10px] ${searchBtnRadius} text-[12px] leading-[16px] font-semibold inline-flex items-center justify-center whitespace-nowrap active:opacity-80`}
            style={{
              backgroundColor: searchBtnBg,
              color: searchBtnColor,
            }}
          >
            {tc(searchButtonLabel, isTc)}
          </button>
        </div>
      )}
    </div>
  );
};
