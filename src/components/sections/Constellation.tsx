"use client";

import React, { useRef, useEffect, useState, useCallback } from "react";

// ─── Types ─────────────────────────────────────────────────────────────────────
interface Memoria {
  id: string;
  titulo: string;
  data: string;
  x?: number; // percentage 0-100
  y?: number; // percentage 0-100
}

interface ConstellationProps {
  memorias?: Memoria[];
}

// ─── Default memories with pre-defined constellation positions ─────────────────
const defaultMemorias: Memoria[] = [
  { id: "1", titulo: "Primeiro olhar", data: "2024-01-15", x: 15, y: 25 },
  { id: "2", titulo: "Primeiro beijo", data: "2024-03-20", x: 30, y: 55 },
  { id: "3", titulo: "Primeira dança", data: "2024-04-10", x: 22, y: 78 },
  { id: "4", titulo: "Primeira viagem", data: "2024-07-01", x: 48, y: 35 },
  { id: "5", titulo: "Disse amo-te", data: "2024-05-10", x: 55, y: 65 },
  { id: "6", titulo: "Primeiro Natal juntos", data: "2024-12-25", x: 72, y: 22 },
  { id: "7", titulo: "Primeiro verão", data: "2025-06-21", x: 78, y: 55 },
  { id: "8", titulo: "Hoje", data: "2025-06-10", x: 88, y: 40 },
];

// ─── Helpers ───────────────────────────────────────────────────────────────────
function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString("pt-PT", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

// Deterministic pseudo-random seeded by index
function seededRandom(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

// ─── Background star type ──────────────────────────────────────────────────────
interface BgStar {
  xPct: number;
  yPct: number;
  radius: number;
  phase: number; // 0–2π, used to offset twinkle
  speed: number; // twinkle speed multiplier
}

function generateBgStars(count: number): BgStar[] {
  const stars: BgStar[] = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      xPct: seededRandom(i * 3 + 1) * 100,
      yPct: seededRandom(i * 3 + 2) * 100,
      radius: 0.4 + seededRandom(i * 3 + 3) * 1.2,
      phase: seededRandom(i * 7) * Math.PI * 2,
      speed: 0.3 + seededRandom(i * 11) * 1.2,
    });
  }
  return stars;
}

// ─── Resolved star (absolute pixel coords) ────────────────────────────────────
interface ResolvedStar {
  x: number;
  y: number;
  memoria: Memoria;
  radius: number;
}

