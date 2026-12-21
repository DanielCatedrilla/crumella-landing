"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BsCheckLg } from "react-icons/bs";
import { PROMO_COPY, PROMO_TIERS, getPromoState } from "./promo";

const MAX = PROMO_TIERS[PROMO_TIERS.length - 1].minBoxes;
const EASE = [0.22, 1, 0.36, 1] as const;
const MARKER = 28; // px, milestone photo size
const CONFETTI = ["#000000", "#a7dff4", "#d9b98f", "#fbcfe8"];

const statusFor = (boxes: number) => {
  if (boxes >= MAX) return PROMO_COPY.three;
  if (boxes >= PROMO_TIERS[0].minBoxes) return PROMO_COPY.two;
  if (boxes === 1) return PROMO_COPY.one;
  return PROMO_COPY.zero;
};

// Deterministic per burst, so render stays pure.
const rnd = (n: number, seed: number) => {
  const x = Math.sin(n * 12.9898 + seed * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

function Confetti({ seed, inward }: { seed: number; inward?: boolean }) {
  const N = 24;
  return (
    <span aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 z-20">
      {Array.from({ length: N }, (_, i) => {
        const angle = (i / N) * Math.PI * 2 + rnd(i, seed) * 0.6;
        const dist = 30 + rnd(i + 50, seed) * 46;
        // The last milestone sits at the card edge, so its burst only fans out leftwards.
        const px = inward ? -Math.abs(Math.cos(angle)) * dist - 6 : Math.cos(angle) * dist;
        const py = Math.sin(angle) * dist - 10;
        const round = i % 3 === 0;
        return (
          <motion.span
            key={i}
            className="absolute block"
            style={{
              width: round ? 6 : 5,
              height: round ? 6 : 9,
              borderRadius: round ? 9999 : 1,
              background: CONFETTI[i % CONFETTI.length],
              left: -3,
              top: -4,
            }}
            initial={{ x: 0, y: 0, opacity: 1, scale: 0.3, rotate: 0 }}
            animate={{
              x: [0, px, px * 1.15],
              y: [0, py, py + 30],
              opacity: [1, 1, 0],
              scale: [0.3, 1, 1],
              rotate: (rnd(i + 90, seed) - 0.5) * 720,
            }}
            transition={{ duration: 1 + rnd(i + 20, seed) * 0.4, times: [0, 0.4, 1], ease: "easeOut" }}
          />
        );
      })}
    </span>
  );
}

export default function PromoProgress({ cart }: { cart: Record<number, number> }) {
  const reduce = useReducedMotion();
  const { active, boxes, freeItems } = getPromoState(cart);
  const earnedIds = freeItems.map((f) => f.id);

  // Celebrate only when a gift is newly earned: never on first render, never when removing boxes.
  const [ready, setReady] = useState(false);
  const [bursts, setBursts] = useState<Record<string, number>>({});
  const prevBoxes = useRef<number | null>(null);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 0);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    const prev = prevBoxes.current;
    prevBoxes.current = boxes;
    if (prev === null || boxes <= prev || reduce) return;
    const newly = PROMO_TIERS.filter((t) => prev < t.minBoxes && boxes >= t.minBoxes && earnedIds.includes(t.rewardId));
    if (!newly.length) return;
    const t = setTimeout(
      () => setBursts((b) => ({ ...b, ...Object.fromEntries(newly.map((n) => [n.rewardId, (b[n.rewardId] ?? 0) + 1])) })),
      300 // let the bar get there first
    );
    return () => clearTimeout(t);
  }, [boxes, reduce]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!active) return null;
  const pct = Math.min(1, boxes / MAX) * 100;
  const message = statusFor(boxes);

  return (
    <section
      aria-label={PROMO_COPY.title}
      className="w-full rounded-2xl border border-gray-200 bg-white px-3.5 pb-3 pt-3 shadow-sm"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 grow">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={message}
              initial={reduce ? false : { opacity: 0, y: 8, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reduce ? undefined : { opacity: 0, y: -8, filter: "blur(3px)" }}
              transition={{ duration: 0.25, ease: EASE }}
              className="text-[13px] font-bold leading-5 text-black"
              aria-live="polite"
            >
              {message}
            </motion.p>
          </AnimatePresence>
        </div>
        <span className="shrink-0 text-[12px] font-bold tabular-nums text-gray-400">
          {Math.min(boxes, MAX)}/{MAX}
        </span>
      </div>

      {/* Progress bar with the gift milestones. The right margin leaves room for the last photo. */}
      <div className="relative mb-2 mt-5 h-1.5" style={{ marginRight: MARKER / 2 }}>
        <div className="absolute inset-0 overflow-hidden rounded-full bg-gray-100">
          <motion.div
            className="absolute inset-y-0 left-0 overflow-hidden rounded-full bg-black"
            initial={false}
            animate={{ width: `${pct}%` }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 110, damping: 20 }}
          >
            {!reduce && pct > 0 && (
              <motion.span
                aria-hidden
                className="absolute inset-y-0 w-10 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                animate={{ x: ["-100%", "600%"] }}
                transition={{ duration: 2.2, ease: "easeInOut", repeat: Infinity, repeatDelay: 1.6 }}
              />
            )}
          </motion.div>
        </div>

        {PROMO_TIERS.map((t, i) => {
          const earned = earnedIds.includes(t.rewardId);
          const last = i === PROMO_TIERS.length - 1;
          return (
            <div key={t.rewardId} className="absolute top-1/2" style={{ left: `${(t.minBoxes / MAX) * 100}%` }}>
              <motion.div
                key={`${t.rewardId}-${earned}`}
                initial={earned && ready && !reduce ? { scale: 0.6 } : false}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 420, damping: 13 }}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{ width: MARKER, height: MARKER }}
                title={t.cardName}
              >
                <div
                  className={`relative h-full w-full overflow-hidden rounded-full border-2 bg-white shadow-sm transition-[filter,opacity,border-color] duration-300 ${
                    earned ? "border-black" : "border-gray-300 opacity-60 grayscale"
                  }`}
                >
                  <Image src={t.src} alt={t.cardName} fill sizes="28px" className="object-cover" />
                </div>
                {earned && (
                  <span className="absolute -right-1 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-black text-white ring-2 ring-white">
                    <BsCheckLg size={8} aria-label="Unlocked" />
                  </span>
                )}
              </motion.div>
              {bursts[t.rewardId] ? <Confetti key={bursts[t.rewardId]} seed={bursts[t.rewardId] + i * 7} inward={last} /> : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
