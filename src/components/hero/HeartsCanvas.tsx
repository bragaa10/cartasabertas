"use client";

import React, { useRef, useEffect } from "react";

interface Heart {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  opacity: number;
  growth: number;
  maxOpacity: number;
}

export default function HeartsCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    const hearts: Heart[] = [];

    const handleResize = () => {
      if (!canvas) return;
      const rect = canvas.parentElement?.getBoundingClientRect();
      canvas.width = rect?.width || window.innerWidth;
      canvas.height = rect?.height || 500;
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    const drawHeart = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number, opacity: number) => {
      ctx.save();
      ctx.beginPath();
      ctx.translate(x, y);
      
      // Scale heart based on size
      const scale = size / 20;
      ctx.scale(scale, scale);
      
      // Standard heart path
      ctx.moveTo(0, -5);
      ctx.bezierCurveTo(-5, -12, -15, -12, -15, -3);
      ctx.bezierCurveTo(-15, 5, -5, 12, 0, 18);
      ctx.bezierCurveTo(5, 12, 15, 5, 15, -3);
      ctx.bezierCurveTo(15, -12, 5, -12, 0, -5);
      
      ctx.closePath();
      ctx.fillStyle = `rgba(201, 112, 122, ${opacity})`;
      ctx.fill();
      ctx.restore();
    };

    const createHeart = (): Heart => {
      const size = Math.random() * 8 + 6;
      return {
        x: Math.random() * canvas.width,
        y: canvas.height + 20,
        size,
        speedY: -(Math.random() * 0.6 + 0.3),
        speedX: Math.sin(Math.random() * Math.PI) * 0.3,
        opacity: 0,
        maxOpacity: Math.random() * 0.08 + 0.04, // Very subtle, max 0.12
        growth: Math.random() * 0.02 + 0.01,
      };
    };

    // Pre-populate some hearts
    for (let i = 0; i < 15; i++) {
      const heart = createHeart();
      heart.y = Math.random() * canvas.height;
      heart.opacity = heart.maxOpacity;
      hearts.push(heart);
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Add a new heart occasionally
      if (hearts.length < 25 && Math.random() < 0.02) {
        hearts.push(createHeart());
      }

      hearts.forEach((heart, index) => {
        heart.y += heart.speedY;
        heart.x += heart.speedX;

        // Fade in
        if (heart.opacity < heart.maxOpacity) {
          heart.opacity += heart.growth;
        }

        // Fade out near the top
        if (heart.y < 50) {
          heart.opacity -= 0.01;
        }

        // Remove if out of screen or invisible
        if (heart.y < -20 || heart.opacity <= 0) {
          hearts[index] = createHeart();
        } else {
          drawHeart(ctx, heart.x, heart.y, heart.size, heart.opacity);
        }
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none w-full h-full z-0 opacity-80"
    />
  );
}
