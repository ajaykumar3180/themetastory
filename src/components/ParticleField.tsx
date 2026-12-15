import React, { useEffect, useRef } from 'react';

/* A small canvas particle system. The same points re-form for each chapter:
   orbit (engine) → funnel (ads) → rising curve (profit) → constellation (reveal). */
const N = 70;
const W = 340;
const H = 370;

const target = (chapter: number, i: number, t: number): [number, number] => {
  const u = i / N;
  const flow = (u + t * 0.09) % 1;
  if (chapter === 0) {
    const ring = i % 3;
    const a = u * Math.PI * 6 + t * (0.5 - ring * 0.12);
    return [170 + Math.cos(a) * (76 + ring * 34), 185 + Math.sin(a) * (28 + ring * 16)];
  }
  if (chapter === 1) {
    const spread = 170 * (1 - flow) + 14;
    return [170 + Math.sin(i * 12.9) * spread, flow * 370];
  }
  if (chapter === 2) {
    return [flow * 340, 190 - Math.pow(flow, 1.6) * 150 + Math.sin(i * 7.3 + t) * 12];
  }
  return [
    ((Math.sin(i * 91.7) + 1) / 2) * 340 + Math.sin(t * 0.6 + i) * 8,
    ((Math.sin(i * 47.3) + 1) / 2) * 370 + Math.cos(t * 0.5 + i) * 8,
  ];
};

export const ParticleField: React.FC<{ chapter: number; running: boolean }> = ({ chapter, running }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const points = useRef(Array.from({ length: N }, () => ({ x: 170, y: 185 })));
  const clock = useRef(0);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    let raf = 0;
    let last = performance.now();

    const draw = (ease: number) => {
      ctx.clearRect(0, 0, W, H);
      const p = points.current;
      p.forEach((pt, i) => {
        const [x, y] = target(chapter, i, clock.current);
        // streams wrap around; don't drag a particle across the whole board when it does
        const wrapped = Math.abs(y - pt.y) > 260 || Math.abs(x - pt.x) > 260;
        const k = wrapped && (chapter === 1 || chapter === 2) ? 1 : ease;
        pt.x += (x - pt.x) * k;
        pt.y += (y - pt.y) * k;
      });
      ctx.lineWidth = 0.5;
      const maxDistSq = 38 * 38;
      for (let i = 0; i < N; i++) {
        const pi = p[i];
        for (let j = i + 1; j < N; j++) {
          const dx = pi.x - p[j].x;
          const dy = pi.y - p[j].y;
          const d2 = dx * dx + dy * dy;
          if (d2 > maxDistSq) continue;
          const dist = Math.sqrt(d2);
          ctx.strokeStyle = `rgba(1,30,124,${0.22 * (1 - dist / 38)})`;
          ctx.beginPath();
          ctx.moveTo(pi.x, pi.y);
          ctx.lineTo(p[j].x, p[j].y);
          ctx.stroke();
        }
      }

      // Batch dots into 2 path fills (blue + gold) instead of 70 draw calls per frame
      ctx.fillStyle = 'rgba(1,30,124,0.4)';
      ctx.beginPath();
      for (let i = 0; i < N; i++) {
        if (i % 7 === 0) continue;
        const { x, y } = p[i];
        ctx.moveTo(x + 1.1, y);
        ctx.arc(x, y, 1.1, 0, Math.PI * 2);
      }
      ctx.fill();

      ctx.fillStyle = 'rgba(229,185,70,0.95)';
      ctx.beginPath();
      for (let i = 0; i < N; i += 7) {
        const { x, y } = p[i];
        ctx.moveTo(x + 1.8, y);
        ctx.arc(x, y, 1.8, 0, Math.PI * 2);
      }
      ctx.fill();
    };

    if (!running) {
      draw(1);
      return;
    }
    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      clock.current += dt;
      draw(1 - Math.pow(0.004, dt));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [chapter, running]);

  return <canvas ref={ref} aria-hidden="true" className="absolute inset-0 h-full w-full" />;
};
