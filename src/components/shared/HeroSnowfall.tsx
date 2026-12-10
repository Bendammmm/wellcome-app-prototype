import React, { useEffect, useRef, useState } from 'react';

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  opacity: number;
  depth: 0 | 1 | 2;
  isStar: boolean;
  rotation: number;
  rotSpeed: number;
}

const FLAKE_COUNT = 38;

function isMotionBlocked(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return true;
  if (document.getElementById('__qa-freeze-style')) return true;
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

function createFlake(width: number, height: number, scatterY: boolean): Snowflake {
  const depthRoll = Math.random();
  const depth: 0 | 1 | 2 = depthRoll < 0.42 ? 0 : depthRoll < 0.78 ? 1 : 2;

  const radius =
    depth === 0
      ? 1.2 + Math.random() * 0.6
      : depth === 1
        ? 1.8 + Math.random() * 0.7
        : 2.5 + Math.random() * 0.9;

  const speedY =
    depth === 0
      ? 0.35 + Math.random() * 0.18
      : depth === 1
        ? 0.52 + Math.random() * 0.22
        : 0.72 + Math.random() * 0.23;

  const opacity =
    depth === 0
      ? 0.28 + Math.random() * 0.2
      : depth === 1
        ? 0.45 + Math.random() * 0.22
        : 0.62 + Math.random() * 0.2;

  return {
    x: Math.random() * Math.max(width, 1),
    y: scatterY ? Math.random() * Math.max(height, 1) : -6 - Math.random() * 14,
    radius,
    speedY,
    swayAmp: 0.18 + depth * 0.12 + Math.random() * 0.15,
    swayFreq: 0.012 + Math.random() * 0.014,
    phase: Math.random() * Math.PI * 2,
    opacity,
    depth,
    isStar: depth === 2 && Math.random() < 0.45,
    rotation: Math.random() * Math.PI,
    rotSpeed: (Math.random() - 0.5) * 0.012,
  };
}

function drawSixPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rotation: number,
  opacity: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.strokeStyle = `rgba(255, 255, 255, ${opacity})`;
  ctx.lineWidth = 0.85;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI) / 3;
    const dx = Math.cos(angle) * r * 1.15;
    const dy = Math.sin(angle) * r * 1.15;
    ctx.beginPath();
    ctx.moveTo(-dx, -dy);
    ctx.lineTo(dx, dy);
    ctx.stroke();
  }
  ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(opacity + 0.12, 0.9)})`;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Lightweight festive snowfall overlay for the MP Hero banner.
 * Automatically disables itself under Visual QA freeze mode or prefers-reduced-motion.
 */
export const HeroSnowfall: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [disabled, setDisabled] = useState<boolean>(() => isMotionBlocked());

  useEffect(() => {
    const syncBlocked = () => setDisabled(isMotionBlocked());
    syncBlocked();

    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    mq?.addEventListener?.('change', syncBlocked);

    const headObserver = new MutationObserver(syncBlocked);
    if (document.head) {
      headObserver.observe(document.head, { childList: true });
    }

    return () => {
      mq?.removeEventListener?.('change', syncBlocked);
      headObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    if (disabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = canvas.clientWidth || 393;
    let height = canvas.clientHeight || 291;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = canvas.clientWidth || 393;
      height = canvas.clientHeight || 291;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const flakes: Snowflake[] = Array.from({ length: FLAKE_COUNT }, () =>
      createFlake(width, height, true)
    );

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let rafId = 0;
    let tick = 0;

    const render = () => {
      if (isMotionBlocked()) {
        ctx.clearRect(0, 0, width, height);
        setDisabled(true);
        return;
      }

      tick += 1;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speedY;
        f.x += Math.sin(tick * f.swayFreq + f.phase) * f.swayAmp;
        f.rotation += f.rotSpeed;

        if (f.y > height + 8) {
          flakes[i] = createFlake(width, height, false);
          continue;
        }
        if (f.x < -8) f.x = width + 6;
        if (f.x > width + 8) f.x = -6;

        if (f.isStar) {
          drawSixPointStar(ctx, f.x, f.y, f.radius, f.rotation, f.opacity);
        } else {
          if (f.depth >= 1) {
            ctx.fillStyle = `rgba(255, 255, 255, ${(f.opacity * 0.28).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.radius * 1.9, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [disabled]);

  if (disabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full z-[15]"
    />
  );
};
