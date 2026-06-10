"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

interface SecretLetterProps {
  message?: string;
  onTripleClick?: (handler: () => void) => void;
}

interface FloatingHeart {
  id: number;
  x: number;
  y: number;
  size: number;
  rotation: number;
  delay: number;
}

const getSecretMessage = (name: string) => `Esta é a minha carta secreta para ti, ${name}.

Entre todas as pessoas do mundo, eu escolhi-te. E voltaria a escolher-te, em todas as vidas, em todos os universos.

Amo-te mais do que as palavras conseguem dizer — mas vou continuar a tentar, carta após carta.

Para sempre teu.`;

const TRIGGER_WORD = "amo-te";

export default function SecretLetter({
  message,
  onTripleClick,
}: SecretLetterProps) {
  const nomeDela = process.env.NEXT_PUBLIC_NOME_DELA || "Clara";
  const letterMessage = message || getSecretMessage(nomeDela);
  const [isOpen, setIsOpen] = useState(false);
  const [letterRevealed, setLetterRevealed] = useState(false);
  const [hearts, setHearts] = useState<FloatingHeart[]>([]);
  const [showConfetti, setShowConfetti] = useState(false);
  const typedRef = useRef("");
  const tripleClickCountRef = useRef(0);
  const tripleClickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const triggerOpen = useCallback(() => {
    if (isOpen) return;
    setIsOpen(true);

    // Check if confetti was already shown
    const alreadyDiscovered =
      typeof window !== "undefined" &&
      sessionStorage.getItem("cartas-secret-discovered") === "true";

    if (!alreadyDiscovered) {
      setShowConfetti(true);
      // Generate confetti hearts
      const newHearts: FloatingHeart[] = Array.from({ length: 25 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: 12 + Math.random() * 20,
        rotation: Math.random() * 360,
        delay: Math.random() * 0.6,
      }));
      setHearts(newHearts);
      if (typeof window !== "undefined") {
        sessionStorage.setItem("cartas-secret-discovered", "true");
      }
    }

    // Envelope animation sequence: open after mount
    setTimeout(() => setLetterRevealed(true), 1200);
  }, [isOpen]);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    setLetterRevealed(false);
    setShowConfetti(false);
    setHearts([]);
  }, []);

  // Keyboard trigger: track 'amo-te' typed anywhere
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing in an input/textarea
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      const key = e.key.toLowerCase();
      if (key.length !== 1) return;

      typedRef.current += key;

      // Keep only the last N characters
      if (typedRef.current.length > TRIGGER_WORD.length) {
        typedRef.current = typedRef.current.slice(-TRIGGER_WORD.length);
      }

      if (typedRef.current === TRIGGER_WORD) {
        typedRef.current = "";
        triggerOpen();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [triggerOpen]);

  // Triple-click trigger
  useEffect(() => {
    if (!onTripleClick) return;

    const handleTriple = () => {
      tripleClickCountRef.current += 1;

      if (tripleClickTimerRef.current) {
        clearTimeout(tripleClickTimerRef.current);
      }

      if (tripleClickCountRef.current >= 3) {
        tripleClickCountRef.current = 0;
        triggerOpen();
        return;
      }

      tripleClickTimerRef.current = setTimeout(() => {
        tripleClickCountRef.current = 0;
      }, 500);
    };

    onTripleClick(handleTriple);
  }, [onTripleClick, triggerOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) handleClose();
          }}
        >
          {/* Confetti Hearts */}
          {showConfetti &&
            hearts.map((heart) => (
              <motion.div
                key={heart.id}
                className="fixed pointer-events-none select-none"
                style={{
                  left: `${heart.x}%`,
                  top: `${heart.y}%`,
                  fontSize: `${heart.size}px`,
                }}
                initial={{
                  opacity: 0,
                  scale: 0,
                  rotate: heart.rotation,
                  y: 0,
                }}
                animate={{
                  opacity: [0, 1, 1, 0],
                  scale: [0, 1.2, 1, 0.8],
                  y: [0, -80, -150, -250],
                  rotate: heart.rotation + 180,
                }}
                transition={{
                  duration: 2.5,
                  delay: heart.delay,
                  ease: "easeOut",
                }}
              >
                💕
              </motion.div>
            ))}

          {/* Envelope Container */}
          <motion.div
            className="relative flex flex-col items-center"
            initial={{ y: 300, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 300, opacity: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 25 }}
          >
            {/* Close Button */}
            <motion.button
              className="absolute -top-12 right-0 p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors z-10"
              onClick={handleClose}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              aria-label="Fechar"
            >
              <X size={18} className="text-white" />
            </motion.button>

            {/* Envelope */}
            <div className="relative w-[340px] sm:w-[420px]">
              {/* Envelope Flap */}
              <motion.div
                className="absolute -top-[1px] left-0 right-0 h-24 origin-top z-10"
                initial={{ rotateX: 0 }}
                animate={{ rotateX: letterRevealed ? 180 : 0 }}
                transition={{ duration: 0.6, delay: 0.3, ease: "easeInOut" }}
                style={{ perspective: "600px", transformStyle: "preserve-3d" }}
              >
                <div
                  className="w-full h-full"
                  style={{
                    clipPath: "polygon(0 0, 50% 100%, 100% 0)",
                    background:
                      "linear-gradient(180deg, #d4868f 0%, #C9707A 100%)",
                    backfaceVisibility: "hidden",
                  }}
                />
              </motion.div>

              {/* Envelope Body */}
              <div className="relative bg-gradient-to-b from-brand-rose/90 to-brand-rose rounded-b-xl rounded-t-sm pt-6 pb-4 px-4 shadow-2xl min-h-[200px] overflow-hidden">
                {/* Envelope inner triangle */}
                <div
                  className="absolute top-0 left-0 right-0 h-20 opacity-20"
                  style={{
                    clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                    background: "#8B3A4A",
                  }}
                />

                {/* Letter sliding out */}
                <AnimatePresence>
                  {letterRevealed && (
                    <motion.div
                      className="relative z-20"
                      initial={{ y: 60, opacity: 0 }}
                      animate={{ y: -40, opacity: 1 }}
                      exit={{ y: 60, opacity: 0 }}
                      transition={{
                        type: "spring",
                        stiffness: 150,
                        damping: 20,
                        delay: 0.2,
                      }}
                    >
                      {/* Letter Paper with notebook lines */}
                      <div
                        className="bg-[#FFFEF9] rounded-lg shadow-lg p-6 sm:p-8 relative overflow-hidden"
                        style={{
                          backgroundImage:
                            "repeating-linear-gradient(transparent, transparent 27px, #e8ddd0 27px, #e8ddd0 28px)",
                          backgroundPosition: "0 24px",
                        }}
                      >
                        {/* Red margin line */}
                        <div className="absolute top-0 bottom-0 left-10 w-[1px] bg-brand-rose/30" />

                        {/* Letter content */}
                        <div className="pl-4 relative z-10">
                          {letterMessage.split("\n").map((line, i) => (
                            <motion.p
                              key={i}
                              className={`font-serif text-sm sm:text-base leading-7 text-brand-burgundy/90 ${
                                line.trim() === "" ? "h-7" : ""
                              }`}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: 0.5 + i * 0.15 }}
                            >
                              {line}
                            </motion.p>
                          ))}
                        </div>

                        {/* Paper texture overlay */}
                        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-brand-beige/10 pointer-events-none" />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Envelope texture */}
                {!letterRevealed && (
                  <div className="flex items-center justify-center min-h-[140px]">
                    <motion.span
                      className="text-4xl"
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{
                        repeat: Infinity,
                        duration: 1.5,
                        ease: "easeInOut",
                      }}
                    >
                      💌
                    </motion.span>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
