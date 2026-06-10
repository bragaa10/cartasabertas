"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";

interface Greeting {
  message: string;
  emoji: string;
  subtitle: string;
}

function getGreeting(hour: number, name: string): Greeting {
  if (hour >= 6 && hour < 12) {
    return {
      message: `Bom dia, ${name}`,
      emoji: "☀️",
      subtitle: "Que este dia te traga o sorriso que mereces.",
    };
  }
  if (hour >= 12 && hour < 18) {
    return {
      message: `Boa tarde, ${name}`,
      emoji: "🌸",
      subtitle: "Espero que o teu dia esteja a ser tão bonito como tu.",
    };
  }
  if (hour >= 18 && hour < 24) {
    return {
      message: `Boa noite, ${name}`,
      emoji: "🌙",
      subtitle: "Lê estas palavras e sente o meu abraço à distância.",
    };
  }
  // 0-6
  return {
    message: `Não consegues dormir, ${name}?`,
    emoji: "💫",
    subtitle: "Eu também penso em ti a estas horas.",
  };
}

export default function TimeGreeting() {
  const [mounted, setMounted] = useState(false);
  const [greeting, setGreeting] = useState<Greeting | null>(null);

  useEffect(() => {
    const hour = new Date().getHours();
    const nomeDela = process.env.NEXT_PUBLIC_NOME_DELA || "Clara";
    setGreeting(getGreeting(hour, nomeDela));
    setMounted(true);
  }, []);

  if (!mounted || !greeting) {
    return <div className="h-10" />;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="mb-3 text-center"
    >
      <p className="font-sans text-sm text-brand-burgundy/60">
        <span>{greeting.message}</span>{" "}
        <motion.span
          className="inline-block"
          animate={{
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            repeatType: "loop",
            ease: "easeInOut",
          }}
        >
          {greeting.emoji}
        </motion.span>
      </p>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.5, ease: "easeOut" }}
        className="mt-1 font-sans text-xs text-brand-burgundy/40"
      >
        {greeting.subtitle}
      </motion.p>
    </motion.div>
  );
}
