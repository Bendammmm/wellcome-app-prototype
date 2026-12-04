import React, { useEffect, useRef } from 'react';
import { ArrowUpDown, Columns2, Link2 } from 'lucide-react';
import type { BrandId, DesignVariant, MpAddButtonStyle } from '../../types';
import { computeAppTheme, useAppStore } from '../../store/useAppStore';
import { getThemeTokens } from '../../theme/themeConfig';
import { FulfillmentSheet } from '../shared/FulfillmentSheet';
import { ToastBanner } from '../shared/ToastBanner';
import {
  ViewportProvider,
  type CompareAxis,
  type ViewportOverride,
} from './ViewportContext';

export interface SplitCompareStageProps {
  compareAxis: CompareAxis;
  syncScroll: boolean;
  dockOpen: boolean;
  onChangeCompareAxis: (axis: CompareAxis) => void;
  onToggleSyncScroll: (enabled: boolean) => void;
  renderPhoneContent: (isMp: boolean, canvasBg: string) => React.ReactNode;
}

interface ComparePaneSpec {
  key: 'left' | 'right';
  override: ViewportOverride;
  title: string;
  subtitle: string;
  dotColor: string;
  dotBorder?: string;
  dotRing?: string;
  tokenBadge: string;
}

function buildPaneSpecs(
  compareAxis: CompareAxis,
  brand: BrandId,
  variant: DesignVariant,
  mpAddBtnStyle: MpAddButtonStyle
): [ComparePaneSpec, ComparePaneSpec] {
  if (compareAxis === 'btn-style') {
    return [
      {
        key: 'left',
        override: {
          brand: 'mp',
          variant: 'proposal',
          mpAddBtnStyle: 'outlined',
          slot: 'left',
          isFramed: true,
        },
        title: 'Proposal · Outlined',
        subtitle: '长按钮描边 · 角标填充',
        dotColor: '#FFFFFF',
        dotBorder: '#2B5979',
        tokenBadge: '#2B5979 · Outline',
      },
      {
        key: 'right',
        override: {
          brand: 'mp',
          variant: 'proposal',
          mpAddBtnStyle: 'filled',
          slot: 'right',
          isFramed: true,
        },
        title: 'Proposal · Filled',
        subtitle: '全状态填充',
        dotColor: '#2B5979',
        dotRing: '#DDB97D',
        tokenBadge: '#2B5979 · Filled',
      },
    ];
  }

  if (compareAxis === 'brand') {
    const mpDot = variant === 'baseline' ? '#155D2D' : '#28443C';
    const mpRing = variant === 'proposal' ? '#DDB97D' : undefined;
    return [
      {
        key: 'left',
        override: {
          brand: 'we',
          variant,
          mpAddBtnStyle: 'filled',
          slot: 'left',
          isFramed: true,
        },
        title: 'Wellcome (WE)',
        subtitle: '惠康红 · 8px 圆角规范',
        dotColor: '#E40032',
        tokenBadge: '#E40032 · R8',
      },
      {
        key: 'right',
        override: {
          brand: 'mp',
          variant,
          mpAddBtnStyle: variant === 'proposal' ? mpAddBtnStyle : 'filled',
          slot: 'right',
          isFramed: true,
        },
        title: 'Market Place (MP)',
        subtitle:
          variant === 'baseline'
            ? 'Baseline · 改版前绿黑'
            : mpAddBtnStyle === 'outlined'
              ? 'Proposal · Outlined 描边'
              : 'Proposal · Filled 填充',
        dotColor: mpDot,
        dotRing: mpRing,
        tokenBadge:
          variant === 'baseline' ? '#155D2D · R0' : '#28443C · R0',
      },
    ];
  }

  // Default axis: Baseline vs Proposal
  const isMp = brand === 'mp';
  return [
    {
      key: 'left',
      override: {
        brand,
        variant: 'baseline',
        mpAddBtnStyle: 'filled',
        slot: 'left',
        isFramed: true,
      },
      title: 'Baseline · 改版前',
      subtitle: isMp ? 'Market Place 旧版视觉' : 'Wellcome 基准版本',
      dotColor: isMp ? '#155D2D' : '#E40032',
      tokenBadge: isMp ? '#155D2D · #000' : '#E40032 · Base',
    },
    {
      key: 'right',
      override: {
        brand,
        variant: 'proposal',
        mpAddBtnStyle: isMp ? mpAddBtnStyle : 'filled',
        slot: 'right',
        isFramed: true,
      },
      title: 'Proposal · 本次方案',
      subtitle: isMp
        ? mpAddBtnStyle === 'outlined'
          ? 'Market Place 新版 · Outlined'
          : 'Market Place 新版 · Filled'
        : 'Wellcome 升级方案',
      dotColor: isMp ? '#28443C' : '#E40032',
      dotRing: isMp ? '#DDB97D' : undefined,
      tokenBadge: isMp ? '#28443C · #DDB97D' : '#E40032 · New',
    },
  ];
}

