import React, { createContext, useContext, useMemo } from 'react';
import type {
  AppLang,
  AppTheme,
  BrandId,
  DesignVariant,
  MpAddButtonStyle,
} from '../../types';
import { computeAppTheme, useAppStore } from '../../store/useAppStore';

export type CompareAxis = 'variant' | 'brand' | 'btn-style';

export interface ViewportOverride {
  brand: BrandId;
  variant: DesignVariant;
  lang?: AppLang;
  mpAddBtnStyle?: MpAddButtonStyle;
  slot?: 'single' | 'left' | 'right';
  isFramed?: boolean;
}

export interface EffectiveViewportState {
  brand: BrandId;
  variant: DesignVariant;
  lang: AppLang;
  appTheme: AppTheme;
  mpAddBtnStyle: MpAddButtonStyle;
  slot: 'single' | 'left' | 'right';
  isSplitViewport: boolean;
  isFramed: boolean;
}

export const ViewportContext = createContext<ViewportOverride | null>(null);

export interface ViewportProviderProps {
  value: ViewportOverride | null;
  children: React.ReactNode;
}

export const ViewportProvider: React.FC<ViewportProviderProps> = ({
  value,
  children,
}) => {
  const memoized = useMemo<ViewportOverride | null>(() => {
    if (!value) return null;
    return {
      brand: value.brand,
      variant: value.variant,
      lang: value.lang,
      mpAddBtnStyle: value.mpAddBtnStyle,
      slot: value.slot,
      isFramed: value.isFramed,
    };
  }, [
    value?.brand,
    value?.variant,
    value?.lang,
    value?.mpAddBtnStyle,
    value?.slot,
    value?.isFramed,
  ]);

  return (
    <ViewportContext.Provider value={memoized}>
      {children}
    </ViewportContext.Provider>
  );
};

export function useViewportOverride(): ViewportOverride | null {
  return useContext(ViewportContext);
}

/**
 * Resolves the active phone viewport triplet (`brand`, `variant`, `lang`) by
 * prioritizing the enclosing `ViewportContext` (used in SplitCompareStage)
 * and falling back to the global Zustand store.
 */
export function useEffectiveViewport(): EffectiveViewportState {
  const override = useContext(ViewportContext);
  const storeBrand = useAppStore((s) => s.brand);
  const storeVariant = useAppStore((s) => s.variant);
  const storeLang = useAppStore((s) => s.lang);
  const storeMpAddBtnStyle = useAppStore((s) => s.mpAddBtnStyle);

  const brand = override?.brand ?? storeBrand;
  const variant = override?.variant ?? storeVariant;
  const lang = override?.lang ?? storeLang;
  const appTheme = computeAppTheme(brand, variant, lang);
  const isOpt1 = brand === 'mp' && variant === 'proposal';
  const mpAddBtnStyle: MpAddButtonStyle = isOpt1
    ? (override?.mpAddBtnStyle ?? storeMpAddBtnStyle)
    : 'filled';
  const slot = override?.slot ?? 'single';

  return useMemo(
    () => ({
      brand,
      variant,
      lang,
      appTheme,
      mpAddBtnStyle,
      slot,
      isSplitViewport: slot === 'left' || slot === 'right',
      isFramed: Boolean(override?.isFramed),
    }),
    [brand, variant, lang, appTheme, mpAddBtnStyle, slot, override?.isFramed]
  );
}
