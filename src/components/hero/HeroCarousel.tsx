"use client";

import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase/client";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";

interface Foto {
  id: string;
  url: string;
  legenda: string | null;
  ordem: number;
}

export default function HeroCarousel() {
  const [fotos, setFotos] = useState<Foto[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);

  useEffect(() => {
    async function loadFotos() {
      try {
        const { data, error } = await supabase
          .from("fotos")
          .select("id, url, legenda, ordem")
          .eq("tipo", "carousel")
          .order("ordem", { ascending: true });

        if (error) throw error;
        setFotos(data || []);
      } catch (err) {
        console.error("Failed to load carousel photos:", err);
      } finally {
        loadFotosEnd();
      }
    }

    const loadFotosEnd = () => setLoading(false);

    loadFotos();
  }, []);

  // Auto crossfade every 4 seconds
  useEffect(() => {
    if (fotos.length <= 1) return;

    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % fotos.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [fotos]);

  const nextSlide = () => {
    setActiveIndex((prev) => (prev + 1) % fotos.length);
  };

  const prevSlide = () => {
    setActiveIndex((prev) => (prev - 1 + fotos.length) % fotos.length);
  };

  // Touch handlers for swipe support
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (touchStart - touchEnd > 75) {
      nextSlide();
    }
    if (touchStart - touchEnd < -75) {
      prevSlide();
    }
  };

  if (loading) {
    return (
      <div className="w-[300px] h-[380px] bg-white rounded-xl shadow-lg border border-brand-rose/10 flex items-center justify-center mx-auto">
        <Loader2 className="w-8 h-8 text-brand-rose animate-spin" />
      </div>
    );
  }

  if (fotos.length === 0) {
    return (
      <div className="relative w-full max-w-[320px] sm:max-w-[380px] mx-auto select-none">
        <div className="bg-white p-3 sm:p-4 pb-8 sm:pb-12 rounded-lg shadow-xl border border-brand-rose/10 flex flex-col h-[390px] sm:h-[450px]">
          <div className="relative flex-1 bg-brand-creme rounded overflow-hidden border border-brand-rose/5 flex flex-col items-center justify-center text-center p-6">
            <span className="text-4xl mb-3 animate-pulse">📸</span>
            <p className="text-sm font-sans text-brand-burgundy/60 leading-relaxed">
              Carregue fotos para o carrossel no Painel de Administração.
            </p>
          </div>
          <div className="pt-4 text-center min-h-[2.5rem] flex items-center justify-center">
            <p className="font-serif italic text-sm sm:text-base text-brand-burgundy/40">
              Nossa Galeria Vazia
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full max-w-[320px] sm:max-w-[380px] mx-auto select-none">
      {/* Navigation Buttons */}
      {fotos.length > 1 && (
        <>
          <button
            onClick={prevSlide}
            className="absolute left-[-45px] top-1/2 -translate-y-1/2 bg-white/70 hover:bg-white text-brand-burgundy p-2 rounded-full shadow border border-brand-rose/10 hover:scale-105 transition-all z-10 hidden sm:block"
            aria-label="Foto anterior"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-[-45px] top-1/2 -translate-y-1/2 bg-white/70 hover:bg-white text-brand-burgundy p-2 rounded-full shadow border border-brand-rose/10 hover:scale-105 transition-all z-10 hidden sm:block"
            aria-label="Próxima foto"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* Carousel Container */}
      <div
        className="relative w-full h-[390px] sm:h-[450px]"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {fotos.map((foto, index) => {
          const isActive = index === activeIndex;
          // Apply an asymmetrical tilt to polaroids
          const tilts = ["rotate-3", "-rotate-2", "rotate-1", "-rotate-3", "rotate-2", "-rotate-1"];
          const tiltClass = tilts[index % tilts.length];

          return (
            <div
              key={foto.id}
              className={`absolute inset-0 transition-all duration-1000 ease-in-out ${
                isActive
                  ? "opacity-100 scale-100 z-10"
                  : "opacity-0 scale-95 pointer-events-none z-0"
              }`}
            >
              {/* Polaroid Frame */}
              <div
                className={`bg-white p-3 sm:p-4 pb-8 sm:pb-12 rounded-lg shadow-xl border border-brand-rose/10 transition-all duration-300 hover:rotate-0 hover:scale-[1.03] ${tiltClass} flex flex-col h-full`}
              >
                {/* Photo container */}
                <div className="relative flex-1 bg-brand-creme rounded overflow-hidden border border-brand-rose/5">
                  <Image
                    src={foto.url}
                    alt={foto.legenda || "Foto do casal"}
                    fill
                    sizes="(max-width: 768px) 280px, 350px"
                    priority={index === 0}
                    className="object-cover transition-all duration-500"
                  />
                </div>

                {/* Polaroid Caption */}
                <div className="pt-4 text-center min-h-[2.5rem] flex items-center justify-center">
                  <p className="font-serif italic text-sm sm:text-base text-brand-burgundy/90 max-w-[90%] truncate">
                    {foto.legenda || "Nós dois ❤️"}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Dot Indicators */}
      {fotos.length > 1 && (
        <div className="flex justify-center gap-1.5 mt-5">
          {fotos.map((_, index) => (
            <button
              key={index}
              onClick={() => setActiveIndex(index)}
              className={`h-2 rounded-full transition-all duration-300 ${
                index === activeIndex
                  ? "bg-brand-rose w-4"
                  : "bg-brand-rose/30 w-2 hover:bg-brand-rose/60"
              }`}
              aria-label={`Ir para foto ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
