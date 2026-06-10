"use client";

import { useEffect, useRef, useCallback } from "react";

interface Petal {
  x: number;
  y: number;
  size: number;
  rotation: number;
  rotationSpeed: number;
  speedY: number;
  swayAmplitude: number;
  swaySpeed: number;
  swayOffset: number;
  opacity: number;
  baseX: number;
  r: number;
  g: number;
  b: number;
}

function createPetal(width: number, height: number): Petal {
  const baseR = 201;
  const baseG = 112;
  const baseB = 122;
  const rVariation = Math.floor(Math.random() * 30 - 15);
  const gVariation = Math.floor(Math.random() * 20 - 10);
  const bVariation = Math.floor(Math.random() * 20 - 10);

  const x = Math.random() * width;
  return {
    x,
    y: -10 - Math.random() * height * 0.5,
    size: 5 + Math.random() * 7,
    rotation: Math.random() * Math.PI * 2,
    rotationSpeed: (Math.random() - 0.5) * 0.02,
    speedY: 0.2 + Math.random() * 0.4,
    swayAmplitude: 20 + Math.random() * 30,
    swaySpeed: 0.005 + Math.random() * 0.01,
    swayOffset: Math.random() * Math.PI * 2,
    opacity: 0.12 + Math.random() * 0.03,
    baseX: x,
    r: Math.max(0, Math.min(255, baseR + rVariation)),
    g: Math.max(0, Math.min(255, baseG + gVariation)),
    b: Math.max(0, Math.min(255, baseB + bVariation)),
  };
}

function drawPetal(
  ctx: CanvasRenderingContext2D,
  petal: Petal,
  time: number
) {
  const swayX =
    Math.sin(time * petal.swaySpeed + petal.swayOffset) * petal.swayAmplitude;
  const currentX = petal.baseX + swayX;

  ctx.save();
  ctx.translate(currentX, petal.y);
  ctx.rotate(petal.rotation);
  ctx.globalAlpha = petal.opacity;

  const s = petal.size;

  // Draw an organic rose petal shape using bezier curves
  ctx.beginPath();
  ctx.moveTo(0, -s);
  // Right side curve
  ctx.bezierCurveTo(s * 0.8, -s * 0.8, s * 0.9, -s * 0.1, s * 0.3, s * 0.5);
  // Bottom tip
  ctx.bezierCurveTo(s * 0.1, s * 0.9, -s * 0.1, s * 0.9, -s * 0.3, s * 0.5);
  // Left side curve
  ctx.bezierCurveTo(-s * 0.9, -s * 0.1, -s * 0.8, -s * 0.8, 0, -s);
  ctx.closePath();

  ctx.fillStyle = `rgba(${petal.r}, ${petal.g}, ${petal.b}, 1)`;
  ctx.fill();

  // Add a subtle vein line through the petal center
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.7);
  ctx.quadraticCurveTo(s * 0.05, 0, 0, s * 0.6);
  ctx.strokeStyle = `rgba(${petal.r - 20}, ${petal.g - 15}, ${petal.b - 10}, 0.3)`;
  ctx.lineWidth = 0.4;
  ctx.stroke();

  ctx.restore();
}

const MAX_PETALS = 20;

export default function PetalsCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const petalsRef = useRef<Petal[]>([]);
  const animationRef = useRef<number>(0);
  const timeRef = useRef<number>(0);

  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    timeRef.current += 1;
    const time = timeRef.current;

    // Add new petals if below max
    if (petalsRef.current.length < MAX_PETALS && Math.random() < 0.03) {
      petalsRef.current.push(createPetal(width, height));
    }

    // Update and draw petals
    petalsRef.current = petalsRef.current.filter((petal) => {
      petal.y += petal.speedY;
      petal.rotation += petal.rotationSpeed;
      petal.baseX +=
        Math.sin(time * 0.002 + petal.swayOffset) * 0.1;

      drawPetal(ctx, petal, time);

      // Remove petals that have fallen off screen
      return petal.y < height + 20;
    });

    animationRef.current = requestAnimationFrame(animate);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        const dpr = window.devicePixelRatio || 1;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.scale(dpr, dpr);
        }
      }
    });

    const parent = canvas.parentElement;
    if (parent) {
      resizeObserver.observe(parent);
    }

    // Seed initial petals spread across the canvas
    const rect = parent?.getBoundingClientRect();
    if (rect) {
      for (let i = 0; i < 8; i++) {
        const petal = createPetal(rect.width, rect.height);
        petal.y = Math.random() * rect.height;
        petalsRef.current.push(petal);
      }
    }

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationRef.current);
      resizeObserver.disconnect();
    };
  }, [animate]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none w-full h-full z-0 opacity-80"
    />
  );
}
