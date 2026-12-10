import { useEffect } from 'react';

const IOS_EASE = 'cubic-bezier(0.32, 0.72, 0, 1)';
const BOUNCE_DURATION_MS = 360;
const WHEEL_IDLE_MS = 110;
const MAX_PULL_X = 28;
const MAX_PULL_Y = 24;
const TOUCH_RESISTANCE = 120;
const WHEEL_RESISTANCE = 160;

function damp(overshoot: number, maxPull: number, resistance: number): number {
  if (overshoot === 0) return 0;
  const sign = overshoot > 0 ? 1 : -1;
  return sign * maxPull * (1 - Math.exp(-Math.abs(overshoot) / resistance));
}

function isMotionDisabled(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return true;
  if (document.getElementById('__qa-freeze-style')) return true;
  if (
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return true;
  }
  return false;
}

function isSnapMandatory(el: HTMLElement): boolean {
  if (el.classList.contains('snap-mandatory')) return true;
  const snap = window.getComputedStyle(el).scrollSnapType;
  return snap.includes('mandatory');
}

function getScrollMetrics(el: Element): {
  scrollLeft: number;
  scrollTop: number;
  maxScrollX: number;
  maxScrollY: number;
} {
  if (
    el === document.scrollingElement ||
    el === document.documentElement ||
    el === document.body
  ) {
    const docEl = document.scrollingElement || document.documentElement;
    return {
      scrollLeft: docEl.scrollLeft,
      scrollTop: docEl.scrollTop,
      maxScrollX: Math.max(0, docEl.scrollWidth - window.innerWidth),
      maxScrollY: Math.max(0, docEl.scrollHeight - window.innerHeight),
    };
  }
  const htmlEl = el as HTMLElement;
  return {
    scrollLeft: htmlEl.scrollLeft,
    scrollTop: htmlEl.scrollTop,
    maxScrollX: Math.max(0, htmlEl.scrollWidth - htmlEl.clientWidth),
    maxScrollY: Math.max(0, htmlEl.scrollHeight - htmlEl.clientHeight),
  };
}

function findHorizontalScroller(start: EventTarget | null): HTMLElement | null {
  let node = start instanceof Element ? start : null;
  while (node && node !== document.body && node !== document.documentElement) {
    if (node instanceof HTMLElement) {
      const style = window.getComputedStyle(node);
      const ox = style.overflowX;
      if ((ox === 'auto' || ox === 'scroll') && node.scrollWidth > node.clientWidth + 2) {
        return node;
      }
    }
    node = node.parentElement;
  }
  return null;
}

function findVerticalScroller(start: EventTarget | null): Element | null {
  let node = start instanceof Element ? start : null;
  const insideModal = node ? Boolean(node.closest('.fixed.inset-0')) : false;

  while (node && node !== document.body && node !== document.documentElement) {
    if (node instanceof HTMLElement) {
      const style = window.getComputedStyle(node);
      const oy = style.overflowY;
      if (
        (oy === 'auto' || oy === 'scroll') &&
        node.scrollHeight > node.clientHeight + 2
      ) {
        return node;
      }
    }
    node = node.parentElement;
  }

  if (insideModal) return null;

  const docEl = document.scrollingElement || document.documentElement;
  if (docEl.scrollHeight > window.innerHeight + 2) {
    return docEl;
  }
  return null;
}

/**
 * Resolve non-fixed, non-sticky content elements to translate during overscroll.
 * Iron rule: NEVER transform `.app-viewport-shell` directly so `.app-fixed-bar`
 * and `position: fixed` elements never shift their containing block.
 */