export const SplitCompareStage: React.FC<SplitCompareStageProps> = ({
  compareAxis,
  syncScroll,
  dockOpen,
  onChangeCompareAxis,
  onToggleSyncScroll,
  renderPhoneContent,
}) => {
  const brand = useAppStore((s) => s.brand);
  const variant = useAppStore((s) => s.variant);
  const lang = useAppStore((s) => s.lang);
  const mpAddBtnStyle = useAppStore((s) => s.mpAddBtnStyle);
  const activePage = useAppStore((s) => s.activePage);
  const activeProductId = useAppStore((s) => s.activeProductId);
  const fulfillmentSheetOpen = useAppStore((s) => s.fulfillmentSheetOpen);

  const leftScrollerRef = useRef<HTMLDivElement | null>(null);
  const rightScrollerRef = useRef<HTMLDivElement | null>(null);
  const scrollSyncSourceRef = useRef<'left' | 'right' | null>(null);
  const scrollSyncRafRef = useRef<number | null>(null);

  // Reset both phone scroll positions cleanly when route or PDP product changes
  useEffect(() => {
    if (leftScrollerRef.current) leftScrollerRef.current.scrollTop = 0;
    if (rightScrollerRef.current) rightScrollerRef.current.scrollTop = 0;
  }, [activePage, activeProductId]);

  // Defensive cleanup: dual BottomSheetDrawer instances both lock body.style.overflow;
  // ensure body overflow is restored once the sheet finishes closing.
  useEffect(() => {
    if (fulfillmentSheetOpen) return;
    const timer = window.setTimeout(() => {
      if (document.body.style.overflow === 'hidden') {
        document.body.style.overflow = '';
      }
    }, 340);
    return () => window.clearTimeout(timer);
  }, [fulfillmentSheetOpen]);

  useEffect(() => {
    return () => {
      if (scrollSyncRafRef.current !== null) {
        window.cancelAnimationFrame(scrollSyncRafRef.current);
      }
    };
  }, []);

  const handlePaneScroll = (source: 'left' | 'right') => {
    if (!syncScroll) return;
    if (scrollSyncSourceRef.current && scrollSyncSourceRef.current !== source) {
      return;
    }
    const srcEl = source === 'left' ? leftScrollerRef.current : rightScrollerRef.current;
    const dstEl = source === 'left' ? rightScrollerRef.current : leftScrollerRef.current;
    if (!srcEl || !dstEl) return;

    scrollSyncSourceRef.current = source;
    if (Math.abs(dstEl.scrollTop - srcEl.scrollTop) > 1) {
      dstEl.scrollTop = srcEl.scrollTop;
    }

    if (scrollSyncRafRef.current !== null) {
      window.cancelAnimationFrame(scrollSyncRafRef.current);
    }
    scrollSyncRafRef.current = window.requestAnimationFrame(() => {
      scrollSyncSourceRef.current = null;
      scrollSyncRafRef.current = null;
    });
  };

  const [leftPane, rightPane] = buildPaneSpecs(
    compareAxis,
    brand,
    variant,
    mpAddBtnStyle
  );

  const panes = [
    { spec: leftPane, ref: leftScrollerRef },
    { spec: rightPane, ref: rightScrollerRef },
  ];

  return (
    <div
      className={`split-compare-stage w-full min-h-dvh flex flex-col items-center justify-center py-4 px-5 transition-[padding] duration-200 ${
        dockOpen ? 'lg:pl-[292px]' : 'lg:pl-5'
      }`}
    >
      {/* Compact Stage Header Bar */}
      <div className="mb-3 flex flex-wrap items-center justify-center gap-2 text-[11.5px]">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/85 backdrop-blur-md border border-black/[0.07] shadow-[0_2px_10px_rgba(0,0,0,0.05)] text-[#1A1A1A] font-semibold">
          <Columns2 className="w-3.5 h-3.5 text-[#28443C]" />
          <span>
            {compareAxis === 'brand'
              ? '双品牌换肤同屏对比'
              : compareAxis === 'btn-style'
                ? '加购按钮双态同屏对比'
                : '新旧方案同屏对比'}
          </span>
          <span className="text-black/25">·</span>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#666666]">
            <Link2 className="w-3 h-3" />
            路由与购物车实时联动
          </span>
        </div>

        <div className="inline-flex items-center p-0.5 rounded-full bg-white/80 border border-black/[0.07] shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
          <button
            type="button"
            onClick={() => onChangeCompareAxis('variant')}
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
              compareAxis === 'variant'
                ? 'bg-[#12141A] text-white'
                : 'text-[#666666] hover:text-[#1A1A1A]'
            }`}
          >
            Baseline vs Proposal
          </button>
          <button
            type="button"
            onClick={() => onChangeCompareAxis('brand')}
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
              compareAxis === 'brand'
                ? 'bg-[#12141A] text-white'
                : 'text-[#666666] hover:text-[#1A1A1A]'
            }`}
          >
            WE vs MP
          </button>
          {(brand === 'mp' || compareAxis === 'btn-style') && (
            <button
              type="button"
              onClick={() => onChangeCompareAxis('btn-style')}
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                compareAxis === 'btn-style'
                  ? 'bg-[#12141A] text-white'
                  : 'text-[#666666] hover:text-[#1A1A1A]'
              }`}
            >
              Outlined vs Filled
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => onToggleSyncScroll(!syncScroll)}
          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors inline-flex items-center gap-1 cursor-pointer ${
            syncScroll
              ? 'bg-[#12141A] text-white border-[#12141A]'
              : 'bg-white/80 text-[#666666] border-black/[0.08] hover:text-[#1A1A1A]'
          }`}
        >
          <ArrowUpDown className="w-3 h-3" />
          {syncScroll ? '同步滚动' : '独立滚动'}
        </button>
      </div>

      {/* Dual 393px Side-by-Side Phones */}
      <div className="split-compare-grid w-full overflow-x-auto no-scrollbar flex justify-center">
        <div className="inline-flex items-start gap-[28px] px-2 pb-1">
          {panes.map(({ spec, ref }) => {
            const paneBrand = spec.override.brand;
            const paneVariant = spec.override.variant;
            const paneTheme = computeAppTheme(paneBrand, paneVariant, lang);
            const paneTokens = getThemeTokens(paneBrand, paneVariant, lang);

            return (
              <div
                key={spec.key}
                className="flex flex-col items-center shrink-0 w-[393px]"
              >
                {/* Floating Device Label Capsule */}
                <div className="w-full mb-2 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-black/[0.07] shadow-[0_3px_12px_rgba(0,0,0,0.06)] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{
                        backgroundColor: spec.dotColor,
                        border: spec.dotBorder
                          ? `1.5px solid ${spec.dotBorder}`
                          : undefined,
                        boxShadow: spec.dotRing
                          ? `0 0 0 2px ${spec.dotRing}`
                          : undefined,
                      }}
                    />
                    <span className="text-[12px] font-bold text-[#1A1A1A] truncate">
                      {spec.title}
                    </span>
                    <span className="text-[10.5px] text-[#666666] truncate hidden xl:inline">
                      {spec.subtitle}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-black/[0.05] text-[#3D3D3D] shrink-0">
                    {spec.tokenBadge}
                  </span>
                </div>

                {/* Isolated 393px Phone Viewport Shell (Containing Block for all position:fixed children) */}
                <ViewportProvider value={spec.override}>
                  <main
                    data-brand={paneBrand}
                    data-variant={paneVariant}
                    data-lang={lang}
                    data-theme={paneTheme}
                    data-viewport-slot={spec.key}
                    className="app-viewport-shell app-viewport-shell--framed"
                    style={{ backgroundColor: paneTokens.canvasBg }}
                  >
                    <div
                      ref={ref}
                      onScroll={() => handlePaneScroll(spec.key)}
                      className="app-viewport-scroller no-scrollbar"
                    >
                      {renderPhoneContent(paneTokens.isMp, paneTokens.canvasBg)}
                    </div>
                    <FulfillmentSheet />
                    <ToastBanner />
                  </main>
                </ViewportProvider>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
