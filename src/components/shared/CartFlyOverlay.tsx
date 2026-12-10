import React, { useEffect, useRef } from 'react';
import {
  CART_FLY_START_EVENT,
  dispatchCartFlyLand,
  type CartFlyStartDetail,
} from '../../utils/cartFlyAnimation';

const FLY_DURATION_MS = 540;

export const CartFlyOverlay: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const rafIds = new Set<number>();
    const activeNodes = new Set<HTMLElement>();

    const handleFlyStart = (event: Event) => {
      const container = containerRef.current;
      if (!container) return;
      if (document.getElementById('__qa-freeze-style')) return;

      const detail = (event as CustomEvent<CartFlyStartDetail>).detail;
      if (!detail) return;

      const { imageSrc, startRect, targetRect, targetEl } = detail;

      const startSize = Math.min(
        Math.max(Math.min(startRect.width, startRect.height), 44),
        72
      );
      const endSize = 18;

      const startCenterX = startRect.left + startRect.width / 2;
      const startCenterY = startRect.top + startRect.height / 2;
      const targetCenterX = targetRect.left + targetRect.width / 2;
      const targetCenterY = targetRect.top + targetRect.height / 2;

      const ctrlX = startCenterX + (targetCenterX - startCenterX) * 0.38;
      const ctrlY =
        Math.min(startCenterY, targetCenterY) -
        Math.max(48, Math.abs(targetCenterX - startCenterX) * 0.22);

      const flyNode = document.createElement('img');
      flyNode.src = imageSrc;
      flyNode.alt = '';
      flyNode.decoding = 'async';
      flyNode.style.position = 'fixed';
      flyNode.style.left = '0px';
      flyNode.style.top = '0px';
      flyNode.style.width = `${startSize}px`;
      flyNode.style.height = `${startSize}px`;
      flyNode.style.borderRadius = '0%';
      flyNode.style.objectFit = 'cover';
      flyNode.style.backgroundColor = '#ffffff';
      flyNode.style.boxShadow = '0 6px 18px rgba(0, 0, 0, 0.18)';
      flyNode.style.pointerEvents = 'none';
      flyNode.style.willChange = 'transform, border-radius, width, height';
      flyNode.style.transform = `translate3d(${startCenterX - startSize / 2}px, ${
        startCenterY - startSize / 2
      }px, 0)`;

      container.appendChild(flyNode);
      activeNodes.add(flyNode);

      const startTime = performance.now();

      const step = (now: number) => {
        if (document.getElementById('__qa-freeze-style')) {
          flyNode.remove();
          activeNodes.delete(flyNode);
          return;
        }

        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / FLY_DURATION_MS);
        const u = 0.25 * t + 0.75 * t * t;

        const oneMinusU = 1 - u;
        const x =
          oneMinusU * oneMinusU * startCenterX +
          2 * oneMinusU * u * ctrlX +
          u * u * targetCenterX;
        const y =
          oneMinusU * oneMinusU * startCenterY +
          2 * oneMinusU * u * ctrlY +
          u * u * targetCenterY;

        const currentSize = startSize + (endSize - startSize) * u;
        const radiusPct = Math.min(50, (t / 0.7) * 50);

        flyNode.style.width = `${currentSize}px`;
        flyNode.style.height = `${currentSize}px`;
        flyNode.style.borderRadius = `${radiusPct}%`;
        flyNode.style.transform = `translate3d(${x - currentSize / 2}px, ${
          y - currentSize / 2
        }px, 0)`;

        if (t < 1) {
          const nextId = window.requestAnimationFrame(step);
          rafIds.add(nextId);
        } else {
          flyNode.remove();
          activeNodes.delete(flyNode);
          dispatchCartFlyLand(targetEl);
        }
      };

      const initialId = window.requestAnimationFrame(step);
      rafIds.add(initialId);
    };

    window.addEventListener(CART_FLY_START_EVENT, handleFlyStart);

    return () => {
      window.removeEventListener(CART_FLY_START_EVENT, handleFlyStart);
      rafIds.forEach((id) => window.cancelAnimationFrame(id));
      rafIds.clear();
      activeNodes.forEach((node) => node.remove());
      activeNodes.clear();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 z-[9999] pointer-events-none overflow-hidden"
    />
  );
};
