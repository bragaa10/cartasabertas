"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";

interface Quote {
  text: string;
  author: string;
}

const quotes: Quote[] = [
  {
    text: "Amar não é olhar um para o outro, é olhar juntos na mesma direção.",
    author: "Antoine de Saint-Exupéry",
  },
  {
    text: "Posso escrever os versos mais tristes esta noite. Eu amei-a, e por vezes ela também me amou.",
    author: "Pablo Neruda",
  },
  {
    text: "Tenho em mim todos os sonhos do mundo.",
    author: "Fernando Pessoa",
  },
  {
    text: "Ser poeta é ser mais alto do que os homens! É ter fome, é ter sede de Infinito!",
    author: "Florbela Espanca",
  },
  {
    text: "Que não seja imortal, posto que é chama, mas que seja infinito enquanto dure.",
    author: "Vinícius de Moraes",
  },
  {
    text: "Eu não te escrevo porque sei dizer coisas bonitas. Escrevo porque, sem ti, as coisas perdem o sentido.",
    author: "Anónimo",
  },
  {
    text: "O amor é a poesia dos sentidos.",
    author: "Honoré de Balzac",
  },
  {
    text: "Tu és a resposta para todas as perguntas que o meu coração fez em silêncio.",
    author: "Anónimo",
  },
  {
    text: "Gosto de ti sem saber como, nem quando, nem de onde. Gosto de ti simplesmente.",
    author: "Pablo Neruda",
  },
  {
    text: "E aprendi que se depende sempre, de tanta muita diferente gente. Toda pessoa sempre é as marcas das lições diárias de outras tantas pessoas.",
    author: "Gonzaguinha",
  },
  {
    text: "A alma que falar com amor há de ser ouvida também com amor.",
    author: "São João da Cruz",
  },
  {
    text: "Cada carta que te escrevo é um pedaço da minha alma que viaja até ti.",
    author: "Anónimo",
  },
  {
    text: "Amo como ama o amor. Não conheço nenhuma outra razão para amar senão amar.",
    author: "Fernando Pessoa",
  },
  {
    text: "O essencial é invisível para os olhos. Só se vê bem com o coração.",
    author: "Antoine de Saint-Exupéry",
  },
  {
    text: "Não existem despedidas para nós. Onde quer que estejas, estarás sempre no meu coração.",
    author: "Mahatma Gandhi",
  },
];

function getDayOfYear(): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  return Math.floor(diff / oneDay);
}

export default function DailyQuote() {
  const [mounted, setMounted] = useState(false);
  const [quote, setQuote] = useState<Quote | null>(null);

  useEffect(() => {
    const dayOfYear = getDayOfYear();
    const index = dayOfYear % quotes.length;
    setQuote(quotes[index]);
    setMounted(true);
  }, []);

  if (!mounted || !quote) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1.2, ease: "easeOut" }}
      className="mx-auto max-w-md rounded-xl border border-brand-rose/10 bg-brand-creme/40 px-6 py-5 backdrop-blur-sm"
    >
      <blockquote className="text-center">
        <p className="font-serif text-sm italic leading-relaxed text-brand-burgundy/70">
          &ldquo;{quote.text}&rdquo;
        </p>
        <footer className="mt-2 text-xs tracking-wide text-brand-burgundy/50">
          — {quote.author}
        </footer>
      </blockquote>
    </motion.div>
  );
}
