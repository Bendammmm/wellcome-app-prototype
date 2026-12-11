import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Command,
  ExternalLink,
  Link2,
  MapPin,
  PanelLeftClose,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { AppLang, BrandId, RoutePage, SeedPresetId } from '../../types';
import { getTotalCartCount, useAppStore } from '../../store/useAppStore';
import { SEED_PRESETS } from '../../data/seeds';
import {
  DESIGN_FLOWS,
  activateFlow,
  activateFlowStep,
  deactivateFlow,
  getActiveFlowStepIndex,
  getFlowById,
} from '../../flows/flowRegistry';
import { buildShareUrl } from '../../router/useUrlSync';
import { APP_ENV_CONFIG, getQaInspectorAccess, type EnvBadgeTone } from '../../config/env';
import type { CompareAxis } from './ViewportContext';
import { UatQaInspector } from './UatQaInspector';

export interface DirectorDockProps {
  dockOpen: boolean;
  onSetDockOpen: (open: boolean) => void;
  compareMode: boolean;
  onToggleCompare: (enabled: boolean) => void;
  compareAxis: CompareAxis;
  onChangeCompareAxis: (axis: CompareAxis) => void;
  syncScroll: boolean;
  onToggleSyncScroll: (enabled: boolean) => void;
}

interface QuickJumpItem {
  id: RoutePage;
  label: string;
  subLabel: string;
  productId?: string;
  mpOnly?: boolean;
}

interface QuickJumpGroup {
  id: string;
  title: string;
  items: QuickJumpItem[];
}

const QUICK_JUMP_GROUPS: readonly QuickJumpGroup[] = [
  {
    id: 'discovery',
    title: 'Discovery & Search',
    items: [
      { id: 'home', label: 'Home', subLabel: 'Home' },
      { id: 'categories', label: 'Categories', subLabel: 'Categories' },
      { id: 'search', label: 'Search', subLabel: 'Search' },
      { id: 'search-results', label: 'Search Results', subLabel: 'Milk' },
      { id: 'pdp', label: 'Product Detail', subLabel: 'Wine PDP', productId: 'belena-shiraz' },
      { id: 'pre-order', label: 'Pre-Order', subLabel: 'Pre-Order' },
      { id: 'fresh-preorder', label: 'Fresh Pre-Order', subLabel: 'Fresh' },
      { id: 'collection', label: 'Collection', subLabel: 'Deals' },
      { id: 'coupon-landing', label: 'Coupon Landing', subLabel: 'Offer' },
      { id: 'recipes-list', label: 'Recipes List', subLabel: 'MP Only', mpOnly: true },
      { id: 'recipes-detail', label: 'Recipe Detail', subLabel: 'MP Only', mpOnly: true },
    ],
  },
  {
    id: 'cart-checkout',
    title: 'Cart & Checkout',
    items: [
      { id: 'cart', label: 'Cart', subLabel: 'Cart' },
      { id: 'smart-tips', label: 'Smart Tips', subLabel: 'Smart Tips' },
      { id: 'coupon-select', label: 'Select Coupon', subLabel: 'Checkbox' },
      { id: 'checkout', label: 'Checkout', subLabel: 'Checkout' },
      { id: 'payment-success', label: 'Payment Success', subLabel: 'Success' },
    ],
  },
  {
    id: 'me-aftersales',
    title: 'Account & After-Sales',
    items: [
      { id: 'me', label: 'My Account', subLabel: 'Me' },
      { id: 'coupons', label: 'My Coupons', subLabel: 'My Account' },
      { id: 'coupon-expired', label: 'Expired Coupons', subLabel: 'Expired' },
      { id: 'yuu-id', label: 'yuu ID', subLabel: 'yuu ID' },
      { id: 'my-card', label: 'My Cards', subLabel: 'My Card' },
      { id: 'help-center', label: 'Help Center', subLabel: 'Help Center' },
      { id: 'order-list', label: 'Order List', subLabel: 'Orders' },
      { id: 'order-detail', label: 'Order Detail', subLabel: 'Detail' },
      { id: 'refund', label: 'Request Refund', subLabel: 'Refund' },
      { id: 'refund-success', label: 'Refund Detail', subLabel: 'Case' },
      { id: 'feedback', label: 'Order Feedback', subLabel: 'Feedback' },
    ],
  },
  {
    id: 'auth-instore',
    title: 'Onboarding & In-Store',
    items: [
      { id: 'splash', label: 'Splash', subLabel: 'Splash' },
      { id: 'login', label: 'Login / Sign Up', subLabel: 'Login' },
      { id: 'in-store', label: 'In-Store Mode', subLabel: 'In-Store' },
      { id: 'shopping-list', label: 'Shopping List', subLabel: 'List' },
    ],
  },
] as const;

