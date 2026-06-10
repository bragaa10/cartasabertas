"use client";

import React, { useState, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase/client";
import Typewriter from "@/components/hero/Typewriter";
import DaysCounter from "@/components/hero/DaysCounter";
import PetalsCanvas from "@/components/hero/PetalsCanvas";
import HeroCarousel from "@/components/hero/HeroCarousel";
import TimeGreeting from "@/components/hero/TimeGreeting";
import SpecialDatesCounter from "@/components/hero/SpecialDatesCounter";
import DailyQuote from "@/components/ui/DailyQuote";
import Timeline from "@/components/sections/Timeline";
import Constellation from "@/components/sections/Constellation";
import MusicPlayer from "@/components/ui/MusicPlayer";
import SecretLetter from "@/components/ui/SecretLetter";
import DarkModeToggle from "@/components/ui/DarkModeToggle";
import { BookOpen, Image as ImageIcon, Heart, Lock, X, ChevronRight, Eye } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

interface Marco {
  id: string;
  titulo: string;
  descricao: string;
  data: string;
  foto_url?: string | null;
  emoji?: string;
}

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

interface Foto {
  id: string;
  url: string;
  legenda: string | null;
}

// Mock data to ensure beautiful display even if DB is not set up yet
const mockCartas: Carta[] = [
  {
    id: "mock-1",
    titulo: "O dia em que te conheci",
    corpo: "Parecia um dia qualquer, até o momento em que teus olhos cruzaram com os meus. Naquele instante, o mundo à minha volta silenciou, e percebi que nada mais seria igual. Escrevo isto para que nunca te esqueças do impacto que tiveste em mim desde o primeiro segundo.",
    slug: "o-dia-em-que-te-conheci",
    foto_capa_url: "https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&q=80&w=800",
    created_at: new Date().toISOString(),
    published_at: new Date().toISOString(),
  },
  {
    id: "mock-2",
    titulo: "Promessas para o futuro",
    corpo: "Prometo segurar a tua mão quando o mundo parecer caótico, celebrar cada uma das tuas vitórias como se fossem minhas, e amar-te um pouco mais a cada amanhecer. Este é apenas o início do nosso livro, e mal posso esperar pelas próximas páginas.",
    slug: "promessas-para-o-futuro",
    foto_capa_url: null,
    created_at: new Date().toISOString(),
    published_at: new Date().toISOString(),
  },
  {
    id: "mock-3",
    titulo: "As pequenas coisas que amo em ti",
    corpo: "A forma como franzes o nariz quando te ris, o som da tua voz logo pela manhã, o carinho espontâneo no meio do dia... São estes pequenos detalhes invisíveis para o mundo que tornam a minha vida extraordinária ao teu lado.",
    slug: "as-pequenas-coisas-que-amo-em-ti",
    foto_capa_url: "https://images.unsplash.com/photo-1494972308805-463bc619b34e?auto=format&fit=crop&q=80&w=800",
    created_at: new Date().toISOString(),
    published_at: new Date().toISOString(),
  },
];

const mockFotos: Foto[] = [
  {
    id: "mock-photo-1",
    url: "https://images.unsplash.com/photo-1464746133101-a2c3f88e0dd9?auto=format&fit=crop&q=80&w=800",
    legenda: "A caminhar juntos, lado a lado.",
  },
  {
    id: "mock-photo-2",
    url: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&q=80&w=800",
    legenda: "O teu sorriso é o meu lugar favorito no world.",
  },
  {
    id: "mock-photo-3",
    url: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&q=80&w=800",
    legenda: "A cumplicidade que nos une.",
  },
  {
    id: "mock-photo-4",
    url: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=800",
    legenda: "O brilho nos teus olhos quando estás feliz.",
  },
  {
    id: "mock-photo-5",
    url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=800",
    legenda: "Momentos doces e inesquecíveis.",
  },
  {
    id: "mock-photo-6",
    url: "https://images.unsplash.com/photo-1501901609772-df09176e63d2?auto=format&fit=crop&q=80&w=800",
    legenda: "Sob o pôr do sol, eternizados.",
  },
];

export default function Home() {
  const [cartas, setCartas] = useState<Carta[]>([]);
  const [fotos, setFotos] = useState<Foto[]>([]);
  const [marcos, setMarcos] = useState<Marco[]>([]);
  const [loadingCartas, setLoadingCartas] = useState(true);
  const [loadingFotos, setLoadingFotos] = useState(true);
  const [selectedPhoto, setSelectedPhoto] = useState<Foto | null>(null);
  
  const secretLetterTriggerRef = useRef<(() => void) | null>(null);

  const nomeDela = process.env.NEXT_PUBLIC_NOME_DELA || "Clara";
  const meuNome = process.env.NEXT_PUBLIC_MEU_NOME || "Amor";

  useEffect(() => {
    async function loadData() {
      // Load Letters
      try {
        const { data, error } = await supabase
          .from("cartas")
          .select("*")
          .eq("status", "publicada")
          .order("published_at", { ascending: false });

        if (error) throw error;

        if (data && data.length > 0) {
          setCartas(data);
        } else {
          setCartas(mockCartas);
        }
      } catch (err) {
        console.error("Error fetching letters:", err);
        setCartas(mockCartas);
      } finally {
        setLoadingCartas(false);
      }

      // Load Gallery Photos
      try {
        const { data, error } = await supabase
          .from("fotos")
          .select("id, url, legenda")
          .eq("tipo", "galeria")
          .order("created_at", { ascending: false });

        if (error) throw error;

        if (data && data.length > 0) {
          setFotos(data);
        } else {
          setFotos(mockFotos);
        }
      } catch (err) {
        console.error("Error fetching gallery:", err);
        setFotos(mockFotos);
      } finally {
        setLoadingFotos(false);
      }

      // Load Milestones (Marcos)
      try {
        const { data, error } = await supabase
          .from("marcos")
          .select("*")
          .order("data", { ascending: true });

        if (error) throw error;

        if (data && data.length > 0) {
          setMarcos(data);
        }
      } catch (err) {
        console.error("Error fetching milestones:", err);
      }
    }

    loadData();
  }, []);

  // Framer Motion stagger configurations
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring" as const,
        stiffness: 100,
        damping: 15,
      },
    },
  };

  return (
    <div className="relative min-h-screen flex flex-col text-brand-burgundy/90 overflow-x-hidden selection:bg-brand-rose/30">
      {/* Hero Section */}
      <header className="relative w-full min-h-[90vh] md:min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 md:px-8 border-b border-brand-rose/10 overflow-hidden bg-gradient-to-b from-brand-creme to-brand-beige/20">
        <PetalsCanvas />

        {/* Top-right action buttons */}
        <div className="absolute top-4 right-4 sm:top-6 sm:right-6 flex items-center gap-2.5 z-20">
          <DarkModeToggle />
          <Link
            href="/admin"
            className="p-2.5 rounded-full bg-white/60 hover:bg-white text-brand-burgundy/70 hover:text-brand-burgundy transition-all duration-200 border border-brand-rose/10 hover:scale-105 shadow-sm z-20 dark:bg-white/10 dark:border-white/10 dark:text-brand-burgundy"
            title="Área do Administrador"
          >
            <Lock className="w-4 h-4" />
          </Link>
        </div>

        <div className="max-w-6xl w-full grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center relative z-10">
          {/* Left Text Column */}
          <div className="md:col-span-7 flex flex-col justify-center text-center md:text-left space-y-6">
            <div className="inline-flex self-center md:self-start items-center gap-2 px-3 py-1 rounded-full bg-brand-rose/10 border border-brand-rose/20 text-brand-burgundy text-xs font-semibold uppercase tracking-wider select-none animate-pulse">
              <Heart className="w-3 h-3 fill-brand-rose text-brand-rose" /> Nosso Diário Digital
            </div>

            <TimeGreeting />
            <Typewriter phrases={[`Cartas para ${nomeDela}`, "O Nosso Diário de Amor", "Eternizando Momentos Juntos"]} />

            <p className="text-base sm:text-lg text-brand-burgundy/80 leading-relaxed font-sans max-w-xl mx-auto md:mx-0">
              Bem-vinda ao teu cantinho especial. Um caderno de cartas e memórias digitais onde guardo os sentimentos mais profundos e os nossos momentos mais felizes.
            </p>

            <DaysCounter />
            <SpecialDatesCounter />

            <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center md:justify-start">
              <a
                href="#cartas"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-brand-burgundy hover:bg-brand-rose text-brand-creme font-semibold hover:scale-105 shadow transition-all duration-300 min-h-[44px]"
              >
                <BookOpen className="w-4 h-4" /> Ler Cartas
              </a>
              <a
                href="#galeria"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-white border border-brand-rose/30 hover:border-brand-rose text-brand-burgundy font-semibold hover:scale-105 hover:bg-brand-creme/50 shadow-sm transition-all duration-300 min-h-[44px]"
              >
                <ImageIcon className="w-4 h-4" /> Ver Fotos
              </a>
            </div>
          </div>

          {/* Right Polaroid Carousel Column */}
          <div className="md:col-span-5 flex items-center justify-center w-full">
            <HeroCarousel />
          </div>
        </div>
      </header>

      {/* Letters Grid Section */}
      <section id="cartas" className="py-20 px-4 sm:px-6 md:px-8 max-w-6xl w-full mx-auto scroll-mt-6">
        <div className="text-left max-w-2xl mb-16">
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-brand-burgundy mb-2">
            Minhas Cartas para Ti
          </h2>
          <div className="w-16 h-1 bg-brand-rose/40 rounded-full mb-4" />
          <p className="text-sm sm:text-base text-brand-burgundy/75 font-sans">
            Pensamentos perdidos, juras de amor e memórias escritas em papel digital.
          </p>
        </div>

        {loadingCartas ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-white rounded-xl overflow-hidden border border-brand-rose/10 shadow-sm aspect-[4/5] animate-pulse"
              >
                <div className="bg-brand-beige/50 w-full h-[48%] mb-4" />
                <div className="p-5 space-y-3">
                  <div className="h-4 bg-brand-beige/50 rounded w-1/3" />
                  <div className="h-6 bg-brand-beige/50 rounded w-3/4" />
                  <div className="h-4 bg-brand-beige/50 rounded w-full" />
                  <div className="h-4 bg-brand-beige/50 rounded w-5/6" />
                </div>
              </div>
            ))}
          </div>
        ) : cartas.length === 0 ? (
          <div className="text-center p-12 bg-white rounded-2xl border border-brand-rose/10 shadow-sm max-w-md mx-auto">
            <Heart className="w-12 h-12 text-brand-rose/40 mx-auto mb-4" />
            <p className="font-serif text-lg text-brand-burgundy/80">
              Esta carta ainda não foi escrita...
            </p>
            <p className="text-sm text-brand-burgundy/60 mt-1">
              Volte em breve para ler novas mensagens.
            </p>
          </div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8"
          >
            {cartas.map((carta, index) => {
              // Apply asymmetrical tilts to envelope cards to make them feel hand-placed!
              const tilts = ["rotate-1", "-rotate-1", "rotate-2", "-rotate-2", "rotate-1", "rotate-0"];
              const tiltClass = tilts[index % tilts.length];
              const isLocked = carta.unlock_date ? new Date(carta.unlock_date) > new Date() : false;

              return (
                <motion.div key={carta.id} variants={itemVariants} className={tiltClass}>
                  <Link
                    href={`/cartas/${carta.slug}`}
                    className="cursor-heart group block bg-[#FAF6F0] rounded-xl border border-brand-rose/20 shadow-md hover:shadow-xl hover:border-brand-rose/45 hover:-translate-y-2 hover:rotate-0 transition-all duration-300 h-full flex flex-col relative overflow-hidden"
                    style={{
                      backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'><filter id='felt'><feTurbulence type='fractalNoise' baseFrequency='0.95' numOctaves='3' result='noise'/><feColorMatrix type='matrix' values='0 0 0 0 0   0 0 0 0 0   0 0 0 0 0  0 0 0 0.025 0'/></filter><rect width='100' height='100' filter='url(%23felt)'/></svg>\")"
                    }}
                  >
                    {isLocked && (
                      <div className="absolute inset-0 bg-brand-burgundy/90 backdrop-blur-[2px] z-10 flex flex-col items-center justify-center p-6 text-center text-brand-creme">
                        <motion.div
                          animate={{ scale: [1, 1.08, 1] }}
                          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                          className="bg-brand-rose/20 p-3.5 rounded-full border border-brand-rose/30 mb-3"
                        >
                          <Lock className="w-6 h-6 text-brand-creme fill-brand-rose/20" />
                        </motion.div>
                        <p className="font-serif font-bold text-base tracking-wide text-brand-rose">Carta Selada</p>
                        <p className="text-xs text-brand-creme/70 font-sans mt-2 leading-relaxed max-w-[200px]">
                          Esta carta foi guardada para o futuro e só poderá ser aberta em:
                        </p>
                        <p className="font-mono text-xs font-semibold text-brand-rose mt-3.5 bg-white/10 px-3 py-1 rounded-full border border-white/5">
                          {new Date(carta.unlock_date!).toLocaleDateString("pt-PT", {
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                          })}
                        </p>
                      </div>
                    )}
                    {/* Envelope Flap Cover */}
                    {carta.foto_capa_url ? (
                      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-brand-rose/10 bg-brand-creme">
                        <Image
                          src={carta.foto_capa_url}
                          alt={carta.titulo}
                          fill
                          className="object-cover transition-transform duration-500 group-hover:scale-102"
                          sizes="(max-width: 768px) 100vw, 33vw"
                        />
                      </div>
                    ) : (
                      <div className="relative aspect-[16/10] w-full bg-brand-beige/40 flex items-center justify-center border-b border-brand-rose/10 select-none overflow-hidden">
                        {/* Asymmetric notebooks markings */}
                        <div className="absolute top-2 left-2 w-6 h-6 border-t border-l border-brand-rose/20" />
                        <div className="absolute top-2 right-2 w-6 h-6 border-t border-r border-brand-rose/20" />
                        <div className="absolute bottom-2 left-2 w-6 h-6 border-b border-l border-brand-rose/20" />
                        <div className="absolute bottom-2 right-2 w-6 h-6 border-b border-r border-brand-rose/20" />
                        <Heart className="w-6 h-6 fill-brand-rose/30 text-brand-rose/40 animate-pulse" />
                      </div>
                    )}

                    {/* Card Body styled like notebook piece */}
                    <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                      <div>
                        <span className="text-[9px] uppercase font-bold tracking-wider text-brand-rose block mb-1">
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
                        <h3 className="font-serif text-lg font-bold text-brand-burgundy group-hover:text-brand-rose transition-colors duration-200 line-clamp-1">
                          {carta.titulo}
                        </h3>
                        <p className="text-sm text-brand-burgundy/75 font-serif italic mt-2 line-clamp-3 leading-relaxed">
                          {carta.corpo}
                        </p>
                      </div>

                      <div className="flex items-center gap-1 text-[11px] font-bold text-brand-burgundy/80 group-hover:text-brand-rose transition-colors pt-2">
                        <span>Desdobrar carta...</span>
                        <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </section>

      {/* Gallery Section */}
      <section id="galeria" className="py-20 px-4 sm:px-6 md:px-8 border-t border-brand-rose/10 bg-brand-creme/30 scroll-mt-6">
        <div className="max-w-6xl w-full mx-auto">
          <div className="text-left max-w-2xl mb-16">
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-brand-burgundy mb-2">
              A Nossa Galeria
            </h2>
            <div className="w-16 h-1 bg-brand-rose/40 rounded-full mb-4" />
            <p className="text-sm sm:text-base text-brand-burgundy/75 font-sans">
              Instantâneos das nossas maiores aventuras e recordações do casal.
            </p>
          </div>

          {loadingFotos ? (
            <div className="columns-1 sm:columns-2 md:columns-3 gap-4 space-y-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="bg-white rounded-xl aspect-[3/4] animate-pulse border border-brand-rose/10"
                />
              ))}
            </div>
          ) : fotos.length === 0 ? (
            <div className="text-center p-12 bg-white rounded-2xl border border-brand-rose/10 shadow-sm max-w-md mx-auto">
              <ImageIcon className="w-12 h-12 text-brand-rose/40 mx-auto mb-4" />
              <p className="font-serif text-lg text-brand-burgundy/80">
                A galeria está vazia...
              </p>
              <p className="text-sm text-brand-burgundy/60 mt-1">
                Adicione fotos no painel de administração.
              </p>
            </div>
          ) : (
            <div className="columns-1 sm:columns-2 md:columns-3 gap-6 space-y-6">
              {fotos.map((foto, idx) => {
                // Subtle random tilts for gallery photos to look like a physical scrap layout
                const tilts = ["rotate-1", "-rotate-1", "rotate-0", "rotate-2", "-rotate-2"];
                const tiltClass = tilts[idx % tilts.length];

                return (
                  <div
                    key={foto.id}
                    onClick={() => setSelectedPhoto(foto)}
                    className={`break-inside-avoid relative rounded-lg overflow-hidden shadow-md group cursor-pointer border border-brand-rose/10 bg-white p-3 pb-8 transition-all duration-300 hover:scale-[1.02] hover:rotate-0 hover:shadow-xl ${tiltClass}`}
                  >
                    {/* Photo Thumbnail */}
                    <div className="relative w-full h-auto overflow-hidden rounded bg-brand-creme">
                      <img
                        src={foto.url}
                        alt={foto.legenda || "Foto do casal"}
                        className="w-full h-auto max-h-[500px] object-cover transition-transform duration-500 group-hover:scale-102"
                      />
                      {/* Hover eye reveal */}
                      <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all duration-200">
                        <div className="p-2.5 rounded-full bg-brand-rose/90 text-brand-creme shadow-md shadow-black/10">
                          <Eye className="w-5 h-5" />
                        </div>
                      </div>
                    </div>

                    {/* Handwriting style polaroid label */}
                    <div className="absolute bottom-1.5 inset-x-3 text-center">
                      <span className="font-serif italic text-xs text-brand-burgundy/85 block truncate">
                        {foto.legenda || "Nós ❤️"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Timeline Section */}
      <Timeline marcos={marcos} />

      {/* Constellation Section */}
      <Constellation
        memorias={marcos.map((m) => ({
          id: m.id,
          titulo: m.titulo,
          data: m.data,
        }))}
      />

      {/* Daily Quote Section */}
      <section className="py-12 bg-transparent relative z-10">
        <div className="max-w-4xl mx-auto px-4">
          <DailyQuote />
        </div>
      </section>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 z-50 flex flex-col justify-between p-4 sm:p-6 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
          >
            {/* Close button */}
            <div className="flex justify-end w-full">
              <button
                onClick={() => setSelectedPhoto(null)}
                className="bg-white/10 text-white hover:bg-white/20 p-2.5 rounded-full transition duration-150"
                aria-label="Fechar lightbox"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Content Container */}
            <div className="flex-1 flex items-center justify-center py-4 max-w-4xl mx-auto w-full">
              <motion.div
                initial={{ scale: 0.95, y: 15 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 15 }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="relative max-h-[70vh] sm:max-h-[75vh] w-full aspect-auto flex justify-center"
              >
                <img
                  src={selectedPhoto.url}
                  alt={selectedPhoto.legenda || "Visualização ampliada"}
                  className="max-h-[70vh] sm:max-h-[75vh] w-auto max-w-full object-contain rounded-lg border border-white/10 shadow-2xl"
                />
              </motion.div>
            </div>

            {/* Caption bottom bar */}
            <div className="text-center pb-4 max-w-xl mx-auto w-full">
              {selectedPhoto.legenda && (
                <p className="font-serif italic text-base sm:text-lg text-white">
                  {selectedPhoto.legenda}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 md:px-8 border-t border-brand-rose/10 bg-brand-creme text-center relative z-10">
        <div className="max-w-6xl w-full mx-auto space-y-4">
          <div
            onClick={() => {
              if (secretLetterTriggerRef.current) {
                secretLetterTriggerRef.current();
              }
            }}
            className="flex justify-center items-center gap-1.5 text-brand-rose cursor-pointer select-none group/heart"
            title="Um segredo está escondido aqui..."
          >
            <Heart className="w-5 h-5 fill-brand-rose group-hover/heart:scale-125 transition-transform" />
            <span className="font-serif text-lg italic">Sempre e para sempre</span>
            <Heart className="w-5 h-5 fill-brand-rose group-hover/heart:scale-125 transition-transform" />
          </div>
          <p className="text-sm font-sans text-brand-burgundy/70">
            Diário criado com carinho por <strong className="text-brand-burgundy font-semibold">{meuNome}</strong> para a <strong className="text-brand-burgundy font-semibold">{nomeDela}</strong>.
          </p>
          <p className="text-xs text-brand-burgundy/50">
            &copy; {new Date().getFullYear()} Cartas para a Clara. Todos os direitos reservados.
          </p>
        </div>
      </footer>

      {/* Floating features */}
      <MusicPlayer />
      <SecretLetter
        onTripleClick={(handler) => {
          secretLetterTriggerRef.current = handler;
        }}
      />
    </div>
  );
}
