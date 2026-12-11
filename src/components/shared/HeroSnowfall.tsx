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
  const depth: 0 | 1 | 2 = depthRoll < 0.45 ? 0 : depthRoll < 0.8 ? 1 : 2;

  const radius =
    depth === 0
      ? 1.4 + Math.random() * 0.8
      : depth === 1
        ? 2.2 + Math.random() * 1.1
        : 3.1 + Math.random() * 1.3;

  const speedY =
    depth === 0
      ? 0.26 + Math.random() * 0.16
      : depth === 1
        ? 0.4 + Math.random() * 0.18
        : 0.56 + Math.random() * 0.18;

  const opacity =
    depth === 0
      ? 0.14 + Math.random() * 0.12
      : depth === 1
        ? 0.22 + Math.random() * 0.15
        : 0.32 + Math.random() * 0.17;

  return {
    x: Math.random() * Math.max(width, 1),
    y: scatterY ? Math.random() * Math.max(height, 1) : -8 - Math.random() * 16,
    radius,
    speedY,
    swayAmp: 0.16 + depth * 0.11 + Math.random() * 0.14,
    swayFreq: 0.01 + Math.random() * 0.012,
    phase: Math.random() * Math.PI * 2,
    opacity,
    depth,
    isStar: depth === 2 && Math.random() < 0.4,
    rotation: Math.random() * Math.PI,
    rotSpeed: (Math.random() - 0.5) * 0.01,
  };
}

function drawSoftFlake(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  opacity: number
) {
  const outerR = r * 1.85;
  const grad = ctx.createRadialGradient(x, y, 0, x, y, outerR);
  grad.addColorStop(0, `rgba(255, 255, 255, ${opacity.toFixed(3)})`);
  grad.addColorStop(0.42, `rgba(255, 255, 255, ${(opacity * 0.48).toFixed(3)})`);
  grad.addColorStop(0.78, `rgba(255, 255, 255, ${(opacity * 0.12).toFixed(3)})`);
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, outerR, 0, Math.PI * 2);
  ctx.fill();
}

function drawSixPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rotation: number,
  opacity: number
) {
  // Subtle feathered aura behind the crystal
  drawSoftFlake(ctx, x, y, r * 0.85, opacity * 0.45);

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.strokeStyle = `rgba(255, 255, 255, ${(opacity * 0.82).toFixed(3)})`;
  ctx.lineWidth = 0.65;
  ctx.lineCap = 'round';
  const arm = r * 1.15;
  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI) / 3;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    ctx.beginPath();
    ctx.moveTo(-cos * arm, -sin * arm);
    ctx.lineTo(cos * arm, sin * arm);
    ctx.stroke();

    // Delicate crystalline side branches on both ends
    if (r >= 3.4) {
      const branchPos = arm * 0.62;
      const branchLen = r * 0.34;
      for (const dir of [-1, 1]) {
        const bx = cos * branchPos * dir;
        const by = sin * branchPos * dir;
        for (const side of [-1, 1]) {
          const bAngle = angle + (dir === -1 ? Math.PI : 0) + side * (Math.PI / 3.4);
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + Math.cos(bAngle) * branchLen, by + Math.sin(bAngle) * branchLen);
          ctx.stroke();
        }
      }
    }
  }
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
          drawSoftFlake(ctx, f.x, f.y, f.radius, f.opacity);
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
