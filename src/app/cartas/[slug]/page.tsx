"use client";

import React, { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { ArrowLeft, Calendar, Heart, Loader2, Lock } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import WaxSeal from "@/components/ui/WaxSeal";

interface Carta {
  id: string;
  titulo: string;
  corpo: string;
  slug: string;
  foto_capa_url: string | null;
  unlock_date?: string | null;
  created_at: string;
  published_at: string | null;
}

// Mock data as fallback
const mockLetters: Record<string, Carta> = {
  "o-dia-em-que-te-conheci": {
    id: "mock-1",
    titulo: "O dia em que te conheci",
    corpo: "Parecia um dia qualquer, até o momento em que teus olhos cruzaram com os meus. Naquele instante, o mundo à minha volta silenciou, e percebi que nada mais seria igual.\n\nEscrevo isto para que nunca te esqueças do impacto que tiveste em mim desde o primeiro segundo.\n\nLembro-me do teu riso, do tom de azul/verde que vestias, da leveza da tua conversa. Nesse mesmo dia, voltei para casa com a certeza absoluta de que a minha vida acabava de mudar. Obrigado por teres entrado no meu caminho.",
    slug: "o-dia-em-que-te-conheci",
    foto_capa_url: "https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&q=80&w=800",
    created_at: new Date().toISOString(),
    published_at: new Date().toISOString(),
  },
  "promessas-para-o-futuro": {
    id: "mock-2",
    titulo: "Promessas para o futuro",
    corpo: "Prometo segurar a tua mão quando o mundo parecer caótico, celebrar cada uma das tuas vitórias como se fossem minhas, e amar-te um pouco mais a cada amanhecer.\n\nEste é apenas o início do nosso livro, e mal posso escolher as próximas páginas.\n\nPrometo também paciência nos dias cinzentos, abraços longos sem motivo, e estar sempre lá para te recordar do quão incrível tu és. O meu porto seguro és tu.",
    slug: "promessas-para-o-futuro",
    foto_capa_url: null,
    created_at: new Date().toISOString(),
    published_at: new Date().toISOString(),
  },
  "as-pequenas-coisas-que-amo-em-ti": {
    id: "mock-3",
    titulo: "As pequenas coisas que amo em ti",
    corpo: "A forma como franzes o nariz quando te ris, o som da tua vai logo pela manhã, o carinho espontâneo no meio do dia...\n\nSão estes pequenos detalhes invisíveis para o mundo que tornam a minha vida extraordinária ao teu lado.\n\nAmo a maneira como cuidas de nós, o teu entusiasmo ao contar uma história, e até o teu silêncio aconchegante. Tu és feita de pequenos milagres.",
    slug: "as-pequenas-coisas-que-amo-em-ti",
    foto_capa_url: "https://images.unsplash.com/photo-1494972308805-463bc619b34e?auto=format&fit=crop&q=80&w=800",
    created_at: new Date().toISOString(),
    published_at: new Date().toISOString(),
  },
};

export default function CartaDetalhe() {
  const params = useParams();
  const router = useRouter();
  const [carta, setCarta] = useState<Carta | null>(null);
  const [loading, setLoading] = useState(true);
  const [isRead, setIsRead] = useState(false);
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  } | null>(null);

  const bottomRef = useRef<HTMLDivElement | null>(null);
  const meuNome = process.env.NEXT_PUBLIC_MEU_NOME || "Amor";

  useEffect(() => {
    async function loadCarta() {
      if (!params?.slug) return;

      try {
        const { data, error } = await supabase
          .from("cartas")
          .select("*")
          .eq("slug", params.slug)
          .eq("status", "publicada")
          .single();

        if (error) throw error;

        if (data) {
          setCarta(data);
        } else {
          // If no data, try fallback to mock
          const mock = mockLetters[params.slug as string];
          if (mock) setCarta(mock);
        }
      } catch (err) {
        console.error("Error loading letter:", err);
        // Fallback to mock data if it matches key
        const mock = mockLetters[params.slug as string];
        if (mock) {
          setCarta(mock);
        }
      } finally {
        setLoading(false);
      }
    }

    loadCarta();
  }, [params?.slug]);

  // Real-time countdown for time-locked letters
  useEffect(() => {
    if (!carta?.unlock_date) return;

    const calculateTimeLeft = () => {
      const difference = +new Date(carta.unlock_date!) - +new Date();
      if (difference <= 0) {
        setTimeLeft(null);
        return;
      }

      setTimeLeft({
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
      });
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, [carta?.unlock_date]);

  // Scroll detection to trigger WaxSeal
  useEffect(() => {
    if (!carta) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsRead(true);
        }
      },
      { threshold: 0.8 }
    );

    const currentBottom = bottomRef.current;
    if (currentBottom) {
      observer.observe(currentBottom);
    }

    return () => {
      if (currentBottom) {
        observer.unobserve(currentBottom);
      }
    };
  }, [carta]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-creme text-brand-burgundy">
        <div className="text-center space-y-3">
          <Loader2 className="w-8 h-8 text-brand-rose animate-spin mx-auto" />
          <p className="font-serif italic text-sm">A abrir a carta...</p>
        </div>
      </div>
    );
  }

  if (!carta) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-brand-creme text-brand-burgundy px-4 text-center">
        <Heart className="w-12 h-12 text-brand-rose/40 mb-4 animate-pulse" />
        <h1 className="font-serif text-2xl font-bold">Esta carta ainda não foi escrita...</h1>
        <p className="text-sm text-brand-burgundy/60 mt-1 max-w-sm">
          A carta que procura não existe ou ainda se encontra em rascunho.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand-burgundy text-brand-creme font-semibold text-sm hover:bg-brand-rose transition duration-150 shadow"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar para o início
        </Link>
      </div>
    );
  }

  if (carta.unlock_date && new Date(carta.unlock_date) > new Date()) {
    return (
      <div className="min-h-screen flex flex-col bg-brand-creme items-center justify-center p-4 selection:bg-brand-rose/30">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 100, damping: 15 }}
          className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-brand-rose/10 p-8 text-center space-y-6 relative overflow-hidden"
        >
          {/* Top aesthetic red bar */}
          <div className="absolute top-0 inset-x-0 h-1.5 bg-brand-rose" />

          {/* Heart/Lock Icon */}
          <div className="mx-auto w-16 h-16 rounded-full bg-brand-rose/10 border border-brand-rose/25 flex items-center justify-center relative">
            <Lock className="w-6 h-6 text-brand-burgundy" />
            <Heart className="w-3.5 h-3.5 text-brand-rose fill-brand-rose absolute bottom-2 right-2 animate-pulse" />
          </div>

          <div className="space-y-2">
            <h1 className="font-serif text-2xl font-bold text-brand-burgundy">Carta Selada</h1>
            <p className="text-xs text-brand-burgundy/60 uppercase tracking-widest font-mono">
              {carta.titulo}
            </p>
            <p className="text-sm text-brand-burgundy/75 leading-relaxed font-sans pt-2">
              Esta carta foi guardada para ser revelada no futuro. Aguarda com carinho, falta muito pouco...
            </p>
          </div>

          {/* Countdown timer blocks */}
          {timeLeft && (
            <div className="grid grid-cols-4 gap-2 pt-4">
              {[
                { label: "Dias", value: timeLeft.days },
                { label: "Horas", value: timeLeft.hours },
                { label: "Min.", value: timeLeft.minutes },
                { label: "Seg.", value: timeLeft.seconds },
              ].map((item, i) => (
                <div key={i} className="bg-brand-creme border border-brand-rose/10 rounded-lg p-2 flex flex-col items-center">
                  <span className="font-mono text-xl sm:text-2xl font-bold text-brand-burgundy">
                    {String(item.value).padStart(2, "0")}
                  </span>
                  <span className="text-[10px] text-brand-burgundy/50 uppercase font-sans tracking-wide">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="pt-6 border-t border-brand-rose/10 flex justify-between items-center gap-4">
            <Link
              href="/"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-brand-creme border border-brand-rose/20 hover:border-brand-rose text-brand-burgundy font-semibold text-xs transition duration-150 hover:bg-brand-rose/5"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Voltar ao Início
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-brand-creme selection:bg-brand-rose/30">
      {/* Cover Image Header */}
      {carta.foto_capa_url && (
        <div className="relative w-full h-[300px] sm:h-[350px] bg-brand-beige">
          <Image
            src={carta.foto_capa_url}
            alt={carta.titulo}
            fill
            priority
            className="object-cover"
          />
          {/* Dark overlay that transitions to content */}
          <div className="absolute inset-0 bg-gradient-to-t from-brand-creme via-black/30 to-black/10" />
          
          {/* Back button over cover */}
          <button
            onClick={() => router.back()}
            className="absolute top-4 left-4 sm:top-6 sm:left-6 p-2 rounded-full bg-white/70 hover:bg-white text-brand-burgundy transition shadow duration-150 z-20 flex items-center justify-center hover:scale-105"
            aria-label="Voltar"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 py-8 relative">
        {/* Back button if no cover photo */}
        {!carta.foto_capa_url && (
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-burgundy hover:text-brand-rose transition mb-6 group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span>Voltar</span>
          </button>
        )}

        {/* Letter Page Layout (Slide down with spring animation) */}
        <motion.article
          initial={{ opacity: 0, scaleY: 0.8, y: 30, transformOrigin: "top" }}
          animate={{ opacity: 1, scaleY: 1, y: 0 }}
          transition={{ type: "spring" as const, stiffness: 70, damping: 14 }}
          className="bg-white rounded-2xl shadow-xl border border-brand-rose/10 overflow-hidden relative"
        >
          {/* Wax seal decoration at the top */}
          <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-brand-rose/30 via-brand-rose to-brand-rose/30" />

          {/* Letter Sheet */}
          <div className={`p-6 sm:p-10 md:p-12 space-y-6 relative transition-all duration-700 ${isRead ? "pb-32 sm:pb-36" : ""}`}>
            {/* Header info */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-brand-rose/10 pb-4 gap-2">
              <h1 className="font-serif text-2xl sm:text-3xl md:text-4xl font-extrabold text-brand-burgundy leading-tight">
                {carta.titulo}
              </h1>
              
              <div className="flex items-center gap-1.5 text-xs font-semibold text-brand-burgundy/60 shrink-0">
                <Calendar className="w-3.5 h-3.5 text-brand-rose" />
                <span>
                  {carta.published_at
                    ? new Date(carta.published_at).toLocaleDateString("pt-PT", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })
                    : new Date(carta.created_at).toLocaleDateString("pt-PT", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                </span>
              </div>
            </div>

            {/* Letter Body in Notebook Paper style */}
            <div className="notebook-paper p-4 pl-12 rounded-xl text-lg sm:text-xl text-brand-burgundy font-handwriting tracking-wide whitespace-pre-line leading-8">
              {carta.corpo.split("\n").map((para, index) => {
                if (para.trim() === "") return <div key={index} className="h-4" />;
                return (
                  <p key={index} className="mb-4 last:mb-0">
                    {para}
                  </p>
                );
              })}
            </div>

            {/* Signature */}
            <div className="pt-8 border-t border-brand-rose/10 flex flex-col items-end space-y-1">
              <span className="font-serif italic text-brand-burgundy/60 text-sm">Com todo o meu amor,</span>
              <span className="font-serif text-xl sm:text-2xl font-bold text-brand-burgundy italic relative">
                {meuNome}
                <Heart className="w-4 h-4 fill-brand-rose text-brand-rose absolute right-[-24px] top-1/2 -translate-y-1/2 animate-pulse" />
              </span>
            </div>

            {/* Bottom target for scroll detection */}
            <div ref={bottomRef} className="h-4 w-full" />

            {/* Wax Seal */}
            <WaxSeal isVisible={isRead} />
          </div>
        </motion.article>
      </main>

      {/* Footer */}
      <footer className="py-8 text-center text-xs text-brand-burgundy/45 font-sans">
        &copy; {new Date().getFullYear()} Cartas para a Clara &bull; Criado especialmente para ti.
      </footer>
    </div>
  );
}