function getElasticTargets(scroller: Element): HTMLElement[] {
  const collectNonFixedChildren = (container: Element | null): HTMLElement[] => {
    if (!container) return [];
    const result: HTMLElement[] = [];
    for (let i = 0; i < container.children.length; i++) {
      const child = container.children[i];
      if (!(child instanceof HTMLElement)) continue;
      if (child.classList.contains('app-fixed-bar')) continue;
      const pos = window.getComputedStyle(child).position;
      if (pos === 'fixed' || pos === 'sticky') continue;
      result.push(child);
    }
    return result;
  };

  if (
    scroller === document.scrollingElement ||
    scroller === document.documentElement ||
    scroller === document.body
  ) {
    const shell = document.querySelector('.app-viewport-shell');
    const pageRoot = shell?.firstElementChild ?? null;
    const targets = collectNonFixedChildren(pageRoot);
    return targets.length > 0 ? targets : collectNonFixedChildren(shell);
  }

  if (scroller.classList.contains('app-viewport-scroller')) {
    const pageRoot = scroller.firstElementChild;
    const targets = collectNonFixedChildren(pageRoot);
    return targets.length > 0 ? targets : collectNonFixedChildren(scroller);
  }

  return collectNonFixedChildren(scroller);
}

interface ActiveBounceState {
  scroller: Element;
  targets: HTMLElement[];
  dx: number;
  dy: number;
  rawOvershoot: number;
  axis: 'x' | 'y';
  cleanupTimer: number | null;
}

