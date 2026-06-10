"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";

interface SpecialDate {
  name: string;
  date: Date;
  emoji: string;
}

function getNextOccurrence(month: number, day: number, now: Date): Date {
  const thisYear = new Date(now.getFullYear(), month - 1, day);
  if (thisYear >= new Date(now.getFullYear(), now.getMonth(), now.getDate())) {
    return thisYear;
  }
  return new Date(now.getFullYear() + 1, month - 1, day);
}

function getDaysUntil(from: Date, to: Date): number {
  const fromStart = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const toStart = new Date(to.getFullYear(), to.getMonth(), to.getDate());
  const diffMs = toStart.getTime() - fromStart.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export default function SpecialDatesCounter() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const upcomingDates = useMemo(() => {
    if (!mounted) return [];

    const now = new Date();
    const nomeDela = process.env.NEXT_PUBLIC_NOME_DELA || "Clara";

    // Anniversary of relationship — next occurrence
    const aniversarioStr =
      process.env.NEXT_PUBLIC_DATA_INICIO || "2024-06-10";
    const anivParts = aniversarioStr.split("-").map(Number);
    const aniversarioNext = getNextOccurrence(anivParts[1], anivParts[2], now);

    // Clara's birthday — next occurrence
    const claraStr =
      process.env.NEXT_PUBLIC_ANIVERSARIO_CLARA || "2025-01-15";
    const claraParts = claraStr.split("-").map(Number);
    const claraNext = getNextOccurrence(claraParts[1], claraParts[2], now);

    // Christmas — Dec 25 of current year (or next if passed)
    const natalNext = getNextOccurrence(12, 25, now);

    // Valentine's Day — Feb 14 of next occurrence
    const namoradosNext = getNextOccurrence(2, 14, now);

    const dates: SpecialDate[] = [
      { name: "Aniversário de namoro", date: aniversarioNext, emoji: "💍" },
      { name: `Aniversário de ${nomeDela}`, date: claraNext, emoji: "🎂" },
      { name: "Natal", date: natalNext, emoji: "🎄" },
      { name: "Dia dos Namorados", date: namoradosNext, emoji: "💝" },
    ];

    // Filter to dates within 90 days and sort
    return dates
      .map((d) => ({ ...d, daysUntil: getDaysUntil(now, d.date) }))
      .filter((d) => d.daysUntil >= 0 && d.daysUntil <= 90)
      .sort((a, b) => a.daysUntil - b.daysUntil);
  }, [mounted]);

  if (!mounted) return null;
  if (upcomingDates.length === 0) return null;

  return (
    <div className="w-full overflow-x-auto scrollbar-hide py-2 -mx-1">
      <div className="flex gap-2 px-1 w-max">
        {upcomingDates.map((item, index) => (
          <motion.div
            key={item.name}
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              delay: index * 0.1,
              duration: 0.4,
              ease: "easeOut",
            }}
            className={`rounded-full bg-white/60 border border-brand-rose/15 px-3 py-1.5 whitespace-nowrap select-none flex-shrink-0 ${
              item.daysUntil === 0
                ? "ring-2 ring-brand-rose/30 bg-brand-rose/10"
                : ""
            }`}
          >
            {item.daysUntil === 0 ? (
              <motion.span
                className="text-xs font-sans text-brand-burgundy/80"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{
                  repeat: Infinity,
                  duration: 1.2,
                  ease: "easeInOut",
                }}
              >
                {item.emoji} {item.name} — Hoje! 🎉
              </motion.span>
            ) : (
              <span className="text-xs font-sans text-brand-burgundy/80">
                {item.emoji} {item.name} em {item.daysUntil}{" "}
                {item.daysUntil === 1 ? "dia" : "dias"}
              </span>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
