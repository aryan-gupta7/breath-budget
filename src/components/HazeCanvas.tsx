import { useEffect, useRef, useState } from 'react';
import type { BandId } from '../../shared/aqi/bands.js';

/**
 * Decorative smog-haze particle layer that reacts to the live AQI band: denser and warmer in worse air.
 * Sits behind the air card only (never behind the impact numbers or the math panel). Hand-written
 * canvas, no library; stops under reduced motion and when the tab is hidden; aria-hidden.
 */
const DENSITY: Record<BandId | 'unknown', number> = {
  unknown: 8,
  good: 6,
  satisfactory: 12,
  moderate: 20,
  poor: 32,
  very_poor: 46,
  severe: 60,
};
const TINT: Record<BandId | 'unknown', string> = {
  unknown: '150,150,150',
  good: '60,160,90',
  satisfactory: '120,180,90',
  moderate: '200,170,40',
  poor: '210,130,50',
  very_poor: '190,70,60',
  severe: '140,40,50',
};

interface P {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  a: number;
}

export default function HazeCanvas({ band }: { band: BandId | null }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [reduced, setReduced] = useState(
    () =>
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = (): void => {
      setReduced(mq.matches);
    };
    mq.addEventListener('change', on);
    return () => {
      mq.removeEventListener('change', on);
    };
  }, []);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (canvas === null || ctx === null || ctx === undefined) return;
    const key = band ?? 'unknown';
    const tint = TINT[key];
    const weak = (navigator.hardwareConcurrency || 4) <= 2;
    const count = Math.round(DENSITY[key] * (weak ? 0.5 : 1));
    let w = 0;
    let h = 0;
    const parts: P[] = [];
    const resize = (): void => {
      const r = canvas.getBoundingClientRect();
      w = Math.max(1, Math.floor(r.width));
      h = Math.max(1, Math.floor(r.height));
      canvas.width = w;
      canvas.height = h;
    };
    resize();
    for (let i = 0; i < count; i++) {
      parts.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 18 + Math.random() * 46,
        vx: 0.08 + Math.random() * 0.2,
        vy: (Math.random() - 0.5) * 0.06,
        a: 0.04 + Math.random() * 0.08,
      });
    }
    const draw = (): void => {
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, `rgba(${tint},${String(p.a)})`);
        g.addColorStop(1, `rgba(${tint},0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    draw(); // static frame: this is also the reduced-motion and weak-device fallback
    if (reduced) return;
    let raf = 0;
    let running = true;
    const tick = (): void => {
      if (!running) return;
      for (const p of parts) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x - p.r > w) p.x = -p.r;
        if (p.y < -p.r) p.y = h + p.r;
        if (p.y - p.r > h) p.y = -p.r;
      }
      draw();
      raf = requestAnimationFrame(tick);
    };
    const onVis = (): void => {
      running = !document.hidden;
      if (running) raf = requestAnimationFrame(tick);
      else cancelAnimationFrame(raf);
    };
    raf = requestAnimationFrame(tick);
    document.addEventListener('visibilitychange', onVis);
    const ro = new ResizeObserver(() => {
      resize();
      draw();
    });
    ro.observe(canvas);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVis);
      ro.disconnect();
    };
  }, [band, reduced]);

  return <canvas ref={ref} className="haze" aria-hidden="true" />;
}
