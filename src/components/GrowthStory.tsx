import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { siteData } from '../data/siteData';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { useAnimatedMetricRef } from '../hooks/useScrollReveal';
import { ParticleField } from './ParticleField';
import './GrowthStory.css';

/* One stage, four chapters. Five glass slabs persist across chapters and morph
   from growth nodes → ad devices → profit dashboard → brand gallery.
   Figures come from siteData; the profit chapter uses the P&L calculator's sample order. */

const brands = siteData.brandPortfolio.items;
const hookTest = siteData.telemetryCard.stages[1];
const milestones = siteData.proofStrip.milestones;
const order = siteData.pnlCalculator.defaults;
const profit =
  order.orderValue - order.productCost - order.shippingCost - order.rtoCost - order.adSpendPerOrder;
const roas = `${(order.orderValue / order.adSpendPerOrder).toFixed(1)}×`;
const marginPct = `${Math.round((profit / order.orderValue) * 100)}%`;
const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

const CHAPTERS = [
  {
    id: 'Engine', ms: 3500,
    title: ['Every great brand', 'needs an engine.'],
    copy: 'We build the systems that turn ambitious brands into scalable businesses.',
  },
  {
    id: 'Ads', ms: 3500,
    title: ['Attention is good.', 'Conversions are better.'],
    copy: 'Creative strategy and performance advertising designed to turn attention into action.',
  },
  {
    id: 'Profit', ms: 3500,
    title: ['Revenue is vanity.', 'Profit is reality.'],
    copy: 'We focus on the numbers that actually matter to your business.',
  },
  {
    id: 'Reveal', ms: 3500,
    title: ['This is what', 'growth looks like.'],
    copy: 'Real strategies. Measurable outcomes. Stories worth telling.',
  },
];

const BOARD_W = 340;
const BOARD_H = 370;

/* [x, y, width, height, rotateY, radius] for each slab in each chapter */
type Rect = [number, number, number, number, number, number];
const SLABS: Rect[][] = [
  [[116, 8, 108, 54, 0, 16], [107, 32, 126, 246, 0, 24], [6, 4, 328, 168, 0, 18], [6, 68, 104, 214, 20, 14]],
  [[230, 98, 106, 54, -14, 16], [4, 62, 100, 206, 28, 20], [6, 182, 104, 66, 0, 14], [118, 34, 104, 214, 0, 14]],
  [[4, 98, 106, 54, 14, 16], [236, 62, 100, 206, -28, 20], [118, 182, 104, 66, 0, 14], [230, 68, 104, 214, -20, 14]],
  [[214, 282, 112, 54, -8, 16], [176, 298, 160, 66, -6, 16], [230, 182, 104, 66, 0, 14], [176, 296, 158, 66, 0, 16]],
  [[14, 282, 112, 54, 8, 16], [4, 298, 160, 66, 6, 16], [6, 258, 328, 108, 0, 18], [6, 296, 158, 66, 0, 16]],
];

/* Metallic spheres: [x, y, size] per chapter */
const ORBS: [number, number, number][][] = [
  [[40, 40, 24], [4, 14, 34], [-8, -14, 16], [8, 20, 20]],
  [[290, 224, 14], [292, 8, 22], [322, 160, 12], [292, 18, 26]],
  [[262, 36, 10], [26, 292, 12], [170, -16, 10], [158, 262, 18]],
];

const NODES = ['Strategy', 'Research', 'Audience insights', 'Creative testing', 'Conversion optimisation'];
const NODE_POINTS = [[170, 35], [283, 125], [270, 309], [70, 309], [57, 125]];

const reel = (src: string) => `/images/real/${src}`;
const CREATIVES = [
  { brand: 'The Vastrika', img: reel('vastrika-2.webp') },
  { brand: 'Yajmaan', img: reel('ig-DJrBhX2uIvf.jpg') },
  { brand: 'Shellom', img: reel('shellom-karungali.jpg') },
];

/** Exact (unscaled) delay, for beats choreographed across the whole chapter. */
const beat = (ms: number) => ({ '--d': `${ms}ms` } as React.CSSProperties);

const d = (ms: number) => ({ '--d': `${Math.round(ms * 0.3)}ms` } as React.CSSProperties);

const Count: React.FC<{ value: string; delay?: number; still: boolean }> = ({ value, delay = 500, still }) => {
  const ref = useAnimatedMetricRef<HTMLSpanElement>(value, still, 600, Math.round(delay * 0.3));
  return <span ref={ref}>{value}</span>;
};

