"use client";

import React, { useState, useEffect } from "react";

export default function DaysCounter() {
  const [timeTogether, setTimeTogether] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const startDateStr = process.env.NEXT_PUBLIC_DATA_INICIO || "2024-06-10";
    const startDate = new Date(startDateStr);

    const updateCounter = () => {
      const now = new Date();
      const diffMs = now.getTime() - startDate.getTime();

      if (diffMs < 0) {
        setTimeTogether({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      const seconds = Math.floor((diffMs / 1000) % 60);
      const minutes = Math.floor((diffMs / (1000 * 60)) % 60);
      const hours = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
      const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      setTimeTogether({ days, hours, minutes, seconds });
    };

    updateCounter();
    const interval = setInterval(updateCounter, 1000);

    return () => clearInterval(interval);
  }, []);

  if (!mounted) {
    return (
      <div className="flex gap-4 justify-center items-center mt-6 select-none opacity-0">
        <div className="text-center bg-white/40 backdrop-blur-md rounded-xl p-3 border border-brand-rose/10 shadow-sm min-w-[70px]">
          <span className="block font-serif text-2xl font-bold text-brand-burgundy">0</span>
          <span className="text-[10px] text-brand-burgundy/70 uppercase font-semibold">dias</span>
        </div>
      </div>
    );
  }

  const timeItems = [
    { label: "dias", value: timeTogether.days },
    { label: "horas", value: timeTogether.hours },
    { label: "minutos", value: timeTogether.minutes },
    { label: "segundos", value: timeTogether.seconds },
  ];

  return (
    <div className="flex gap-2 sm:gap-4 justify-center md:justify-start items-center mt-6 select-none">
      {timeItems.map((item, index) => (
        <React.Fragment key={item.label}>
          <div className="text-center bg-white/60 backdrop-blur-md rounded-xl p-2.5 sm:p-3.5 border border-brand-rose/20 shadow-sm hover:shadow-md transition-all duration-300 min-w-[65px] sm:min-w-[85px] group hover:scale-[1.03]">
            <span className="block font-mono text-xl sm:text-3xl font-extrabold text-brand-burgundy transition-all duration-300 group-hover:text-brand-rose">
              {item.value}
            </span>
            <span className="text-[9px] sm:text-[10px] text-brand-burgundy/70 uppercase font-bold tracking-wider">
              {item.label}
            </span>
          </div>
          {index < timeItems.length - 1 && (
            <span className="text-brand-rose/60 font-serif text-lg sm:text-2xl animate-pulse">:</span>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}
