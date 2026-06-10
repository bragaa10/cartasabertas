"use client";

import React from "react";
import Link from "next/link";
import { Heart, ArrowLeft } from "lucide-react";
import HeartsCanvas from "@/components/hero/HeartsCanvas";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-4 bg-gradient-to-b from-brand-creme to-brand-beige/30 relative overflow-hidden text-brand-burgundy/90 text-center">
      <HeartsCanvas />

      <div className="max-w-md w-full bg-white rounded-2xl border border-brand-rose/15 shadow-xl p-8 space-y-6 relative z-10 hover:shadow-2xl transition duration-300">
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 rounded-full bg-brand-rose/10 text-brand-rose mb-2 animate-bounce">
            <Heart className="w-10 h-10 fill-brand-rose" />
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-extrabold text-brand-burgundy">
            404 - Página Não Encontrada
          </h1>
          <p className="font-serif italic text-lg text-brand-burgundy/80 mt-4 leading-relaxed">
            &ldquo;Esta carta ainda não foi escrita...&rdquo;
          </p>
          <p className="text-sm text-brand-burgundy/60 mt-2">
            O caminho que tentaste aceder não existe ou foi removido.
          </p>
        </div>

        <div className="pt-4">
          <Link
            href="/"
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-brand-burgundy hover:bg-brand-rose text-brand-creme font-semibold transition-all duration-200 shadow hover:scale-[1.01] min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar ao Diário</span>
          </Link>
        </div>
      </div>

      <div className="mt-8 text-center text-[10px] text-brand-burgundy/40 uppercase tracking-wider">
        Cartas para a Clara &bull; Página Não Encontrada
      </div>
    </div>
  );
}