const Caption: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="block text-[8px] font-bold uppercase tracking-[0.14em] text-slate-warm">{children}</span>
);

const Phone: React.FC<{ i: number }> = ({ i }) => (
  <div className="gs-phone">
    <img src={CREATIVES[i].img} alt={`${CREATIVES[i].brand} ad creative`} className="gs-mask h-full w-full object-cover" style={d(250 + i * 180)} />
    <span className="gs-notch" />
    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-2 pb-2 pt-7">
      <p className="text-[9px] font-black text-white">{CREATIVES[i].brand}</p>
      <p className="text-[7px] font-bold uppercase tracking-widest text-white/65">Sponsored</p>
    </div>
    <span className="gs-scan" style={beat(500 + i * 220)} />
    {i === 0 ? <span className="gs-spotlabel">Spotlight creative</span> : <span className="gs-dim" />}
  </div>
);

const BrandPanel: React.FC<{ i: number }> = ({ i }) => (
  <div className="flex h-full flex-col overflow-hidden bg-white">
    <div className="min-h-0 flex-1 overflow-hidden">
      <img src={brands[i].imageUrl} alt={brands[i].name} className="gs-mask h-full w-full object-cover" style={d(200 + i * 220)} />
    </div>
    <div className="gs-in px-2 py-1.5" style={d(700 + i * 220)}>
      <p className="text-[11px] font-black leading-none text-ink">{brands[i].name}</p>
      <p className="mt-1 text-[7.5px] font-bold uppercase leading-tight tracking-wide text-blaze">{brands[i].outcomeBadge}</p>
    </div>
  </div>
);

const Node: React.FC<{ i: number }> = ({ i }) => (
  <div className="gs-in flex h-full flex-col items-center justify-center px-1.5 text-center" style={d(700 + i * 160)}>
    <span className="mb-1 h-1 w-1 rounded-full bg-[#E5B946] shadow-[0_0_8px_2px_rgba(229,185,70,0.7)]" />
    <span className="text-[10.5px] font-bold leading-tight text-ink">{NODES[i]}</span>
  </div>
);

const Metric: React.FC<{ label: string; value: string; delay: number; still: boolean }> = ({ label, value, delay, still }) => (
  <div className="gs-in flex h-full flex-col justify-center px-2.5" style={d(delay)}>
    <Caption>{label}</Caption>
    <span className="mt-1 font-display text-xl font-black leading-none text-ink tabular-nums">
      <Count value={value} delay={delay} still={still} />
    </span>
  </div>
);

