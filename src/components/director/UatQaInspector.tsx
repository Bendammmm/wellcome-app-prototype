import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  Grid2x2,
  ImagePlus,
  Layers,
  Minus,
  Plus,
  RotateCcw,
  ScanSearch,
  Trash2,
} from 'lucide-react';
import { APP_ENV_CONFIG } from '../../config/env';
import { useAppStore } from '../../store/useAppStore';

export interface UatQaInspectorProps {
  defaultExpanded?: boolean;
  compareMode: boolean;
  unlockedByQuery?: boolean;
}

interface AuditIssueItem {
  tag: string;
  detail: string;
  snippet?: string;
}

interface PageAuditReport {
  scannedAt: string;
  pageId: string;
  brand: 'we' | 'mp';
  viewportWidth: number;
  brokenImages: AuditIssueItem[];
  overflowNodes: AuditIssueItem[];
  mpRadiusViolations: AuditIssueItem[];
  mpRedLeakViolations: AuditIssueItem[];
}

function findPrimaryPhoneShell(): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  const rightSplit = document.querySelector<HTMLElement>(
    'main.app-viewport-shell[data-viewport-slot="right"]'
  );
  if (rightSplit) return rightSplit;
  return document.querySelector<HTMLElement>('main.app-viewport-shell');
}

function findOverlayMountTarget(shell: HTMLElement | null): HTMLElement | null {
  if (!shell) return null;
  const scroller = shell.querySelector<HTMLElement>(':scope > .app-viewport-scroller');
  return scroller ?? shell;
}

function hasClippingOverflowAncestor(el: HTMLElement, stopAt: HTMLElement): boolean {
  let curr: HTMLElement | null = el.parentElement;
  while (curr && curr !== stopAt) {
    const cs = window.getComputedStyle(curr);
    if (
      cs.overflowX === 'auto' ||
      cs.overflowX === 'scroll' ||
      cs.overflowX === 'hidden' ||
      cs.overflowX === 'clip'
    ) {
      return true;
    }
    curr = curr.parentElement;
  }
  return false;
}

function isElementVisible(el: HTMLElement, cs: CSSStyleDeclaration): boolean {
  if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) {
    return false;
  }
  const rect = el.getBoundingClientRect();
  return rect.width > 0.5 && rect.height > 0.5;
}

function hasVisiblePaint(cs: CSSStyleDeclaration): boolean {
  const bg = cs.backgroundColor;
  const hasBg =
    Boolean(bg) &&
    bg !== 'transparent' &&
    bg !== 'rgba(0, 0, 0, 0)';
  const hasBorder =
    parseFloat(cs.borderTopWidth) > 0 ||
    parseFloat(cs.borderRightWidth) > 0 ||
    parseFloat(cs.borderBottomWidth) > 0 ||
    parseFloat(cs.borderLeftWidth) > 0;
  return hasBg || hasBorder;
}

function matchesWeRed(value: string | null | undefined): boolean {
  if (!value) return false;
  const normalized = value.replace(/\s+/g, '').toLowerCase();
  return (
    normalized.includes('rgb(228,0,50)') ||
    normalized.includes('rgba(228,0,50,') ||
    normalized.includes('#e40032')
  );
}