export function useIosElasticScroll(): void {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    let activeState: ActiveBounceState | null = null;
    let wheelIdleTimer: number | null = null;

    const clearInlineStyles = (targets: HTMLElement[]) => {
      for (const el of targets) {
        el.style.transform = '';
        el.style.transition = '';
      }
    };

    const applyTransform = (
      scroller: Element,
      axis: 'x' | 'y',
      offset: number,
      rawOvershoot: number
    ) => {
      if (activeState && activeState.scroller !== scroller) {
        if (activeState.cleanupTimer !== null) {
          window.clearTimeout(activeState.cleanupTimer);
        }
        clearInlineStyles(activeState.targets);
        activeState = null;
      }

      const targets = activeState?.targets ?? getElasticTargets(scroller);
      if (targets.length === 0) return;

      const dx = axis === 'x' ? offset : 0;
      const dy = axis === 'y' ? offset : 0;

      if (activeState?.cleanupTimer) {
        window.clearTimeout(activeState.cleanupTimer);
      }

      for (const el of targets) {
        el.style.transition = 'none';
        el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
      }

      activeState = {
        scroller,
        targets,
        dx,
        dy,
        rawOvershoot,
        axis,
        cleanupTimer: null,
      };
    };

    const bounceBack = () => {
      if (!activeState) return;
      const state = activeState;
      const { targets } = state;

      if (state.cleanupTimer !== null) {
        window.clearTimeout(state.cleanupTimer);
      }

      const cleanup = () => {
        if (state.cleanupTimer !== null) {
          window.clearTimeout(state.cleanupTimer);
          state.cleanupTimer = null;
        }
        clearInlineStyles(targets);
        if (activeState === state) {
          activeState = null;
        }
      };

      for (const el of targets) {
        el.style.transition = `transform ${BOUNCE_DURATION_MS}ms ${IOS_EASE}`;
        el.style.transform = 'translate3d(0px, 0px, 0)';
        const onEnd = (ev: TransitionEvent) => {
          if (ev.target === el && ev.propertyName === 'transform') {
            el.removeEventListener('transitionend', onEnd);
            cleanup();
          }
        };
        el.addEventListener('transitionend', onEnd);
      }

      state.cleanupTimer = window.setTimeout(cleanup, BOUNCE_DURATION_MS + 40);
    };

    // 1. Desktop trackpad / wheel overscroll
    const onWheel = (e: WheelEvent) => {
      if (isMotionDisabled()) return;

      const isHorizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      const delta = isHorizontal ? e.deltaX : e.deltaY;
      if (Math.abs(delta) < 0.5) return;

      if (isHorizontal) {
        const scroller = findHorizontalScroller(e.target);
        if (!scroller) return;
        const { scrollLeft, maxScrollX } = getScrollMetrics(scroller);
        const atLeft = scrollLeft <= 1;
        const atRight = scrollLeft >= maxScrollX - 1;

        if (isSnapMandatory(scroller) && !(atLeft && e.deltaX < 0) && !(atRight && e.deltaX > 0)) {
          return;
        }

        const alreadyBouncing =
          activeState?.scroller === scroller && activeState.axis === 'x';
        const pushingBoundary =
          (atLeft && e.deltaX < 0) || (atRight && e.deltaX > 0);

        if (!pushingBoundary && !alreadyBouncing) return;

        const prevRaw = alreadyBouncing ? activeState!.rawOvershoot : 0;
        let nextRaw = prevRaw - e.deltaX;
        if (atLeft && nextRaw < 0) nextRaw = 0;
        if (atRight && nextRaw > 0) nextRaw = 0;

        if (nextRaw === 0) {
          bounceBack();
          return;
        }

        const damped = damp(nextRaw, MAX_PULL_X, WHEEL_RESISTANCE);
        applyTransform(scroller, 'x', damped, nextRaw);
      } else {
        const scroller = findVerticalScroller(e.target);
        if (!scroller) return;
        const { scrollTop, maxScrollY } = getScrollMetrics(scroller);
        const atTop = scrollTop <= 1;
        const atBottom = scrollTop >= maxScrollY - 1;

        const alreadyBouncing =
          activeState?.scroller === scroller && activeState.axis === 'y';
        const pushingBoundary =
          (atTop && e.deltaY < 0) || (atBottom && e.deltaY > 0);

        if (!pushingBoundary && !alreadyBouncing) return;

        const prevRaw = alreadyBouncing ? activeState!.rawOvershoot : 0;
        let nextRaw = prevRaw - e.deltaY;
        if (atTop && nextRaw < 0) nextRaw = 0;
        if (atBottom && nextRaw > 0) nextRaw = 0;

        if (nextRaw === 0) {
          bounceBack();
          return;
        }

        const damped = damp(nextRaw, MAX_PULL_Y, WHEEL_RESISTANCE);
        applyTransform(scroller, 'y', damped, nextRaw);
      }

      if (wheelIdleTimer !== null) {
        window.clearTimeout(wheelIdleTimer);
      }
      wheelIdleTimer = window.setTimeout(() => {
        wheelIdleTimer = null;
        bounceBack();
      }, WHEEL_IDLE_MS);
    };

    // 2. Touch drag overscroll
    let touchTracking: {
      startX: number;
      startY: number;
      lastX: number;
      lastY: number;
      axis: 'x' | 'y' | null;
      scroller: Element | null;
      rawOvershoot: number;
    } | null = null;

    const onTouchStart = (e: TouchEvent) => {
      if (isMotionDisabled() || e.touches.length !== 1) return;
      const t = e.touches[0];
      touchTracking = {
        startX: t.clientX,
        startY: t.clientY,
        lastX: t.clientX,
        lastY: t.clientY,
        axis: null,
        scroller: null,
        rawOvershoot: 0,
      };
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!touchTracking || e.touches.length !== 1) return;
      const t = e.touches[0];
      const totalDx = t.clientX - touchTracking.startX;
      const totalDy = t.clientY - touchTracking.startY;
      const stepDx = t.clientX - touchTracking.lastX;
      const stepDy = t.clientY - touchTracking.lastY;
      touchTracking.lastX = t.clientX;
      touchTracking.lastY = t.clientY;

      if (!touchTracking.axis) {
        if (Math.abs(totalDx) < 5 && Math.abs(totalDy) < 5) return;
        touchTracking.axis = Math.abs(totalDx) > Math.abs(totalDy) ? 'x' : 'y';
        touchTracking.scroller =
          touchTracking.axis === 'x'
            ? findHorizontalScroller(e.target)
            : findVerticalScroller(e.target);
      }

      const scroller = touchTracking.scroller;
      if (!scroller) return;

      if (touchTracking.axis === 'x') {
        const htmlScroller = scroller as HTMLElement;
        const { scrollLeft, maxScrollX } = getScrollMetrics(htmlScroller);
        const atLeft = scrollLeft <= 1;
        const atRight = scrollLeft >= maxScrollX - 1;

        if (
          isSnapMandatory(htmlScroller) &&
          !(atLeft && stepDx > 0) &&
          !(atRight && stepDx < 0)
        ) {
          return;
        }

        const pullingBoundary =
          (atLeft && stepDx > 0) ||
          (atRight && stepDx < 0) ||
          touchTracking.rawOvershoot !== 0;
        if (!pullingBoundary) return;

        touchTracking.rawOvershoot += stepDx;
        if (atLeft && touchTracking.rawOvershoot < 0) touchTracking.rawOvershoot = 0;
        if (atRight && touchTracking.rawOvershoot > 0) touchTracking.rawOvershoot = 0;

        const damped = damp(touchTracking.rawOvershoot, MAX_PULL_X, TOUCH_RESISTANCE);
        applyTransform(htmlScroller, 'x', damped, touchTracking.rawOvershoot);
      } else {
        const { scrollTop, maxScrollY } = getScrollMetrics(scroller);
        const atTop = scrollTop <= 1;
        const atBottom = scrollTop >= maxScrollY - 1;

        const pullingBoundary =
          (atTop && stepDy > 0) ||
          (atBottom && stepDy < 0) ||
          touchTracking.rawOvershoot !== 0;
        if (!pullingBoundary) return;

        touchTracking.rawOvershoot += stepDy;
        if (atTop && touchTracking.rawOvershoot < 0) touchTracking.rawOvershoot = 0;
        if (atBottom && touchTracking.rawOvershoot > 0) touchTracking.rawOvershoot = 0;

        const damped = damp(touchTracking.rawOvershoot, MAX_PULL_Y, TOUCH_RESISTANCE);
        applyTransform(scroller, 'y', damped, touchTracking.rawOvershoot);
      }
    };

    const onTouchEnd = () => {
      if (!touchTracking) return;
      const hadOvershoot = touchTracking.rawOvershoot !== 0;
      touchTracking = null;
      if (hadOvershoot) {
        bounceBack();
      }
    };

    // 3. Desktop mouse drag on horizontal strips
    let mouseDrag: {
      scroller: HTMLElement;
      startX: number;
      startScrollLeft: number;
      engaged: boolean;
      rawOvershoot: number;
    } | null = null;

    const onPointerDown = (e: PointerEvent) => {
      if (isMotionDisabled() || e.pointerType !== 'mouse' || e.button !== 0) return;
      const target = e.target as Element | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      const scroller = findHorizontalScroller(e.target);
      if (!scroller || isSnapMandatory(scroller)) return;
      mouseDrag = {
        scroller,
        startX: e.clientX,
        startScrollLeft: scroller.scrollLeft,
        engaged: false,
        rawOvershoot: 0,
      };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!mouseDrag) return;
      const dx = e.clientX - mouseDrag.startX;
      if (!mouseDrag.engaged && Math.abs(dx) < 6) return;
      mouseDrag.engaged = true;

      const { scroller, startScrollLeft } = mouseDrag;
      const maxScrollX = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
      const targetScroll = startScrollLeft - dx;

      if (targetScroll < 0) {
        scroller.scrollLeft = 0;
        mouseDrag.rawOvershoot = -targetScroll;
        const damped = damp(mouseDrag.rawOvershoot, MAX_PULL_X, TOUCH_RESISTANCE);
        applyTransform(scroller, 'x', damped, mouseDrag.rawOvershoot);
      } else if (targetScroll > maxScrollX) {
        scroller.scrollLeft = maxScrollX;
        mouseDrag.rawOvershoot = maxScrollX - targetScroll;
        const damped = damp(mouseDrag.rawOvershoot, MAX_PULL_X, TOUCH_RESISTANCE);
        applyTransform(scroller, 'x', damped, mouseDrag.rawOvershoot);
      } else {
        scroller.scrollLeft = targetScroll;
        if (mouseDrag.rawOvershoot !== 0) {
          mouseDrag.rawOvershoot = 0;
          applyTransform(scroller, 'x', 0, 0);
        }
      }
    };

    const onPointerUp = () => {
      if (!mouseDrag) return;
      const hadOvershoot = mouseDrag.rawOvershoot !== 0;
      mouseDrag = null;
      if (hadOvershoot) {
        bounceBack();
      }
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      if (wheelIdleTimer !== null) {
        window.clearTimeout(wheelIdleTimer);
      }
      if (activeState?.cleanupTimer !== null && activeState?.cleanupTimer !== undefined) {
        window.clearTimeout(activeState.cleanupTimer);
      }
      if (activeState) {
        clearInlineStyles(activeState.targets);
      }
    };
  }, []);
}
