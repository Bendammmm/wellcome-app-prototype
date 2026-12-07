import React, { createContext, useContext, useMemo } from 'react';
import type { AppLang, AppTheme, BrandId, DesignVariant } from '../../types';
import { computeAppTheme, useAppStore } from '../../store/useAppStore';

export type CompareAxis = 'variant' | 'brand';

export interface ViewportOverride {
  brand: BrandId;
  variant: DesignVariant;
  lang?: AppLang;
  slot?: 'single' | 'left' | 'right';
  isFramed?: boolean;
}

export interface EffectiveViewportState {
  brand: BrandId;
  variant: DesignVariant;
  lang: AppLang;
  appTheme: AppTheme;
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
      slot: value.slot,
      isFramed: value.isFramed,
    };
  }, [
    value?.brand,
    value?.variant,
    value?.lang,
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

  const brand = override?.brand ?? storeBrand;
  const variant = override?.variant ?? storeVariant;
  const lang = override?.lang ?? storeLang;
  const appTheme = computeAppTheme(brand, variant, lang);
  const slot = override?.slot ?? 'single';

  return useMemo(
    () => ({
      brand,
      variant,
      lang,
      appTheme,
      slot,
      isSplitViewport: slot === 'left' || slot === 'right',
      isFramed: Boolean(override?.isFramed),
    }),
    [brand, variant, lang, appTheme, slot, override?.isFramed]
  );
}
