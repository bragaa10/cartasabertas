"use client";

import React from "react";
import { motion } from "framer-motion";
import Image from "next/image";

// ─── Types ─────────────────────────────────────────────────────────────────────
interface Marco {
  id: string;
  titulo: string;
  descricao: string;
  data: string;
  foto_url?: string | null;
  emoji?: string;
}

interface TimelineProps {
  marcos?: Marco[];
}

// ─── Default milestones ────────────────────────────────────────────────────────
const defaultMarcos: Marco[] = [
  {
    id: "1",
    titulo: "O primeiro olhar",
    descricao: "Os nossos olhos cruzaram-se e o mundo parou.",
    data: "2024-01-15",
    emoji: "✨",
  },
  {
    id: "2",
    titulo: "O primeiro encontro",
    descricao: "Nervosismo, borboletas, e a certeza de que eras especial.",
    data: "2024-02-14",
    emoji: "🌹",
  },
  {
    id: "3",
    titulo: "O primeiro beijo",
    descricao: "O momento em que tudo fez sentido.",
    data: "2024-03-20",
    emoji: "💋",
  },
  {
    id: "4",
    titulo: "Disse-te que te amava",
    descricao: "Três palavras que mudaram tudo.",
    data: "2024-05-10",
    emoji: "💕",
  },
  {
    id: "5",
    titulo: "A primeira viagem juntos",
    descricao: "Descobrir o mundo contigo ao meu lado.",
    data: "2024-07-01",
    emoji: "✈️",
  },
  {
    id: "6",
    titulo: "Hoje",
    descricao: "E continuamos a escrever a nossa história, dia após dia.",
    data: "2025-06-10",
    emoji: "📖",
  },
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

// ─── Component ─────────────────────────────────────────────────────────────────
export default function Timeline({ marcos }: TimelineProps) {
  const items = marcos && marcos.length > 0 ? marcos : defaultMarcos;

  return (
    <section className="w-full py-20 md:py-28 bg-brand-creme/50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* ── Section heading ─────────────────────────────────────────── */}
        <div className="text-left mb-16 md:mb-20">
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl text-brand-burgundy font-bold">
            A Nossa História
          </h2>
          <div className="mt-3 h-1 w-16 rounded-full bg-brand-rose" />
          <p className="mt-4 font-sans text-brand-burgundy/60 text-base sm:text-lg max-w-md">
            Os marcos que desenharam o mapa do nosso amor.
          </p>
        </div>

        {/* ── Timeline ────────────────────────────────────────────────── */}
        <div className="relative">
          {/* Vertical line */}
          <div
            className="absolute top-0 bottom-0 w-px bg-brand-rose/30
                        left-6 md:left-1/2 md:-translate-x-px"
          />

          <div className="flex flex-col gap-12 md:gap-16">
            {items.map((marco, index) => {
              const isEven = index % 2 === 0;

              return (
                <div key={marco.id} className="relative">
                  {/* ── Emoji badge on the line ──────────────────────── */}
                  <div
                    className="absolute z-10 flex items-center justify-center
                               w-11 h-11 rounded-full bg-white border-2 border-brand-rose/40
                               shadow-md text-lg
                               left-6 -translate-x-1/2
                               md:left-1/2 md:-translate-x-1/2"
                  >
                    {marco.emoji ?? "💫"}
                  </div>

                  {/* ── Card wrapper ─────────────────────────────────── */}
                  <motion.div
                    initial={{
                      opacity: 0,
                      x: isEven ? -60 : 60,
                    }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{
                      duration: 0.6,
                      ease: [0.22, 1, 0.36, 1],
                      delay: 0.05,
                    }}
                    className={`
                      /* Mobile: always right of the line */
                      ml-16
                      /* Desktop: alternate sides */
                      md:ml-0
                      ${isEven ? "md:mr-[calc(50%+2rem)]" : "md:ml-[calc(50%+2rem)]"}
                    `}
                  >
                    {/* Connector dot (small circle on the line) */}
                    <span
                      className="hidden md:block absolute top-5 w-3 h-3 rounded-full bg-brand-rose
                                 border-2 border-white shadow
                                 md:left-1/2 md:-translate-x-1/2"
                    />

                    {/* Card */}
                    <div
                      className="bg-white rounded-xl border border-brand-rose/10 shadow-sm
                                 hover:shadow-md transition-shadow duration-300
                                 p-5 sm:p-6"
                    >
                      {/* Date */}
                      <time
                        dateTime={marco.data}
                        className="block font-mono text-xs text-brand-rose/70 mb-1.5 tracking-wide"
                      >
                        {formatDate(marco.data)}
                      </time>

                      {/* Title */}
                      <h3 className="font-serif font-bold text-lg sm:text-xl text-brand-burgundy leading-snug">
                        {marco.titulo}
                      </h3>

                      {/* Description */}
                      <p className="mt-2 font-sans text-sm sm:text-base text-brand-burgundy/70 leading-relaxed">
                        {marco.descricao}
                      </p>

                      {/* Optional photo */}
                      {marco.foto_url && (
                        <div className="mt-4 relative w-full h-40 sm:h-48 rounded-lg overflow-hidden border border-brand-rose/10">
                          <Image
                            src={marco.foto_url}
                            alt={marco.titulo}
                            fill
                            sizes="(max-width: 768px) 280px, 400px"
                            className="object-cover"
                          />
                        </div>
                      )}
                    </div>
                  </motion.div>
                </div>
              );
            })}
          </div>

          {/* ── End-of-timeline heart ─────────────────────────────────── */}
          <div
            className="absolute -bottom-4 left-6 md:left-1/2
                        -translate-x-1/2 flex items-center justify-center
                        w-8 h-8 rounded-full bg-brand-rose text-white text-sm shadow-md"
          >
            ♥
          </div>
        </div>
      </div>
    </section>
  );
}