// ─── Component ─────────────────────────────────────────────────────────────────
export default function Constellation({ memorias }: ConstellationProps) {
  const items = memorias && memorias.length > 0 ? memorias : defaultMemorias;

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number>(0);

  const [size, setSize] = useState({ w: 800, h: 500 });
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  // Pre-generate background stars (stable across renders)
  const bgStarsRef = useRef<BgStar[]>(generateBgStars(70));

  // ── Resolve star positions ─────────────────────────────────────────────────
  const resolveStars = useCallback(
    (w: number, h: number): ResolvedStar[] => {
      const pad = 30;
      return items.map((m, i) => {
        const xPct = m.x ?? 10 + (80 / (items.length - 1 || 1)) * i;
        const yPct = m.y ?? 30 + seededRandom(i * 5 + 99) * 40;
        return {
          x: pad + ((w - pad * 2) * xPct) / 100,
          y: pad + ((h - pad * 2) * yPct) / 100,
          memoria: m,
          radius: 2 + seededRandom(i * 2 + 50) * 2, // 2–4px
        };
      });
    },
    [items]
  );

  // ── Resize handler via ResizeObserver ───────────────────────────────────────
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleResize = () => {
      const rect = el.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      setSize({ w: rect.width * dpr, h: rect.height * dpr });

      const canvas = canvasRef.current;
      if (canvas) {
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        canvas.style.width = `${rect.width}px`;
        canvas.style.height = `${rect.height}px`;
      }
    };

    const ro = new ResizeObserver(handleResize);
    ro.observe(el);
    handleResize();

    return () => ro.disconnect();
  }, []);

  // ── Animation loop ─────────────────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const bgStars = bgStarsRef.current;
    let startTime: number | null = null;

    const draw = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const elapsed = (timestamp - startTime) / 1000; // seconds

      const w = canvas.width;
      const h = canvas.height;
      const dpr = window.devicePixelRatio || 1;

      // ── Background gradient ──────────────────────────────────────
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "#1a0a12"); // very dark burgundy
      grad.addColorStop(0.5, "#0f060a");
      grad.addColorStop(1, "#080305"); // near-black
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // ── Twinkling background stars ───────────────────────────────
      for (const s of bgStars) {
        const alpha =
          0.15 + 0.55 * (0.5 + 0.5 * Math.sin(elapsed * s.speed + s.phase));
        const px = (s.xPct / 100) * w;
        const py = (s.yPct / 100) * h;
        ctx.beginPath();
        ctx.arc(px, py, s.radius * dpr, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,240,${alpha})`;
        ctx.fill();
      }

      // ── Resolve main stars ───────────────────────────────────────
      const stars = resolveStars(w / dpr, h / dpr).map((s) => ({
        ...s,
        x: s.x * dpr,
        y: s.y * dpr,
        radius: s.radius * dpr,
      }));

      // ── Connection lines ─────────────────────────────────────────
      ctx.strokeStyle = "rgba(201,112,122,0.18)";
      ctx.lineWidth = 1 * dpr;
      ctx.beginPath();
      for (let i = 0; i < stars.length; i++) {
        if (i === 0) {
          ctx.moveTo(stars[i].x, stars[i].y);
        } else {
          ctx.lineTo(stars[i].x, stars[i].y);
        }
      }
      ctx.stroke();

      // ── Draw main stars ──────────────────────────────────────────
      stars.forEach((star, i) => {
        const isHovered = hoveredIdx === i;
        const baseRadius = isHovered ? star.radius * 2.2 : star.radius;

        // Outer glow layers
        const glowLayers = isHovered ? 5 : 3;
        for (let g = glowLayers; g >= 1; g--) {
          const r = baseRadius + g * 4 * dpr;
          const a = isHovered
            ? 0.15 / g
            : 0.06 / g;
          ctx.beginPath();
          ctx.arc(star.x, star.y, r, 0, Math.PI * 2);
          ctx.fillStyle = isHovered
            ? `rgba(255,223,140,${a})`
            : `rgba(255,240,220,${a})`;
          ctx.fill();
        }

        // Core
        ctx.beginPath();
        ctx.arc(star.x, star.y, baseRadius, 0, Math.PI * 2);
        const coreGrad = ctx.createRadialGradient(
          star.x,
          star.y,
          0,
          star.x,
          star.y,
          baseRadius
        );
        if (isHovered) {
          coreGrad.addColorStop(0, "#fff8e0");
          coreGrad.addColorStop(0.6, "#ffd97d");
          coreGrad.addColorStop(1, "rgba(255,200,100,0.6)");
        } else {
          coreGrad.addColorStop(0, "#fffdf5");
          coreGrad.addColorStop(0.7, "#ffe8c2");
          coreGrad.addColorStop(1, "rgba(255,230,200,0.3)");
        }
        ctx.fillStyle = coreGrad;
        ctx.fill();
      });

      animFrameRef.current = requestAnimationFrame(draw);
    };

    animFrameRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [size, hoveredIdx, resolveStars]);

  // ── Pointer handlers ───────────────────────────────────────────────────────
  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      const stars = resolveStars(rect.width, rect.height);
      const hitRadius = 20;

      let found: number | null = null;
      for (let i = 0; i < stars.length; i++) {
        const dx = mx - stars[i].x;
        const dy = my - stars[i].y;
        if (Math.sqrt(dx * dx + dy * dy) <= hitRadius) {
          found = i;
          break;
        }
      }

      setHoveredIdx(found);
      if (found !== null) {
        setTooltipPos({ x: mx, y: my });
      }
    },
    [resolveStars]
  );

  const handlePointerLeave = useCallback(() => {
    setHoveredIdx(null);
  }, []);

  // Touch/tap toggle for mobile
  const handleTap = useCallback(
    (e: React.TouchEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const touch = e.touches[0] || e.changedTouches[0];
      const mx = touch.clientX - rect.left;
      const my = touch.clientY - rect.top;

      const stars = resolveStars(rect.width, rect.height);
      const hitRadius = 28;

      let found: number | null = null;
      for (let i = 0; i < stars.length; i++) {
        const dx = mx - stars[i].x;
        const dy = my - stars[i].y;
        if (Math.sqrt(dx * dx + dy * dy) <= hitRadius) {
          found = i;
          break;
        }
      }

      // Toggle: if same star tapped again, close tooltip
      setHoveredIdx((prev) => (prev === found ? null : found));
      if (found !== null) {
        setTooltipPos({ x: mx, y: my });
      }
    },
    [resolveStars]
  );

  // ── Render ─────────────────────────────────────────────────────────────────
  const hoveredMemoria =
    hoveredIdx !== null ? items[hoveredIdx] : null;

  return (
    <section className="w-full py-20 md:py-28 bg-brand-creme/50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* ── Section heading ─────────────────────────────────────────── */}
        <div className="text-left mb-12 md:mb-16">
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl text-brand-burgundy font-bold">
            Constelação de Memórias
          </h2>
          <div className="mt-3 h-1 w-16 rounded-full bg-brand-rose" />
          <p className="mt-4 font-sans text-brand-burgundy/60 text-base sm:text-lg max-w-lg">
            Cada estrela é um momento nosso no universo.
          </p>
        </div>

        {/* ── Canvas container ─────────────────────────────────────────── */}
        <div
          ref={containerRef}
          className="relative w-full h-[400px] md:h-[500px] rounded-2xl overflow-hidden shadow-lg border border-brand-rose/10"
        >
          <canvas
            ref={canvasRef}
            className="block w-full h-full cursor-crosshair"
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            onTouchStart={handleTap}
          />

          {/* ── Tooltip ─────────────────────────────────────────────── */}
          {hoveredMemoria && (
            <div
              className="pointer-events-none absolute z-20 transition-all duration-150"
              style={{
                left: tooltipPos.x,
                top: tooltipPos.y,
                transform: "translate(-50%, -120%)",
              }}
            >
              <div className="bg-white/90 backdrop-blur-md rounded-lg shadow-lg px-4 py-2.5 border border-brand-rose/15 min-w-[140px] text-center">
                <p className="font-serif font-bold text-sm text-brand-burgundy leading-tight">
                  {hoveredMemoria.titulo}
                </p>
                <p className="font-mono text-[10px] text-brand-rose/70 mt-1 tracking-wide">
                  {formatDate(hoveredMemoria.data)}
                </p>
              </div>
              {/* Tooltip arrow */}
              <div className="flex justify-center -mt-px">
                <div className="w-2.5 h-2.5 bg-white/90 rotate-45 border-r border-b border-brand-rose/15" />
              </div>
            </div>
          )}
        </div>

        {/* ── Legend hint ──────────────────────────────────────────────── */}
        <p className="mt-4 text-center font-sans text-xs text-brand-burgundy/40 italic">
          Passa o rato sobre as estrelas para descobrir cada memória ✦
        </p>
      </div>
    </section>
  );
}
