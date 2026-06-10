"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Volume2, VolumeX } from "lucide-react";
import { supabase } from "@/lib/supabase/client";

interface MusicPlayerProps {
  src?: string;
  title?: string;
}

export default function MusicPlayer({
  src = "/musica.mp3",
  title,
}: MusicPlayerProps) {
  const [currentSrc, setCurrentSrc] = useState(src);
  const [currentTitle, setCurrentTitle] = useState(
    title || process.env.NEXT_PUBLIC_MUSICA_TITULO || "A Nossa Canção"
  );

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const progressInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  const [isExpanded, setIsExpanded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [mounted, setMounted] = useState(false);

  // 1. Fetch songs from database and pick one at random
  useEffect(() => {
    async function loadSongs() {
      try {
        const { data, error } = await supabase
          .from("musicas")
          .select("*");
        
        if (error) throw error;

        if (data && data.length > 0) {
          const randomIndex = Math.floor(Math.random() * data.length);
          const chosen = data[randomIndex];
          setCurrentSrc(chosen.url);
          setCurrentTitle(chosen.titulo);
        }
      } catch (err) {
        console.error("Erro ao carregar músicas do banco de dados, usando padrão local.", err);
      } finally {
        setMounted(true);
      }
    }
    loadSongs();
  }, []);

  // 2. Initialize audio element and handle autoplay with click/scroll/touch fallback
  useEffect(() => {
    if (!mounted) return;

    const audio = new Audio(currentSrc);
    audio.volume = volume;
    audio.preload = "auto";
    audioRef.current = audio;

    const handleError = () => {
      setHasError(true);
      setIsPlaying(false);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setProgress(0);
    };

    audio.addEventListener("error", handleError);
    audio.addEventListener("ended", handleEnded);

    // Try to play immediately
    let cleanupInteractionListeners: (() => void) | null = null;

    const playAudio = async () => {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        console.log("Autoplay blocked by browser. Listening for user interactions to start music.");
        
        const startPlayOnInteraction = async () => {
          try {
            await audio.play();
            setIsPlaying(true);
            if (cleanupInteractionListeners) cleanupInteractionListeners();
          } catch (e) {
            console.error("Failed to play audio on interaction:", e);
          }
        };

        cleanupInteractionListeners = () => {
          document.removeEventListener("click", startPlayOnInteraction);
          document.removeEventListener("touchstart", startPlayOnInteraction);
          document.removeEventListener("scroll", startPlayOnInteraction);
          document.removeEventListener("keydown", startPlayOnInteraction);
        };

        document.addEventListener("click", startPlayOnInteraction);
        document.addEventListener("touchstart", startPlayOnInteraction);
        document.addEventListener("scroll", startPlayOnInteraction);
        document.addEventListener("keydown", startPlayOnInteraction);
      }
    };

    playAudio();

    return () => {
      audio.removeEventListener("error", handleError);
      audio.removeEventListener("ended", handleEnded);
      audio.pause();
      audio.src = "";
      if (progressInterval.current) clearInterval(progressInterval.current);
      if (cleanupInteractionListeners) cleanupInteractionListeners();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSrc, mounted]);

  // Progress tracking
  useEffect(() => {
    if (isPlaying) {
      progressInterval.current = setInterval(() => {
        const audio = audioRef.current;
        if (audio && audio.duration) {
          setProgress((audio.currentTime / audio.duration) * 100);
        }
      }, 250);
    } else {
      if (progressInterval.current) {
        clearInterval(progressInterval.current);
        progressInterval.current = null;
      }
    }
    return () => {
      if (progressInterval.current) clearInterval(progressInterval.current);
    };
  }, [isPlaying]);

  // Volume sync
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const togglePlay = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;

    try {
      if (isPlaying) {
        audio.pause();
        setIsPlaying(false);
      } else {
        await audio.play();
        setIsPlaying(true);
      }
    } catch {
      setHasError(true);
    }
  }, [isPlaying]);

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio || !audio.duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const pct = x / rect.width;
    audio.currentTime = pct * audio.duration;
    setProgress(pct * 100);
  };

  if (!mounted || hasError) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence mode="wait">
        {isExpanded ? (
          <motion.div
            key="expanded"
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="bg-white/80 backdrop-blur-md border border-brand-rose/20 rounded-2xl shadow-lg p-4 w-64"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-sans text-brand-burgundy/60 uppercase tracking-wider">
                A tocar
              </span>
              <button
                onClick={() => setIsExpanded(false)}
                className="p-1 rounded-full hover:bg-brand-rose/10 transition-colors"
                aria-label="Minimizar"
              >
                <X size={14} className="text-brand-burgundy/50" />
              </button>
            </div>

            {/* Song Title */}
            <p className="font-serif text-sm text-brand-burgundy mb-3 truncate">
              {currentTitle}
            </p>

            {/* Progress Bar */}
            <div
              className="w-full h-1 bg-brand-beige/60 rounded-full cursor-pointer mb-3 group"
              onClick={handleProgressClick}
            >
              <motion.div
                className="h-full bg-brand-rose rounded-full relative"
                style={{ width: `${progress}%` }}
                transition={{ duration: 0.1 }}
              >
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 bg-brand-rose rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-sm" />
              </motion.div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-between">
              {/* Play/Pause */}
              <button
                onClick={togglePlay}
                className="flex items-center justify-center w-10 h-10 rounded-full bg-brand-rose/10 hover:bg-brand-rose/20 transition-colors"
                aria-label={isPlaying ? "Pausar" : "Reproduzir"}
              >
                <motion.span
                  animate={isPlaying ? { scale: [1, 1.2, 1] } : { scale: 1 }}
                  transition={
                    isPlaying
                      ? { repeat: Infinity, duration: 1.2, ease: "easeInOut" }
                      : {}
                  }
                  className="text-brand-rose text-lg"
                >
                  {isPlaying ? "❤️" : "🤍"}
                </motion.span>
              </button>

              {/* Volume */}
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  className="p-1 rounded-full hover:bg-brand-rose/10 transition-colors"
                  aria-label={isMuted ? "Ativar som" : "Silenciar"}
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX size={14} className="text-brand-burgundy/50" />
                  ) : (
                    <Volume2 size={14} className="text-brand-burgundy/50" />
                  )}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={isMuted ? 0 : volume}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    setVolume(v);
                    if (v > 0) setIsMuted(false);
                  }}
                  className="w-16 h-1 appearance-none bg-brand-beige/60 rounded-full cursor-pointer accent-brand-rose [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-2.5 [&::-webkit-slider-thumb]:h-2.5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-brand-rose [&::-webkit-slider-thumb]:cursor-pointer"
                  aria-label="Volume"
                />
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.button
            key="collapsed"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsExpanded(true)}
            className="relative w-12 h-12 rounded-full bg-white/80 backdrop-blur-md border border-brand-rose/20 shadow-lg flex items-center justify-center cursor-pointer group"
            aria-label="Abrir leitor de música"
          >
            {/* Pulse ring when playing */}
            {isPlaying && (
              <motion.div
                className="absolute inset-0 rounded-full border-2 border-brand-rose/30"
                animate={{ scale: [1, 1.4], opacity: [0.5, 0] }}
                transition={{ repeat: Infinity, duration: 1.5, ease: "easeOut" }}
              />
            )}

            {isPlaying ? (
              /* Equalizer bars animation */
              <div className="flex items-end gap-[2px] h-4">
                {[0, 0.2, 0.1].map((delay, i) => (
                  <motion.div
                    key={i}
                    className="w-[3px] bg-brand-rose rounded-full"
                    animate={{ height: ["6px", "16px", "8px", "14px", "6px"] }}
                    transition={{
                      repeat: Infinity,
                      duration: 0.8,
                      delay,
                      ease: "easeInOut",
                    }}
                  />
                ))}
              </div>
            ) : (
              <motion.span
                className="text-lg"
                animate={{ scale: [1, 1.15, 1] }}
                transition={{
                  repeat: Infinity,
                  duration: 2,
                  ease: "easeInOut",
                }}
              >
                🤍
              </motion.span>
            )}
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
