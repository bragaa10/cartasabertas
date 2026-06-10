"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Heart } from "lucide-react";

interface WaxSealProps {
  isVisible: boolean;
}

export default function WaxSeal({ isVisible }: WaxSealProps) {
  return (
    <AnimatePresence>
      {isVisible && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center z-10">
          {/* Wax seal */}
          <motion.div
            initial={{ y: -120, scale: 1.3, opacity: 0, rotate: 8 }}
            animate={{ y: 0, scale: 1, opacity: 1, rotate: -3 }}
            transition={{
              type: "spring",
              stiffness: 260,
              damping: 18,
              mass: 1.2,
              delay: 0.1,
            }}
            className="relative"
          >
            {/* Outer seal body */}
            <div
              className="relative flex items-center justify-center rounded-full wax-seal-glow"
              style={{
                width: 80,
                height: 80,
                background:
                  "radial-gradient(circle at 35% 35%, #b8445a 0%, #8B3A4A 50%, #6b2535 100%)",
                boxShadow:
                  "0 4px 16px rgba(139, 58, 74, 0.45), inset 0 2px 6px rgba(255, 255, 255, 0.12), inset 0 -2px 4px rgba(0, 0, 0, 0.2), 0 1px 3px rgba(0, 0, 0, 0.3)",
              }}
            >
              {/* Inner ring / stamp impression */}
              <div
                className="absolute inset-2 rounded-full"
                style={{
                  border: "1.5px solid rgba(255, 255, 255, 0.12)",
                  boxShadow: "inset 0 1px 3px rgba(0, 0, 0, 0.15)",
                }}
              />

              {/* Decorative dot border */}
              <div
                className="absolute inset-3 rounded-full"
                style={{
                  border: "1px dashed rgba(255, 255, 255, 0.08)",
                }}
              />

              {/* Heart icon */}
              <Heart
                className="relative z-10 fill-current"
                size={26}
                strokeWidth={1.5}
                style={{
                  color: "rgba(255, 220, 225, 0.85)",
                  filter: "drop-shadow(0 1px 2px rgba(0, 0, 0, 0.2))",
                }}
              />

              {/* Wax drip details */}
              <div
                className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full"
                style={{
                  width: 12,
                  height: 6,
                  background:
                    "radial-gradient(ellipse, #8B3A4A 0%, #6b2535 100%)",
                  boxShadow: "0 2px 4px rgba(0, 0, 0, 0.2)",
                }}
              />
              <div
                className="absolute -bottom-0.5 left-[30%] rounded-full"
                style={{
                  width: 7,
                  height: 4,
                  background:
                    "radial-gradient(ellipse, #8B3A4A 0%, #6b2535 100%)",
                  boxShadow: "0 1px 2px rgba(0, 0, 0, 0.15)",
                }}
              />
            </div>
          </motion.div>

          {/* "Lida com carinho" text */}
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.8,
              delay: 0.7,
              ease: "easeOut",
            }}
            className="mt-3 font-serif text-sm italic text-brand-burgundy/60"
          >
            Lida com carinho ❤️
          </motion.p>

          {/* Inline styles for the wax glow keyframe animation */}
          <style jsx>{`
            @keyframes waxGlow {
              0%,
              100% {
                box-shadow: 0 4px 16px rgba(139, 58, 74, 0.45),
                  inset 0 2px 6px rgba(255, 255, 255, 0.12),
                  inset 0 -2px 4px rgba(0, 0, 0, 0.2),
                  0 1px 3px rgba(0, 0, 0, 0.3),
                  0 0 12px rgba(201, 112, 122, 0);
              }
              50% {
                box-shadow: 0 4px 16px rgba(139, 58, 74, 0.45),
                  inset 0 2px 6px rgba(255, 255, 255, 0.12),
                  inset 0 -2px 4px rgba(0, 0, 0, 0.2),
                  0 1px 3px rgba(0, 0, 0, 0.3),
                  0 0 18px rgba(201, 112, 122, 0.15);
              }
            }
            .wax-seal-glow {
              animation: waxGlow 3s ease-in-out infinite;
            }
          `}</style>
        </div>
      )}
    </AnimatePresence>
  );
}