const SEED_ORDER: readonly SeedPresetId[] = [
  'default',
  'fresh-guest',
  'smart-tips-near-free',
  'aftersales-ready',
];

const LOCKED_BRAND = (
  import.meta as unknown as { env?: Record<string, string | undefined> }
).env?.VITE_BRAND_ONLY?.toLowerCase();

const ENV_BADGE_STYLES: Record<EnvBadgeTone, { pill: string; dot: string }> = {
  cyan: {
    pill: 'bg-cyan-400/15 text-cyan-200 border border-cyan-400/35',
    dot: 'bg-cyan-400',
  },
  amber: {
    pill: 'bg-amber-400/15 text-amber-200 border border-amber-400/35',
    dot: 'bg-amber-400',
  },
  violet: {
    pill: 'bg-violet-500/25 text-violet-200 border border-violet-400/45',
    dot: 'bg-violet-400',
  },
  slate: {
    pill: 'bg-white/[0.06] text-white/55 border border-white/10',
    dot: 'bg-emerald-400/80',
  },
};

function findGroupIdForPage(page: RoutePage): string | null {
  for (const group of QUICK_JUMP_GROUPS) {
    if (group.items.some((item) => item.id === page)) {
      return group.id;
    }
  }
  return null;
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy textarea copy
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export const DirectorDock: React.FC<DirectorDockProps> = ({
  dockOpen,
  onSetDockOpen,
  compareMode,
  onToggleCompare,
  compareAxis: _compareAxis,
  onChangeCompareAxis,
  syncScroll,
  onToggleSyncScroll,
}) => {
  const brand = useAppStore((s) => s.brand);
  const lang = useAppStore((s) => s.lang);
  const setBrand = useAppStore((s) => s.setBrand);
  const setLang = useAppStore((s) => s.setLang);

  const activeFlowId = useAppStore((s) => s.activeFlowId);
  const activeSeedId = useAppStore((s) => s.activeSeedId);
  const loadSeedPreset = useAppStore((s) => s.loadSeedPreset);
  const resetToActiveSeed = useAppStore((s) => s.resetToActiveSeed);

  const activePage = useAppStore((s) => s.activePage);
  const activeProductId = useAppStore((s) => s.activeProductId);
  const navigate = useAppStore((s) => s.navigate);
  const cartCount = useAppStore((s) => getTotalCartCount(s.cartItems));

  const fulfillmentMode = useAppStore((s) => s.fulfillmentMode);
  const setFulfillment = useAppStore((s) => s.setFulfillment);
  const openFulfillmentSheet = useAppStore((s) => s.openFulfillmentSheet);
  const showToast = useAppStore((s) => s.showToast);

  const [shareClean, setShareClean] = useState(true);
  const [copiedRecently, setCopiedRecently] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(() => ({
    discovery: true,
    'cart-checkout': true,
    'me-aftersales': false,
    'auth-instore': false,
  }));

  // Keep the group containing the currently active page open when navigating
  useEffect(() => {
    const groupId = findGroupIdForPage(activePage);
    if (!groupId) return;
    setExpandedGroups((prev) => (prev[groupId] ? prev : { ...prev, [groupId]: true }));
  }, [activePage]);

  const activeFlow = useMemo(() => getFlowById(activeFlowId), [activeFlowId]);
  const activeStepIndex = useMemo(
    () => getActiveFlowStepIndex(activeFlowId, activePage, activeProductId),
    [activeFlowId, activePage, activeProductId]
  );

  const isBrandLocked = LOCKED_BRAND === 'we' || LOCKED_BRAND === 'mp';
  const qaAccess = useMemo(() => getQaInspectorAccess(), []);
  const envBadgeStyle = ENV_BADGE_STYLES[APP_ENV_CONFIG.badge.tone];

  const brandAccentDot = brand === 'we' ? '#E40032' : '#28443C';

  const handleFlowSelect = (nextValue: string) => {
    if (!nextValue) {
      deactivateFlow();
      showToast('Switched to Full App Free Explore');
      return;
    }
    const flow = activateFlow(nextValue, { silent: true });
    if (flow) {
      showToast(`Loaded flow: ${flow.title}`);
    }
  };

  const handleCopyShareLink = async () => {
    const url = buildShareUrl({
      clean: shareClean,
      compare: compareMode,
    });
    const ok = await copyTextToClipboard(url);
    if (ok) {
      setCopiedRecently(true);
      showToast(
        shareClean ? 'Copied clean share link (clean=1)' : 'Copied current demo link'
      );
      window.setTimeout(() => setCopiedRecently(false), 2000);
    } else {
      showToast('Copy failed — please copy the URL from the address bar');
    }
  };

  const toggleGroup = (id: string) => {
    setExpandedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleBrandChange = (nextBrand: BrandId) => {
    if (isBrandLocked) return;
    setBrand(nextBrand);
  };

  const handleLangChange = (nextLang: AppLang) => {
    setLang(nextLang);
  };

  // Collapsed state: ultra-discreet bottom-left translucent wake pill (appears clearly on hover)
  if (!dockOpen) {
    return (
      <div className="hidden lg:flex fixed left-4 bottom-4 z-50">
        <button
          type="button"
          onClick={() => onSetDockOpen(true)}
          title="Expand Demo Panel (Shortcut H)"
          aria-label="Expand Demo Panel"
          className="group h-9 px-2.5 rounded-full bg-[#12141A]/75 hover:bg-[#12141A]/95 backdrop-blur-xl text-white/75 hover:text-white border border-white/12 shadow-[0_8px_24px_rgba(0,0,0,0.22)] opacity-35 hover:opacity-100 transition-all duration-200 inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Command className="w-3.5 h-3.5 shrink-0" />
          <span className="max-w-0 overflow-hidden whitespace-nowrap text-[11px] font-medium group-hover:max-w-[118px] transition-all duration-200">
            Demo Panel · H
          </span>
        </button>
      </div>
    );
  }

  const currentSeed = SEED_PRESETS[activeSeedId];

  return (
    <aside
      aria-label="App Revamp UI/UX Demo"
      className="hidden lg:flex fixed left-4 top-4 bottom-4 z-40 w-[268px] flex-col rounded-[18px] bg-[#12141A]/94 backdrop-blur-xl text-white border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.28)] overflow-hidden select-none"
    >
      {/* Top Bar */}
      <div className="shrink-0 px-3.5 py-3 border-b border-white/10 space-y-2 bg-white/[0.02]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0 transition-colors"
              style={{
                backgroundColor: brandAccentDot,
                boxShadow:
                  brand === 'mp'
                    ? '0 0 0 2px #DDB97D'
                    : '0 0 0 2px rgba(255,255,255,0.18)',
              }}
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h2 className="text-[12.5px] font-semibold tracking-tight text-white truncate">
                  App Revamp UI/UX Demo
                </h2>
              </div>
              <p className="text-[10px] text-white/45 truncate">
                {brand === 'we' ? 'Wellcome' : 'Market Place'} · {compareMode ? '2×393px' : '393px'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSetDockOpen(false)}
            title="Collapse Demo Panel (Shortcut H)"
            aria-label="Collapse Demo Panel"
            className="h-7 px-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.14] text-white/70 hover:text-white transition-colors inline-flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <kbd className="text-[10px] font-mono text-white/60 leading-none">H</kbd>
            <PanelLeftClose className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Environment Lifecycle Badge */}
        <div className="flex items-center justify-between gap-2">
          <span
            data-app-env={APP_ENV_CONFIG.env}
            title={APP_ENV_CONFIG.badge.description}
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9.5px] font-semibold tracking-wide ${envBadgeStyle.pill}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${envBadgeStyle.dot}`} />
            {APP_ENV_CONFIG.isProd
              ? `v${APP_ENV_CONFIG.appVersion}`
              : APP_ENV_CONFIG.badge.label}
          </span>
          {APP_ENV_CONFIG.gitBranch && !APP_ENV_CONFIG.isProd && (
            <span className="text-[9.5px] font-mono text-white/40 truncate max-w-[96px]">
              {APP_ENV_CONFIG.gitBranch}
            </span>
          )}
        </div>
      </div>

      {/* Scrollable Modules */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-3 py-3 space-y-3.5">
        {/* Module A: Mode & Design Flow Script */}
        <section className="rounded-[12px] bg-white/[0.04] border border-white/[0.07] p-2.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-white/50">
              A · Mode &amp; Customer Journeys
            </span>
            {activeFlow?.figmaUrl && (
              <a
                href={activeFlow.figmaUrl}
                target="_blank"
                rel="noreferrer"
                className="text-[10px] font-medium text-[#DDB97D] hover:underline inline-flex items-center gap-0.5"
              >
                Figma Spec
                <ExternalLink className="w-2.5 h-2.5" />
              </a>
            )}
          </div>

          <div className="relative">
            <select
              aria-label="Select demo mode or customer journey"
              value={activeFlowId ?? ''}
              onChange={(e) => handleFlowSelect(e.target.value)}
              className="w-full appearance-none rounded-[9px] bg-[#1C2029] hover:bg-[#232834] border border-white/12 pl-2.5 pr-7 py-2 text-[11.5px] font-medium text-white focus:outline-none focus:border-white/35 transition-colors cursor-pointer"
            >
              <option value="">🌐 Full App Free Explore</option>
              {DESIGN_FLOWS.map((flow) => (
                <option key={flow.id} value={flow.id}>
                  ✦ {flow.title}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-white/50 pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" />
          </div>

          {activeFlow && (
            <div className="space-y-2 pt-0.5">
              <p className="text-[10.5px] leading-[15px] text-white/60">
                {activeFlow.summary}
              </p>

              {activeFlow.recommendedCompare && !compareMode && !isBrandLocked && (
                <button
                  type="button"
                  onClick={() => {
                    onChangeCompareAxis('brand');
                    onToggleCompare(true);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-[8px] bg-[#DDB97D]/15 hover:bg-[#DDB97D]/25 border border-[#DDB97D]/30 text-[#F1D5A5] text-[10.5px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3 h-3 shrink-0" />
                  <span>Recommended: Dual-Brand Split View (WE vs MP)</span>
                </button>
              )}

              {/* Step Navigation Cards */}
              <div className="space-y-1">
                {activeFlow.steps.map((step, idx) => {
                  const isCurrent = idx === activeStepIndex;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => activateFlowStep(activeFlow.id, idx)}
                      className={`w-full text-left px-2 py-1.5 rounded-[8px] transition-all flex items-center gap-2 cursor-pointer ${
                        isCurrent
                          ? 'bg-white text-[#12141A] shadow-xs'
                          : 'bg-white/[0.04] text-white/75 hover:bg-white/[0.09] hover:text-white'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded-full text-[9.5px] font-bold inline-flex items-center justify-center shrink-0 tabular-nums ${
                          isCurrent
                            ? 'bg-[#12141A] text-white'
                            : 'bg-white/10 text-white/70'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="text-[11px] font-medium truncate flex-1">
                        {step.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Prev / Next Step Bar */}
              <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                <button
                  type="button"
                  disabled={activeStepIndex <= 0}
                  onClick={() =>
                    activateFlowStep(activeFlow.id, Math.max(0, activeStepIndex - 1))
                  }
                  className="h-7 rounded-[7px] bg-white/[0.06] hover:bg-white/[0.12] disabled:opacity-35 disabled:pointer-events-none text-[10.5px] font-medium text-white/85 inline-flex items-center justify-center gap-1 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-3 h-3" />
                  Prev
                </button>
                <button
                  type="button"
                  disabled={
                    activeStepIndex < 0 ||
                    activeStepIndex >= activeFlow.steps.length - 1
                  }
                  onClick={() =>
                    activateFlowStep(
                      activeFlow.id,
                      Math.min(activeFlow.steps.length - 1, activeStepIndex + 1)
                    )
                  }
                  className="h-7 rounded-[7px] bg-white/[0.06] hover:bg-white/[0.12] disabled:opacity-35 disabled:pointer-events-none text-[10.5px] font-medium text-white/85 inline-flex items-center justify-center gap-1 transition-colors cursor-pointer"
                >
                  Next
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Module B: Brand x Language Live Matrix + Split View */}
        <section className="rounded-[12px] bg-white/[0.04] border border-white/[0.07] p-2.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-white/50">
              B · Brand × Language
            </span>
            <span className="text-[10px] text-white/40 font-mono">
              {brand.toUpperCase()} · {lang.toUpperCase()}
            </span>
          </div>

          {/* Brand Segmented */}
          <div className="space-y-1">
            <span className="text-[10px] text-white/50">Brand</span>
            <div className="grid grid-cols-2 gap-1 p-0.5 rounded-[9px] bg-[#0B0D11]/80 border border-white/[0.06]">
              <button
                type="button"
                disabled={isBrandLocked && LOCKED_BRAND !== 'we'}
                onClick={() => handleBrandChange('we')}
                className={`h-7 rounded-[7px] text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-40 ${
                  brand === 'we'
                    ? 'bg-white text-[#12141A] shadow-xs'
                    : 'text-white/65 hover:text-white'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-[#E40032] shrink-0" />
                Wellcome
              </button>
              <button
                type="button"
                disabled={isBrandLocked && LOCKED_BRAND !== 'mp'}
                onClick={() => handleBrandChange('mp')}
                className={`h-7 rounded-[7px] text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-40 ${
                  brand === 'mp'
                    ? 'bg-white text-[#12141A] shadow-xs'
                    : 'text-white/65 hover:text-white'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-[#28443C] ring-1 ring-[#DDB97D] shrink-0" />
                MP
              </button>
            </div>
          </div>

          {/* Language Segmented */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] text-white/50">Language</span>
            <div className="grid grid-cols-2 gap-1 p-0.5 rounded-[8px] bg-[#0B0D11]/80 border border-white/[0.06] w-[112px]">
              <button
                type="button"
                onClick={() => handleLangChange('en')}
                className={`h-6 rounded-[6px] text-[11px] font-semibold transition-all cursor-pointer ${
                  lang === 'en'
                    ? 'bg-white text-[#12141A]'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => handleLangChange('tc')}
                className={`h-6 rounded-[6px] text-[11px] font-semibold transition-all cursor-pointer ${
                  lang === 'tc'
                    ? 'bg-white text-[#12141A]'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                TC
              </button>
            </div>
          </div>

          {/* Split View Compare Toggle (Fixed to Wellcome WE vs Market Place MP) */}
          <div className="pt-1.5 border-t border-white/[0.08] space-y-2">
            <button
              type="button"
              disabled={isBrandLocked}
              onClick={() => {
                onChangeCompareAxis('brand');
                onToggleCompare(!compareMode);
              }}
              className={`w-full h-8 px-2.5 rounded-[9px] text-[11.5px] font-semibold inline-flex items-center justify-between transition-all cursor-pointer disabled:opacity-40 ${
                compareMode
                  ? 'bg-[#DDB97D] text-[#12141A] shadow-[0_4px_14px_rgba(221,185,125,0.28)]'
                  : 'bg-white/[0.08] hover:bg-white/[0.14] text-white'
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <Columns2 className="w-3.5 h-3.5 shrink-0" />
                {compareMode ? 'Exit Split Compare' : 'Dual-Brand Split View'}
              </span>
              <span
                className={`text-[9.5px] px-1.5 py-0.5 rounded font-bold ${
                  compareMode
                    ? 'bg-[#12141A]/15 text-[#12141A]'
                    : 'bg-white/10 text-white/65'
                }`}
              >
                {compareMode ? 'ON' : 'OFF'}
              </span>
            </button>

            {compareMode && (
              <div className="space-y-1.5 pt-0.5">
                <div className="w-full text-left px-2.5 py-1.5 rounded-[8px] text-[10.5px] font-medium border bg-white/12 border-white/20 text-white/90">
                  Wellcome (WE) vs Market Place (MP)
                </div>

                <label className="flex items-center justify-between px-2 py-1 rounded-[7px] bg-white/[0.03] text-[10.5px] text-white/75 cursor-pointer">
                  <span>Sync Dual Scroll</span>
                  <input
                    type="checkbox"
                    checked={syncScroll}
                    onChange={(e) => onToggleSyncScroll(e.target.checked)}
                    className="accent-[#DDB97D] w-3.5 h-3.5 cursor-pointer"
                  />
                </label>
              </div>
            )}
          </div>
        </section>

        {/* Module C: Global Quick Jump (4 Collapsible Groups, 32 Pages) & Fulfillment */}
        <section className="rounded-[12px] bg-white/[0.04] border border-white/[0.07] p-2.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-white/50">
              C · Quick Jump (32)
            </span>
            <span className="text-[10px] text-white/45 font-mono truncate max-w-[100px]">
              {activePage}
            </span>
          </div>

          <button
            type="button"
            onClick={() => navigate('ui-kit')}
            className={`w-full px-2.5 py-2 rounded-[9px] text-[11.5px] font-semibold inline-flex items-center justify-between transition-all cursor-pointer border ${
              activePage === 'ui-kit'
                ? 'bg-[#DDB97D] text-[#12141A] border-[#DDB97D] shadow-[0_4px_14px_rgba(221,185,125,0.28)]'
                : 'bg-[#DDB97D]/12 hover:bg-[#DDB97D]/22 text-[#F1D5A5] border-[#DDB97D]/30'
            }`}
          >
            <span>❖ Component Library (UI Kit)</span>
            <span
              className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${
                activePage === 'ui-kit'
                  ? 'bg-[#12141A]/15 text-[#12141A]'
                  : 'bg-white/10 text-[#F1D5A5]'
              }`}
            >
              ui-kit
            </span>
          </button>

          <div className="space-y-1.5">
            {QUICK_JUMP_GROUPS.map((group) => {
              const isExpanded = Boolean(expandedGroups[group.id]);
              const hasActive = group.items.some((item) => item.id === activePage);
              return (
                <div
                  key={group.id}
                  className="rounded-[9px] bg-white/[0.03] border border-white/[0.05] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.id)}
                    className="w-full px-2.5 py-1.5 flex items-center justify-between text-[11px] font-semibold text-white/80 hover:text-white hover:bg-white/[0.04] transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {hasActive && (
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: brand === 'we' ? '#FF4D6D' : '#DDB97D' }}
                        />
                      )}
                      {group.title}
                      <span className="text-[9.5px] font-normal text-white/40">
                        ({group.items.length})
                      </span>
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-white/45 transition-transform duration-150 ${
                        isExpanded ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isExpanded && (
                    <div className="px-1.5 pb-1.5 grid grid-cols-2 gap-1">
                      {group.items.map((item) => {
                        if (item.mpOnly && LOCKED_BRAND === 'we') return null;
                        const isActive = activePage === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            title={
                              item.mpOnly && brand === 'we'
                                ? `${item.label} (MP Only — switches to Market Place)`
                                : undefined
                            }
                            onClick={() => {
                              if (item.mpOnly && brand === 'we' && !isBrandLocked) {
                                setBrand('mp');
                                showToast('Recipes are MP-only — switched to Market Place');
                              }
                              navigate(item.id, item.productId);
                            }}
                            className={`px-2 py-1.5 rounded-[7px] text-left transition-all cursor-pointer flex items-center justify-between gap-1 ${
                              isActive
                                ? 'bg-white text-[#12141A] font-semibold shadow-xs'
                                : 'bg-white/[0.04] text-white/75 hover:bg-white/[0.1] hover:text-white'
                            }`}
                          >
                            <span className="text-[10.5px] leading-[13px] truncate">
                              {item.label}
                            </span>
                            {item.mpOnly && (
                              <span
                                className={`text-[8.5px] leading-[11px] font-bold px-1 py-[1px] rounded shrink-0 ${
                                  isActive
                                    ? 'bg-[#28443C] text-[#DDB97D]'
                                    : 'bg-[#DDB97D]/18 text-[#DDB97D]'
                                }`}
                              >
                                MP
                              </span>
                            )}
                            {item.id === 'cart' && cartCount > 0 && (
                              <span
                                className={`text-[9px] font-bold px-1 rounded-full tabular-nums shrink-0 ${
                                  isActive
                                    ? 'bg-[#12141A] text-white'
                                    : 'bg-[#E40032] text-white'
                                }`}
                              >
                                {cartCount}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Fulfillment Quick Switch */}
          <div className="pt-1.5 border-t border-white/[0.08] space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-white/50">Fulfillment</span>
              <button
                type="button"
                onClick={openFulfillmentSheet}
                className="text-[10px] text-white/60 hover:text-white inline-flex items-center gap-0.5 cursor-pointer"
              >
                <MapPin className="w-2.5 h-2.5" />
                Address / Store
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1 p-0.5 rounded-[9px] bg-[#0B0D11]/80 border border-white/[0.06]">
              <button
                type="button"
                onClick={() => setFulfillment('delivery')}
                className={`h-7 rounded-[7px] text-[10.5px] font-semibold transition-all cursor-pointer ${
                  fulfillmentMode === 'delivery'
                    ? 'bg-white text-[#12141A]'
                    : 'text-white/65 hover:text-white'
                }`}
              >
                🚚 Delivery
              </button>
              <button
                type="button"
                onClick={() => setFulfillment('click_and_collect')}
                className={`h-7 rounded-[7px] text-[10.5px] font-semibold transition-all cursor-pointer ${
                  fulfillmentMode === 'click_and_collect'
                    ? 'bg-white text-[#12141A]'
                    : 'text-white/65 hover:text-white'
                }`}
              >
                🛍️ C&amp;C
              </button>
            </div>
          </div>
        </section>

        {/* Module D: Scenario Seeds & One-Click Share */}
        <section className="rounded-[12px] bg-white/[0.04] border border-white/[0.07] p-2.5 space-y-2.5">
          <span className="block text-[10px] font-semibold uppercase tracking-wider text-white/50">
            D · Scenario Seeds &amp; Share
          </span>

          <div className="space-y-1.5">
            <div className="relative">
              <select
                aria-label="Select scenario data seed"
                value={activeSeedId}
                onChange={(e) => loadSeedPreset(e.target.value as SeedPresetId)}
                className="w-full appearance-none rounded-[9px] bg-[#1C2029] hover:bg-[#232834] border border-white/12 pl-2.5 pr-7 py-1.5 text-[11px] font-medium text-white focus:outline-none focus:border-white/35 transition-colors cursor-pointer"
              >
                {SEED_ORDER.map((id) => (
                  <option key={id} value={id}>
                    {SEED_PRESETS[id].label}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-white/50 pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" />
            </div>

            <p className="text-[10px] leading-[14px] text-white/45">
              {currentSeed.description}
            </p>

            <button
              type="button"
              onClick={resetToActiveSeed}
              className="w-full h-7 rounded-[8px] bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.07] text-[11px] font-medium text-white/80 hover:text-white inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset Current Demo Data
            </button>
          </div>

          <div className="pt-2 border-t border-white/[0.08] space-y-2">
            <label className="flex items-center gap-2 text-[10.5px] text-white/75 cursor-pointer">
              <input
                type="checkbox"
                checked={shareClean}
                onChange={(e) => setShareClean(e.target.checked)}
                className="accent-[#DDB97D] w-3.5 h-3.5 rounded cursor-pointer shrink-0"
              />
              <span>Hide panel when sharing (clean=1)</span>
            </label>

            <button
              type="button"
              onClick={handleCopyShareLink}
              className="w-full h-8 rounded-[9px] bg-white hover:bg-white/90 text-[#12141A] text-[11.5px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors shadow-xs cursor-pointer"
            >
              {copiedRecently ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#155D2D]" />
                  Share Link Copied
                </>
              ) : (
                <>
                  <Link2 className="w-3.5 h-3.5" />
                  Copy Share Link
                </>
              )}
            </button>
          </div>
        </section>

        {/* Module E: UAT / Non-Prod (or ?qa=1) Figma Visual QA Inspector */}
        {qaAccess.visible && (
          <UatQaInspector
            defaultExpanded={qaAccess.defaultExpanded}
            compareMode={compareMode}
            unlockedByQuery={qaAccess.unlockedByQuery}
          />
        )}
      </div>
    </aside>
  );
};
