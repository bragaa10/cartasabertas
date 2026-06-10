"use client";

import React, { useState, useEffect } from "react";

interface TypewriterProps {
  phrases?: string[];
  typingSpeed?: number;
  deletingSpeed?: number;
  delayBetween?: number;
}

export default function Typewriter({
  phrases,
  typingSpeed = 80,
  deletingSpeed = 40,
  delayBetween = 2500,
}: TypewriterProps) {
  const nomeDela = process.env.NEXT_PUBLIC_NOME_DELA || "Clara";
  const defaultPhrases = [`Cartas para ${nomeDela}`, "O Nosso Diário de Amor", "Cada Carta, um Pedaço de Nós"];
  const activePhrases = phrases || defaultPhrases;
  const [currentPhraseIndex, setCurrentPhraseIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    const currentPhrase = activePhrases[currentPhraseIndex];

    if (isDeleting) {
      // Deleting character
      timer = setTimeout(() => {
        setDisplayedText((prev) => prev.slice(0, -1));
      }, deletingSpeed);
    } else {
      // Typing character
      timer = setTimeout(() => {
        setDisplayedText(currentPhrase.slice(0, displayedText.length + 1));
      }, typingSpeed);
    }

    // Handlers
    if (!isDeleting && displayedText === currentPhrase) {
      // Wait before deleting
      timer = setTimeout(() => {
        setIsDeleting(true);
      }, delayBetween);
    } else if (isDeleting && displayedText === "") {
      setIsDeleting(false);
      setCurrentPhraseIndex((prev) => (prev + 1) % activePhrases.length);
    }

    return () => clearTimeout(timer);
  }, [displayedText, isDeleting, currentPhraseIndex, activePhrases, typingSpeed, deletingSpeed, delayBetween]);

  return (
    <h1 className="font-serif text-3.5xl sm:text-5xl md:text-6xl font-extrabold text-brand-burgundy tracking-tight min-h-[3rem] sm:min-h-[4rem] flex justify-center md:justify-start items-center">
      <span>{displayedText}</span>
      <span className="w-[3px] h-[2.2rem] sm:h-[3.5rem] bg-brand-rose ml-1 inline-block animate-blink shrink-0"></span>
      <style jsx global>{`
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        .animate-blink {
          animation: blink 0.9s infinite;
        }
      `}</style>
    </h1>
  );
}