function runDomComplianceAudit(
  shell: HTMLElement,
  activePage: string
): PageAuditReport {
  const effectiveBrand =
    (shell.getAttribute('data-brand') as 'we' | 'mp' | null) ?? 'we';
  const shellRect = shell.getBoundingClientRect();
  const auditRoot = findOverlayMountTarget(shell) ?? shell;

  const brokenImages: AuditIssueItem[] = [];
  const overflowNodes: AuditIssueItem[] = [];
  const mpRadiusViolations: AuditIssueItem[] = [];
  const mpRedLeakViolations: AuditIssueItem[] = [];

  // 1. Shell-level horizontal overflow check
  if (auditRoot.scrollWidth > auditRoot.clientWidth + 2) {
    overflowNodes.push({
      tag: 'viewport',
      detail: `scrollWidth ${Math.round(auditRoot.scrollWidth)}px > ${Math.round(auditRoot.clientWidth)}px`,
    });
  }

  const allNodes = Array.from(auditRoot.querySelectorAll<HTMLElement>('*'));

  for (const el of allNodes) {
    if (el.closest('[data-uat-qa-ignore="true"]')) continue;
    // Skip mobile-only theme pill (hidden on desktop)
    if (el.closest('[aria-label="Open mobile theme switcher"]')) continue;

    const cs = window.getComputedStyle(el);
    if (!isElementVisible(el, cs)) continue;

    const rect = el.getBoundingClientRect();
    const tag = el.tagName.toLowerCase();
    const snippet = (el.textContent || el.getAttribute('alt') || '')
      .trim()
      .replace(/\s+/g, ' ')
      .slice(0, 28);

    // 1. Broken images (complete && naturalWidth === 0; skips below-fold lazy images not yet loaded)
    if (tag === 'img') {
      const img = el as HTMLImageElement;
      if (img.complete && img.naturalWidth === 0) {
        brokenImages.push({
          tag: 'img',
          detail: img.getAttribute('src') || '(empty src)',
          snippet: img.alt || undefined,
        });
      }
    }

    // 2. Horizontal overflow nodes (true visual bounds outside phone shell without clipping ancestor)
    const isIntentionalScroller =
      cs.overflowX === 'auto' ||
      cs.overflowX === 'scroll' ||
      cs.overflowX === 'hidden' ||
      cs.overflowX === 'clip';

    if (
      !isIntentionalScroller &&
      !hasClippingOverflowAncestor(el, auditRoot) &&
      (rect.right > shellRect.right + 1.5 || rect.left < shellRect.left - 1.5)
    ) {
      const overPx = Math.max(
        Math.round(rect.right - shellRect.right),
        Math.round(shellRect.left - rect.left)
      );
      if (overPx > 1 && overflowNodes.length < 12) {
        overflowNodes.push({
          tag,
          detail: `+${overPx}px`,
          snippet,
        });
      }
    }

    // 3. MP-specific strict token compliance checks
    if (effectiveBrand === 'mp') {
      // 3a. Non-0px card / container / button border-radius (ignore circular pills / avatars)
      if (rect.width >= 48 && rect.height >= 28 && hasVisiblePaint(cs)) {
        const radii = [
          parseFloat(cs.borderTopLeftRadius) || 0,
          parseFloat(cs.borderTopRightRadius) || 0,
          parseFloat(cs.borderBottomRightRadius) || 0,
          parseFloat(cs.borderBottomLeftRadius) || 0,
        ];
        const maxRadius = Math.max(...radii);
        const pillThreshold = Math.min(rect.width, rect.height) / 2 - 1;
        if (maxRadius > 0.5 && maxRadius < pillThreshold && mpRadiusViolations.length < 12) {
          mpRadiusViolations.push({
            tag,
            detail: `radius ${Math.round(maxRadius)}px (${Math.round(rect.width)}×${Math.round(rect.height)})`,
            snippet,
          });
        }
      }

      // 3b. Leaked WE #E40032 brand red
      const leakedProp = matchesWeRed(cs.color)
        ? 'color'
        : matchesWeRed(cs.backgroundColor)
          ? 'bg'
          : matchesWeRed(cs.borderTopColor) || matchesWeRed(cs.borderColor)
            ? 'border'
            : matchesWeRed(cs.fill)
              ? 'fill'
              : matchesWeRed(cs.stroke)
                ? 'stroke'
                : null;

      if (leakedProp && mpRedLeakViolations.length < 12) {
        mpRedLeakViolations.push({
          tag,
          detail: `${leakedProp}: #E40032`,
          snippet,
        });
      }
    }
  }

  const now = new Date();
  const scannedAt = now.toTimeString().slice(0, 8);

  return {
    scannedAt,
    pageId: activePage,
    brand: effectiveBrand,
    viewportWidth: Math.round(shellRect.width),
    brokenImages,
    overflowNodes,
    mpRadiusViolations,
    mpRedLeakViolations,
  };
}

