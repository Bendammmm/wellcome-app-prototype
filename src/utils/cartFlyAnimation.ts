import { getProductById } from '../data/catalog';

export const CART_FLY_START_EVENT = 'wellcome:cart-fly-start';
export const CART_FLY_LAND_EVENT = 'wellcome:cart-fly-land';

export interface CartFlyStartDetail {
  id: string;
  imageSrc: string;
  startRect: DOMRect;
  targetRect: DOMRect;
  targetEl: HTMLElement;
}

export interface CartFlyLandDetail {
  targetEl: HTMLElement;
}

export interface TriggerCartFlyOptions {
  productId?: string;
  imageSrc?: string;
  sourceEl?: HTMLElement | null;
}

let flySequence = 0;

function isElementVisibleInViewport(el: HTMLElement): boolean {
  const style = window.getComputedStyle(el);
  if (
    style.display === 'none' ||
    style.visibility === 'hidden' ||
    parseFloat(style.opacity) <= 0
  ) {
    return false;
  }
  const rect = el.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return false;
  return (
    rect.bottom > 0 &&
    rect.top < window.innerHeight &&
    rect.right > 0 &&
    rect.left < window.innerWidth
  );
}

function findProductImageInScope(container: Element): HTMLImageElement | null {
  const imgs = container.querySelectorAll<HTMLImageElement>('img');
  for (const img of imgs) {
    const style = window.getComputedStyle(img);
    if (style.display === 'none' || style.visibility === 'hidden') continue;
    const rect = img.getBoundingClientRect();
    if (rect.width >= 36 && rect.height >= 36) {
      return img;
    }
  }
  return null;
}

function resolveStartOrigin(
  sourceEl: HTMLElement | null | undefined,
  productId?: string,
  explicitImageSrc?: string
): { startRect: DOMRect; imageSrc: string } | null {
  let matchedImg: HTMLImageElement | null = null;

  if (sourceEl) {
    const cardContainer = sourceEl.closest(
      '[data-product-card], article, li, [data-fly-scope]'
    );
    if (cardContainer) {
      matchedImg = findProductImageInScope(cardContainer);
    }

    if (!matchedImg) {
      let current: HTMLElement | null = sourceEl.parentElement;
      for (let depth = 0; depth < 5 && current; depth += 1) {
        matchedImg = findProductImageInScope(current);
        if (matchedImg) break;
        current = current.parentElement;
      }
    }
  }

  if (matchedImg) {
    const imgSrc = explicitImageSrc || matchedImg.currentSrc || matchedImg.src;
    const rect = matchedImg.getBoundingClientRect();
    if (imgSrc && rect.width > 0 && rect.height > 0) {
      return { startRect: rect, imageSrc: imgSrc };
    }
  }

  const fallbackImgSrc =
    explicitImageSrc || (productId ? getProductById(productId)?.image : '');
  const fallbackRect = sourceEl?.getBoundingClientRect();

  if (
    fallbackImgSrc &&
    fallbackRect &&
    fallbackRect.width > 0 &&
    fallbackRect.height > 0
  ) {
    return { startRect: fallbackRect, imageSrc: fallbackImgSrc };
  }

  return null;
}

function resolveTargetCartElement(
  sourceEl?: HTMLElement | null
): HTMLElement | null {
  const scope: ParentNode =
    sourceEl?.closest('main.app-viewport-shell') || document;
  const candidates = Array.from(
    scope.querySelectorAll<HTMLElement>('[data-cart-fly-target="true"]')
  );

  const visibleTargets = candidates.filter(isElementVisibleInViewport);
  if (visibleTargets.length === 0) return null;

  // Prefer the last visible target in DOM order so active drawers/sheets take priority over underlying bars
  return visibleTargets[visibleTargets.length - 1];
}

export function dispatchCartFlyLand(targetEl: HTMLElement): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (document.getElementById('__qa-freeze-style')) return;

  window.dispatchEvent(
    new CustomEvent<CartFlyLandDetail>(CART_FLY_LAND_EVENT, {
      detail: { targetEl },
    })
  );

  if (typeof targetEl.animate === 'function') {
    targetEl.getAnimations().forEach((anim) => anim.cancel());
    targetEl.animate(
      [
        { transform: 'translate3d(0, 0, 0) scale(1)', offset: 0 },
        { transform: 'translate3d(0, 4.5px, 0) scale(0.95)', offset: 0.38 },
        { transform: 'translate3d(0, -1.2px, 0) scale(1.02)', offset: 0.72 },
        { transform: 'translate3d(0, 0, 0) scale(1)', offset: 1 },
      ],
      {
        duration: 280,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      }
    );

    const badgeEl = targetEl.querySelector<HTMLElement>('[data-cart-badge="true"]');
    if (badgeEl && typeof badgeEl.animate === 'function') {
      badgeEl.getAnimations().forEach((anim) => anim.cancel());
      badgeEl.animate(
        [
          { transform: 'scale(1)', offset: 0 },
          { transform: 'scale(1.26)', offset: 0.42 },
          { transform: 'scale(0.96)', offset: 0.76 },
          { transform: 'scale(1)', offset: 1 },
        ],
        {
          duration: 280,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        }
      );
    }
  }
}

export function triggerCartFly(opts: TriggerCartFlyOptions): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (document.getElementById('__qa-freeze-style')) return;

  const targetEl = resolveTargetCartElement(opts.sourceEl);
  if (!targetEl) return;

  const origin = resolveStartOrigin(opts.sourceEl, opts.productId, opts.imageSrc);
  if (!origin) return;

  const targetRect = targetEl.getBoundingClientRect();
  if (targetRect.width <= 0 || targetRect.height <= 0) return;

  const id = `cart-fly-${++flySequence}-${Date.now()}`;

  window.dispatchEvent(
    new CustomEvent<CartFlyStartDetail>(CART_FLY_START_EVENT, {
      detail: {
        id,
        imageSrc: origin.imageSrc,
        startRect: origin.startRect,
        targetRect,
        targetEl,
      },
    })
  );
}