const RevenueChart = () => (
  <div className="flex h-full flex-col p-3">
    <div className="flex items-center justify-between">
      <Caption>Revenue vs profit</Caption>
      <span className="flex gap-2.5 text-[8px] font-bold text-slate-warm">
        <span><i className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-blaze" />Revenue</span>
        <span><i className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-[#E5B946]" />Profit</span>
      </span>
    </div>
    <svg viewBox="0 0 300 120" preserveAspectRatio="none" className="mt-1 min-h-0 w-full flex-1" aria-hidden="true">
      {[24, 54, 84, 114].map((y) => <line key={y} x1="0" x2="300" y1={y} y2={y} stroke="#011E7C" strokeOpacity="0.09" />)}
      <path className="gs-area" fill="#4D7CF0" fillOpacity="0.18" d="M0 92 C40 86 55 62 95 66 S150 48 185 40 S250 26 300 10 V120 H0Z" />
      <path className="gs-draw" pathLength={1} style={d(400)} fill="none" stroke="#011E7C" strokeWidth="2.5" d="M0 92 C40 86 55 62 95 66 S150 48 185 40 S250 26 300 10" />
      <path className="gs-draw" pathLength={1} style={d(900)} fill="none" stroke="#E5B946" strokeWidth="2.5" d="M0 108 C40 106 60 98 95 100 S155 92 190 90 S255 84 300 78" />
    </svg>
    <Caption>Illustrative shape, not client data</Caption>
    <span className="gs-cursor" />
  </div>
);

const Waterfall = () => {
  const steps = [
    ['Revenue', order.orderValue],
    ['COGS', order.productCost],
    ['Shipping', order.shippingCost],
    ['RTO', order.rtoCost],
    ['Ads', order.adSpendPerOrder],
    ['Profit', profit],
  ] as const;
  let left: number = order.orderValue;
  return (
    <div className="flex h-full flex-col p-2.5">
      <Caption>Sample order · from our P&amp;L calculator</Caption>
      <div className="mt-1 grid min-h-0 flex-1 grid-cols-6 gap-1.5">
        {steps.map(([label, value], i) => {
          const cost = i > 0 && i < 5;
          if (cost) left -= value;
          const bottom = cost ? left : 0;
          return (
            <div key={label} className="flex min-h-0 flex-col items-center">
              <span className="text-[8.5px] font-bold text-ink tabular-nums">{cost ? '−' : ''}{inr(value)}</span>
              <div className="relative min-h-0 w-full flex-1">
                <span className={`gs-rise absolute inset-x-0.5 rounded-sm ${i === 5 ? 'bg-[#E5B946]' : cost ? 'bg-ink/20' : 'bg-blaze'}`}
                  style={{ ...beat(500 + i * 340), bottom: `${bottom / 10}%`, height: `${value / 10}%` }} />
              </div>
              {i === 5 && <span className="gs-kept" style={beat(2600)}>You keep</span>}
              <span className="mt-0.5 text-[7.5px] font-semibold text-slate-warm">{label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** What each of the five slabs shows in each chapter. */
const slabContent = (slab: number, chapter: number, still: boolean): React.ReactNode => {
  if (chapter === 0) return <Node i={slab} />;
  if (chapter === 1) {
    if (slab < 3) return <Phone i={slab} />;
    if (slab === 3)
      return (
        <div className="gs-in flex h-full items-center gap-2 px-3" style={d(900)}>
          <svg viewBox="0 0 40 40" className="h-10 w-10 shrink-0" aria-label="Audience segments">
            <circle cx="15" cy="16" r="12" fill="#7DA2FF" fillOpacity="0.35" />
            <circle cx="26" cy="18" r="11" fill="#011E7C" fillOpacity="0.14" />
            <circle cx="20" cy="27" r="10" fill="#E5B946" fillOpacity="0.4" />
          </svg>
          <span className="leading-tight"><Caption>Audience</Caption><span className="block text-[10.5px] font-bold text-ink">Segmented &amp; tested</span></span>
        </div>
      );
    return (
      <div className="gs-in px-3 py-2.5" style={d(1050)}>
        <Caption>{hookTest.subMetrics[2].label}</Caption>
        <span className="font-display text-lg font-black text-ink">{hookTest.subMetrics[2].value}</span>
        <span className="mt-1 flex gap-[3px]" aria-hidden="true">
          {Array.from({ length: 12 }, (_, n) => (
            <span key={n} className={`gs-cell ${n % 3 === 1 ? 'is-win' : ''}`} style={beat(500 + n * 110)} />
          ))}
        </span>
      </div>
    );
  }
  if (chapter === 2) {
    if (slab === 0) return <RevenueChart />;
    if (slab === 1) return <Metric label="Dashboard ROAS" value={roas} delay={500} still={still} />;
    if (slab === 2) return <Metric label="AOV" value={inr(order.orderValue)} delay={650} still={still} />;
    if (slab === 3) return <Metric label="Net margin" value={marginPct} delay={800} still={still} />;
    return <Waterfall />;
  }
  if (slab < 3) return <BrandPanel i={slab} />;
  if (slab === 3) {
    const m = milestones[2];
    return (
      <div className="gs-in flex h-full flex-col justify-center px-3" style={d(1000)}>
        <Caption>Before → after</Caption>
        <span className="font-display text-[15px] font-black leading-tight text-ink">{m.displayValue}</span>
        <span className="text-[8px] font-semibold text-slate-warm">{m.label}</span>
      </div>
    );
  }
  return (
    <div className="gs-in flex h-full items-center justify-center rounded-[inherit] bg-white px-3" style={d(1300)}>
      <img src={siteData.brand.logoUrl} alt={siteData.brand.logoAlt} className="gs-mask max-h-9 w-full object-contain" style={d(1500)} />
    </div>
  );
};

const Board: React.FC<{ active: number; seen: boolean[]; still: boolean; running: boolean }> = ({ active, seen, still, running }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(1);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() =>
      setFit(Math.min(el.clientWidth / BOARD_W, el.clientHeight / BOARD_H, 1.45))
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const on = (i: number) => `gs-layer ${active === i ? 'is-on' : ''}`;
  const started = seen[active];

  return (
    <div ref={ref} className="relative min-h-0 min-w-0">
      <div className="gs-board" style={{ width: BOARD_W, height: BOARD_H, transform: `translate(-50%, -50%) scale(${fit}) perspective(900px) rotateX(calc(var(--my) * -6deg)) rotateY(calc(var(--mx) * 9deg))` }}>
        <ParticleField chapter={active} running={running} />
        <div className="gs-camera">
          {/* Engine: connective lines and the brand core */}
          <div className={on(0)}>
            {seen[0] && (
              <>
                <svg viewBox={`0 0 ${BOARD_W} ${BOARD_H}`} className="absolute inset-0" aria-hidden="true">
                  {NODE_POINTS.map(([x, y], i) => (
                    <path key={i} className="gs-draw" pathLength={1} style={d(500 + i * 140)}
                      d={`M170 185 L${x} 185 L${x} ${y}`} fill="none" stroke="#E5B946" strokeOpacity="0.5" strokeWidth="0.8" />
                  ))}
                  <ellipse cx="170" cy="185" rx="96" ry="30" fill="none" stroke="#011E7C" strokeOpacity="0.14" />
                  <ellipse cx="170" cy="185" rx="128" ry="46" fill="none" stroke="#011E7C" strokeOpacity="0.07" />
                  {NODE_POINTS.map(([x, y], i) => (
                    <path key={`pulse-${i}`} className="gs-pulse" pathLength={1} style={beat(1100 + i * 230)}
                      d={`M${x} ${y} L${x} 185 L170 185`} fill="none" stroke="#E5A100" strokeWidth="2.2" strokeLinecap="round" />
                  ))}
                </svg>
                <span className="gs-wave" style={beat(2200)} />
                <span className="gs-wave" style={beat(2750)} />
                <div className="gs-core">
                  <span className="gs-core-sheen" />
                  <img src="/images/brand-mark.png" alt="" className="relative h-12 w-12 object-contain" />
                </div>
              </>
            )}
          </div>
          {/* Ads: spotlight */}
          <div className={on(1)}>{seen[1] && <span className="gs-spot" />}</div>
          {/* Reveal: runways leading to each brand panel */}
          <div className={on(3)}>
            {seen[3] && [58, 170, 282].map((x, i) => <span key={x} className="gs-runway" style={{ ...d(i * 160), left: x - 44 }} />)}
          </div>

          {ORBS.map((positions, i) => {
            const [x, y, s] = positions[active];
            return <span key={i} className="gs-orb" style={{ transform: `translate3d(${x}px, ${y}px, 0) scale(${s / 40})`, transitionDelay: `${i * 30}ms` }} />;
          })}

          {SLABS.map((rects, slab) => {
            const [x, y, w, h, ry, r] = rects[active];
            return (
              <div key={slab} className={`gs-slab ${active === 1 && slab === 0 ? 'is-winner' : ''}`}
                style={{
                  width: w, height: h, borderRadius: r,
                  transform: `translate3d(${x}px, ${y}px, 0) rotateY(${ry}deg)`,
                  transitionDelay: `${slab * 25}ms`,
                  opacity: started ? 1 : 0,
                  zIndex: active === 1 && slab === 0 ? 5 : active === 3 && slab === 1 ? 4 : 2,
                }}>
                {CHAPTERS.map((c, ch) => (
                  <div key={c.id} className={on(ch)}>{seen[ch] && slabContent(slab, ch, still)}</div>
                ))}
              </div>
            );
          })}

          <div className={on(3)} style={{ zIndex: 6 }}>
            {seen[3] && (
              <svg viewBox={`0 0 ${BOARD_W} ${BOARD_H}`} className="absolute inset-0" aria-hidden="true">
                <path className="gs-draw gs-link" pathLength={1} style={beat(1500)} d="M12 112 C60 100 100 70 170 28 S280 52 330 20"
                  fill="none" stroke="#E5B946" strokeWidth="1.6" strokeLinecap="round" />
                {[[58, 84], [170, 28], [282, 42]].map(([x, y], i) => (
                  <circle key={x} className="gs-node" style={beat(1900 + i * 380)} cx={x} cy={y} r="3.5" fill="#fff" stroke="#E5B946" strokeWidth="1.5" />
                ))}
              </svg>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const GrowthStory: React.FC<{ onBookCall: () => void }> = ({ onBookCall }) => {
  const reducedMotion = usePrefersReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);
  const [active, setActive] = useState(0);
  const [seen, setSeen] = useState([false, false, false, false]);
  const [visible, setVisible] = useState(false);
  // Auto-advances until the visitor picks a chapter themselves.
  const [manual, setManual] = useState(false);
  const running = visible && !reducedMotion;
  const chapter = CHAPTERS[active];

  const go = (next: number) => setActive((next + CHAPTERS.length) % CHAPTERS.length);
  const pick = (next: number) => {
    setManual(true);
    go(next);
  };

  useEffect(() => {
    if (!running || manual) return;
    const timer = window.setTimeout(() => setActive((active + 1) % CHAPTERS.length), chapter.ms);
    return () => window.clearTimeout(timer);
  }, [running, manual, active, chapter.ms]);

  // A chapter's entrance mounts the first time it is shown on screen, and only then.
  useEffect(() => {
    if ((visible || reducedMotion) && !seen[active]) {
      setSeen((s) => s.map((v, i) => v || i === active));
    }
  }, [visible, reducedMotion, active, seen]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    let raf = 0;
    const parallax = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
      el.style.setProperty('--p', Math.max(-1, Math.min(1, p)).toFixed(3));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(parallax);
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.intersectionRatio >= 0.5);
        window.removeEventListener('scroll', onScroll);
        if (entry.isIntersecting && !reducedMotion) window.addEventListener('scroll', onScroll, { passive: true });
      },
      { threshold: [0, 0.5] }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [reducedMotion]);

  return (
    <div
      ref={rootRef}
      role="region"
      aria-label="How The Meta Story grows a brand"
      data-chapter={active}
      className={`gs relative -mx-4 overflow-hidden sm:mx-0 sm:rounded-4xl ${running ? '' : 'gs-paused'}`}
      onPointerMove={(e) => {
        if (reducedMotion) return;
        const box = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty('--mx', ((e.clientX - box.left) / box.width - 0.5).toFixed(3));
        e.currentTarget.style.setProperty('--my', ((e.clientY - box.top) / box.height - 0.5).toFixed(3));
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.setProperty('--mx', '0');
        e.currentTarget.style.setProperty('--my', '0');
      }}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        e.currentTarget.style.setProperty('--mx', '0');
        e.currentTarget.style.setProperty('--my', '0');
        const dx = e.changedTouches[0].clientX - (touchX.current ?? e.changedTouches[0].clientX);
        if (Math.abs(dx) > 48) pick(active + (dx < 0 ? 1 : -1));
      }}
    >
      <div aria-hidden="true" className="gs-floor" />
      {seen[active] && <span key={active} aria-hidden="true" className="gs-sweep" />}

      <div className="gs-stage relative grid grid-rows-[auto_1fr] gap-2 px-4 pt-6 lg:grid-cols-[2fr_3fr] lg:grid-rows-1 lg:gap-6 lg:px-12 lg:pt-4">
        <div key={active} className="gs-copy flex min-h-[150px] flex-col items-center text-center lg:items-start lg:justify-center lg:text-left">
          <h3 className="font-display text-[clamp(1.3rem,6.4vw,1.75rem)] font-black uppercase leading-[1.08] tracking-[-0.02em] text-ink lg:text-[2.5rem]">
            {chapter.title.map((line, i) => (
              <span key={line} className="block overflow-hidden">
                <span className={`gs-line block ${i ? 'gs-metal' : ''}`} style={d(120 + i * 140)}>{line}</span>
              </span>
            ))}
          </h3>
          <p className="gs-in mt-2.5 max-w-xs text-[12px] leading-relaxed text-slate-warm lg:max-w-sm lg:text-sm" style={d(450)}>
            {chapter.copy}
          </p>
          {active === 3 && (
            <button type="button" onClick={onBookCall} style={d(700)}
              className="gs-in mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-blaze px-5 text-[13px] font-bold text-white shadow-blaze">
              {siteData.hero.primaryCta}
              <ArrowUpRight className="h-4 w-4" />
            </button>
          )}
        </div>
        <Board active={active} seen={seen} still={reducedMotion} running={running} />
      </div>

      <div data-keep-clear className="relative flex justify-center gap-1 px-3 pb-3">
        {CHAPTERS.map((c, i) => (
          <button key={c.id} type="button" onClick={() => pick(i)} aria-current={i === active}
            className={`min-h-[44px] rounded-full px-3.5 text-[10px] font-black uppercase tracking-[0.14em] transition-colors duration-500 ${i === active ? 'bg-blaze text-white' : 'text-slate-muted hover:text-blaze'}`}>
            {c.id}
          </button>
        ))}
      </div>
    </div>
  );
};