export const UatQaInspector: React.FC<UatQaInspectorProps> = ({
  defaultExpanded = false,
  compareMode,
  unlockedByQuery = false,
}) => {
  const brand = useAppStore((s) => s.brand);
  const variant = useAppStore((s) => s.variant);
  const activePage = useAppStore((s) => s.activePage);
  const showToast = useAppStore((s) => s.showToast);

  const [expanded, setExpanded] = useState<boolean>(defaultExpanded);

  // Onion-Skin overlay state
  const [overlayUrl, setOverlayUrl] = useState<string | null>(null);
  const [overlayName, setOverlayName] = useState<string>('');
  const [pathInput, setPathInput] = useState<string>('');
  const [overlayVisible, setOverlayVisible] = useState<boolean>(true);
  const [opacity, setOpacity] = useState<number>(50);
  const [differenceMode, setDifferenceMode] = useState<boolean>(false);
  const [offsetY, setOffsetY] = useState<number>(0);
  const [isDraggingFile, setIsDraggingFile] = useState<boolean>(false);

  // Safe-margin & Grid guides + Audit report state
  const [showGuides, setShowGuides] = useState<boolean>(false);
  const [auditReport, setAuditReport] = useState<PageAuditReport | null>(null);
  const [mountTarget, setMountTarget] = useState<HTMLElement | null>(null);
  const [shellElement, setShellElement] = useState<HTMLElement | null>(null);

  const objectUrlRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Locate target 393px phone shell whenever layout mode or route changes
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      const shell = findPrimaryPhoneShell();
      setShellElement(shell);
      setMountTarget(findOverlayMountTarget(shell));
    });
    return () => window.cancelAnimationFrame(raf);
  }, [compareMode, activePage, brand, variant]);

  // Clean up object URL on unmount
  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  const applyLocalFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith('image/')) {
        showToast('Please select a PNG, JPG, or WebP design screenshot');
        return;
      }
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
      const nextUrl = URL.createObjectURL(file);
      objectUrlRef.current = nextUrl;
      setOverlayUrl(nextUrl);
      setOverlayName(file.name);
      setOverlayVisible(true);
      setOffsetY(0);
      showToast(`Overlay loaded: ${file.name}`);
    },
    [showToast]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      applyLocalFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingFile(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      applyLocalFile(file);
    }
  };

  const handleApplyPath = () => {
    const trimmed = pathInput.trim();
    if (!trimmed) return;
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setOverlayUrl(trimmed);
    setOverlayName(trimmed.split('/').pop() || trimmed);
    setOverlayVisible(true);
    setOffsetY(0);
    showToast('Overlay path loaded');
  };

  const handleClearOverlay = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setOverlayUrl(null);
    setOverlayName('');
    setPathInput('');
    setOffsetY(0);
    setDifferenceMode(false);
  };

  const handleRunAudit = () => {
    const shell = findPrimaryPhoneShell();
    if (!shell) {
      showToast('393px phone viewport container not found');
      return;
    }
    setShellElement(shell);
    setMountTarget(findOverlayMountTarget(shell));
    const report = runDomComplianceAudit(shell, activePage);
    setAuditReport(report);
    const totalIssues =
      report.brokenImages.length +
      report.overflowNodes.length +
      report.mpRadiusViolations.length +
      report.mpRedLeakViolations.length;
    showToast(
      totalIssues === 0
        ? `Audit passed: 0 issues on ${activePage}`
        : `Audit complete: ${totalIssues} issue(s) found`
    );
  };

  const effectiveShellBrand =
    (shellElement?.getAttribute('data-brand') as 'we' | 'mp' | null) ?? brand;
  const isEffectiveMp = effectiveShellBrand === 'mp';

  const activeToolsCount = (overlayUrl && overlayVisible ? 1 : 0) + (showGuides ? 1 : 0);

  const totalAuditIssues = auditReport
    ? auditReport.brokenImages.length +
      auditReport.overflowNodes.length +
      auditReport.mpRadiusViolations.length +
      auditReport.mpRedLeakViolations.length
    : 0;

  return (
    <>
      {/* Collapsible Visual QA Section inside DirectorDock */}
      <section
        data-uat-qa-panel="true"
        className="rounded-[12px] bg-violet-500/[0.08] border border-violet-400/25 overflow-hidden"
      >
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="w-full px-2.5 py-2 flex items-center justify-between gap-2 text-left hover:bg-violet-400/[0.08] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <Layers className="w-3.5 h-3.5 text-violet-300 shrink-0" />
            <span className="text-[10px] font-semibold uppercase tracking-wider text-violet-200 truncate">
              E · Visual QA Inspector
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {activeToolsCount > 0 && (
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-violet-400 text-[#12141A]">
                {activeToolsCount} ON
              </span>
            )}
            {unlockedByQuery && APP_ENV_CONFIG.isProd && (
              <span className="text-[9px] font-mono px-1 py-0.5 rounded bg-white/10 text-violet-200">
                ?qa=1
              </span>
            )}
            <ChevronDown
              className={`w-3.5 h-3.5 text-violet-200/70 transition-transform duration-150 ${
                expanded ? 'rotate-180' : ''
              }`}
            />
          </div>
        </button>

        {expanded && (
          <div className="px-2.5 pb-2.5 pt-1 space-y-2.5 border-t border-violet-400/15">
            {/* 1. Figma Onion-Skin Overlay */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold text-white/75">
                  Figma Overlay (Onion-Skin)
                </span>
                {overlayUrl && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setOverlayVisible((v) => !v)}
                      title={overlayVisible ? 'Hide overlay' : 'Show overlay'}
                      className="h-5 px-1.5 rounded bg-white/10 hover:bg-white/20 text-white/80 inline-flex items-center gap-1 text-[9.5px] cursor-pointer"
                    >
                      {overlayVisible ? (
                        <>
                          <Eye className="w-2.5 h-2.5" /> Show
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-2.5 h-2.5" /> Hide
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleClearOverlay}
                      title="Clear overlay"
                      className="h-5 w-5 rounded bg-white/10 hover:bg-red-500/30 text-white/75 hover:text-red-200 inline-flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-2.5 h-2.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Dropzone + File Picker */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingFile(true);
                }}
                onDragLeave={() => setIsDraggingFile(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className={`rounded-[9px] border border-dashed px-2.5 py-2 text-center transition-colors cursor-pointer ${
                  isDraggingFile
                    ? 'border-violet-300 bg-violet-400/20 text-white'
                    : 'border-white/20 bg-[#0B0D11]/60 hover:border-violet-300/60 hover:bg-violet-500/10 text-white/70'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="flex items-center justify-center gap-1.5 text-[10.5px] font-medium">
                  <ImagePlus className="w-3.5 h-3.5 text-violet-300 shrink-0" />
                  <span className="truncate">
                    {overlayName || 'Drop or select Figma PNG screenshot'}
                  </span>
                </div>
                <p className="text-[9.5px] text-white/40 mt-0.5">
                  Local preview · 1:1 over 393px viewport
                </p>
              </div>

              {/* Direct path / URL input */}
              <div className="flex items-center gap-1">
                <input
                  type="text"
                  value={pathInput}
                  onChange={(e) => setPathInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleApplyPath();
                  }}
                  placeholder="Or paste image path (/assets/...)"
                  aria-label="Design overlay image path"
                  className="flex-1 min-w-0 h-7 px-2 rounded-[7px] bg-[#0B0D11]/80 border border-white/12 text-[10.5px] text-white placeholder:text-white/35 focus:outline-none focus:border-violet-400/60"
                />
                <button
                  type="button"
                  onClick={handleApplyPath}
                  disabled={!pathInput.trim()}
                  className="h-7 px-2 rounded-[7px] bg-violet-400/25 hover:bg-violet-400/40 disabled:opacity-35 text-[10px] font-semibold text-violet-100 shrink-0 cursor-pointer"
                >
                  Load
                </button>
              </div>

              {/* Opacity + Difference + Y-Offset controls */}
              <div className="rounded-[9px] bg-[#0B0D11]/60 border border-white/[0.06] p-2 space-y-2">
                {/* Opacity slider */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-white/60">Overlay Opacity</span>
                    <span className="font-mono text-violet-200 tabular-nums">{opacity}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={opacity}
                    onChange={(e) => setOpacity(Number(e.target.value))}
                    aria-label="Overlay opacity"
                    className="w-full h-1.5 accent-violet-400 cursor-pointer"
                  />
                </div>

                {/* Difference blend mode switch */}
                <label className="flex items-center justify-between gap-2 text-[10.5px] text-white/80 cursor-pointer">
                  <span>Difference Blend Highlight</span>
                  <input
                    type="checkbox"
                    checked={differenceMode}
                    onChange={(e) => setDifferenceMode(e.target.checked)}
                    className="accent-violet-400 w-3.5 h-3.5 cursor-pointer"
                  />
                </label>

                {/* Y-Axis offset */}
                <div className="space-y-1 pt-1 border-t border-white/[0.06]">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-white/60">Y-Axis Offset</span>
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setOffsetY((y) => Math.max(-200, y - 1))}
                        aria-label="Nudge up 1px"
                        className="w-4 h-4 rounded bg-white/10 hover:bg-white/20 inline-flex items-center justify-center text-white/80 cursor-pointer"
                      >
                        <Minus className="w-2.5 h-2.5" />
                      </button>
                      <span className="font-mono text-violet-200 tabular-nums min-w-[38px] text-center">
                        {offsetY > 0 ? `+${offsetY}` : offsetY}px
                      </span>
                      <button
                        type="button"
                        onClick={() => setOffsetY((y) => Math.min(200, y + 1))}
                        aria-label="Nudge down 1px"
                        className="w-4 h-4 rounded bg-white/10 hover:bg-white/20 inline-flex items-center justify-center text-white/80 cursor-pointer"
                      >
                        <Plus className="w-2.5 h-2.5" />
                      </button>
                      {offsetY !== 0 && (
                        <button
                          type="button"
                          onClick={() => setOffsetY(0)}
                          title="Reset offset"
                          className="w-4 h-4 rounded bg-white/10 hover:bg-white/20 inline-flex items-center justify-center text-white/70 cursor-pointer"
                        >
                          <RotateCcw className="w-2.5 h-2.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <input
                    type="range"
                    min={-200}
                    max={200}
                    step={1}
                    value={offsetY}
                    onChange={(e) => setOffsetY(Number(e.target.value))}
                    aria-label="Y-axis offset"
                    className="w-full h-1.5 accent-violet-400 cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* 2. Token & Layout Linter */}
            <div className="pt-2 border-t border-violet-400/15 space-y-2">
              <span className="block text-[10px] font-semibold text-white/75">
                Compliance Audit (Linter)
              </span>

              {/* Safe Margin & Grid toggle */}
              <button
                type="button"
                onClick={() => setShowGuides((v) => !v)}
                className={`w-full h-7 px-2.5 rounded-[8px] text-[10.5px] font-medium inline-flex items-center justify-between transition-colors cursor-pointer ${
                  showGuides
                    ? 'bg-violet-400 text-[#12141A] font-semibold'
                    : 'bg-white/[0.06] hover:bg-white/[0.12] text-white/80'
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  <Grid2x2 className="w-3 h-3 shrink-0" />
                  Safe Margin &amp; Grid ({isEffectiveMp ? 'MP 0px' : 'WE 12px'})
                </span>
                <span className="text-[9.5px] font-bold">{showGuides ? 'ON' : 'OFF'}</span>
              </button>

              {/* One-Click Audit Button */}
              <button
                type="button"
                onClick={handleRunAudit}
                className="w-full h-7.5 px-2.5 rounded-[8px] bg-violet-500/25 hover:bg-violet-500/35 border border-violet-400/35 text-violet-100 text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <ScanSearch className="w-3.5 h-3.5 shrink-0" />
                Scan Current Page
              </button>

              {/* Audit Result Card */}
              {auditReport && (
                <div
                  data-uat-audit-report="true"
                  className="rounded-[9px] bg-[#0B0D11]/80 border border-white/10 p-2 space-y-1.5 text-[10px]"
                >
                  <div className="flex items-center justify-between text-white/55 pb-1 border-b border-white/[0.06]">
                    <span className="font-mono truncate">
                      {auditReport.pageId} · {auditReport.brand.toUpperCase()} ({auditReport.viewportWidth}px)
                    </span>
                    <span className="inline-flex items-center gap-1 shrink-0">
                      {totalAuditIssues === 0 ? (
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      ) : (
                        <AlertTriangle className="w-3 h-3 text-amber-400" />
                      )}
                      <span className="font-mono">{auditReport.scannedAt}</span>
                    </span>
                  </div>

                  {/* Metric 1: Broken Images */}
                  <div className="flex items-center justify-between">
                    <span className="text-white/75">1. Broken Images (naturalWidth=0)</span>
                    <span
                      className={`font-mono font-bold tabular-nums ${
                        auditReport.brokenImages.length === 0
                          ? 'text-emerald-400'
                          : 'text-rose-400'
                      }`}
                    >
                      {auditReport.brokenImages.length}
                    </span>
                  </div>

                  {/* Metric 2: Horizontal Overflow */}
                  <div className="flex items-center justify-between">
                    <span className="text-white/75">2. Horizontal Overflow Nodes</span>
                    <span
                      className={`font-mono font-bold tabular-nums ${
                        auditReport.overflowNodes.length === 0
                          ? 'text-emerald-400'
                          : 'text-amber-400'
                      }`}
                    >
                      {auditReport.overflowNodes.length}
                    </span>
                  </div>

                  {/* Metric 3: MP 0px Radius + #E40032 Leak */}
                  {auditReport.brand === 'mp' ? (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="text-white/75">3a. MP Non-0px Radius</span>
                        <span
                          className={`font-mono font-bold tabular-nums ${
                            auditReport.mpRadiusViolations.length === 0
                              ? 'text-emerald-400'
                              : 'text-amber-400'
                          }`}
                        >
                          {auditReport.mpRadiusViolations.length}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-white/75">3b. MP #E40032 Red Leak</span>
                        <span
                          className={`font-mono font-bold tabular-nums ${
                            auditReport.mpRedLeakViolations.length === 0
                              ? 'text-emerald-400'
                              : 'text-rose-400'
                          }`}
                        >
                          {auditReport.mpRedLeakViolations.length}
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center justify-between text-white/45">
                      <span>3. MP 0px / #E40032 Check</span>
                      <span className="font-mono">N/A (WE)</span>
                    </div>
                  )}

                  {/* Compact sample breakdown when issues exist */}
                  {totalAuditIssues > 0 && (
                    <div className="pt-1 border-t border-white/[0.06] space-y-1 max-h-[112px] overflow-y-auto no-scrollbar">
                      {[
                        ...auditReport.brokenImages.map((i) => ({
                          kind: 'IMG',
                          tone: 'text-rose-300',
                          ...i,
                        })),
                        ...auditReport.overflowNodes.map((i) => ({
                          kind: 'OVF',
                          tone: 'text-amber-300',
                          ...i,
                        })),
                        ...auditReport.mpRadiusViolations.map((i) => ({
                          kind: 'RAD',
                          tone: 'text-amber-300',
                          ...i,
                        })),
                        ...auditReport.mpRedLeakViolations.map((i) => ({
                          kind: 'RED',
                          tone: 'text-rose-300',
                          ...i,
                        })),
                      ]
                        .slice(0, 6)
                        .map((item, idx) => (
                          <div
                            key={`${item.kind}-${idx}`}
                            className="text-[9.5px] leading-[13px] text-white/65 truncate"
                            title={`${item.kind} <${item.tag}> ${item.detail} ${item.snippet ?? ''}`}
                          >
                            <span className={`font-mono font-bold mr-1 ${item.tone}`}>
                              [{item.kind}]
                            </span>
                            <span className="text-white/85">&lt;{item.tag}&gt;</span>{' '}
                            <span>{item.detail}</span>
                            {item.snippet ? ` · ${item.snippet}` : ''}
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Portal: Figma Onion-Skin Overlay directly onto active 393px phone shell
          NOTE: Placed directly without an opacity/transform wrapper so `mix-blend-mode: difference`
          blends pixel-for-pixel against the underlying phone content. */}
      {mountTarget &&
        overlayUrl &&
        overlayVisible &&
        createPortal(
          <img
            src={overlayUrl}
            alt="Figma Onion-Skin Reference"
            data-uat-qa-ignore="true"
            data-uat-onion-skin="true"
            style={{
              position: 'absolute',
              top: `${offsetY}px`,
              left: 0,
              width: '100%',
              height: 'auto',
              pointerEvents: 'none',
              zIndex: 9998,
              opacity: opacity / 100,
              mixBlendMode: differenceMode ? 'difference' : 'normal',
              userSelect: 'none',
            }}
          />,
          mountTarget
        )}

      {/* Portal: Safe-Margin (12px WE / 0px MP) & Center Grid Guides */}
      {mountTarget &&
        showGuides &&
        createPortal(
          <div
            data-uat-qa-ignore="true"
            data-uat-qa-guides="true"
            style={{
              position: 'absolute',
              inset: 0,
              minHeight: '100%',
              pointerEvents: 'none',
              zIndex: 9997,
            }}
          >
            {isEffectiveMp ? (
              <>
                {/* MP 0px edge-to-edge guides */}
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    left: 0,
                    width: '2px',
                    backgroundColor: 'rgba(139, 92, 246, 0.85)',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    right: 0,
                    width: '2px',
                    backgroundColor: 'rgba(139, 92, 246, 0.85)',
                  }}
                />
                {/* Subtle 8px card gutter reference */}
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    left: 'calc(50% - 4px)',
                    width: '8px',
                    backgroundColor: 'rgba(139, 92, 246, 0.12)',
                    borderLeft: '1px dashed rgba(139, 92, 246, 0.45)',
                    borderRight: '1px dashed rgba(139, 92, 246, 0.45)',
                  }}
                />
              </>
            ) : (
              <>
                {/* WE 12px left & right safe-margin bands */}
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    left: 0,
                    width: '12px',
                    backgroundColor: 'rgba(236, 72, 153, 0.16)',
                    borderRight: '1px dashed rgba(236, 72, 153, 0.8)',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    right: 0,
                    width: '12px',
                    backgroundColor: 'rgba(236, 72, 153, 0.16)',
                    borderLeft: '1px dashed rgba(236, 72, 153, 0.8)',
                  }}
                />
                {/* Center axis line */}
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    left: '50%',
                    width: '1px',
                    borderLeft: '1px dashed rgba(6, 182, 212, 0.6)',
                  }}
                />
              </>
            )}

            {/* Top Guide Pill Badge */}
            <div
              style={{
                position: 'sticky',
                top: '6px',
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              <span
                style={{
                  fontSize: '10px',
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: '9999px',
                  backgroundColor: isEffectiveMp
                    ? 'rgba(109, 40, 217, 0.88)'
                    : 'rgba(190, 24, 93, 0.88)',
                  color: '#FFFFFF',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                }}
              >
                {isEffectiveMp ? 'MP · 0px Edge-to-Edge · 393px' : 'WE · 12px Safe Inset · 393px'}
              </span>
            </div>
          </div>,
          mountTarget
        )}
    </>
  );
};
