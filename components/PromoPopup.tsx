"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BsArrowRight, BsXLg } from "react-icons/bs";
import { PROMO, PROMO_COPY, isPromoActive } from "./promo";

const SEEN_KEY = `crumella_promo_popup_${PROMO.name}`;

/**
 * Promo popup for the order page. Shows once per browser session (so it is seen,
 * but doesn't nag on every navigation). Closes via X, button, Esc or backdrop.
 */
export default function PromoPopup({ suppress = false }: { suppress?: boolean }) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (suppress || !isPromoActive()) return;
    try {
      if (sessionStorage.getItem(SEEN_KEY)) return;
    } catch {}
    const t = setTimeout(() => {
      setOpen(true);
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {}
    }, 700);
    return () => clearTimeout(t);
  }, [suppress]);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, close]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="promo-popup"
          className="fixed inset-0 z-[100] flex items-end justify-center p-4 sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <div className="absolute inset-0 bg-black/55 backdrop-blur-sm" onClick={close} aria-hidden />

          {/* Card is sized so the square poster + button always fit the screen, width and height. */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={PROMO.name}
            className="relative overflow-hidden rounded-3xl bg-[#fffdf7] shadow-2xl"
            style={{ width: "min(30rem, calc(100vw - 2rem), calc(100vh - 8.5rem))" }}
            initial={reduce ? false : { opacity: 0, y: 36, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? undefined : { opacity: 0, y: 24, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
          >
            <div className="relative aspect-square w-full">
              <Image
                src="/promo/holiday-promo.png"
                alt={PROMO_COPY.popupAlt}
                fill
                priority
                quality={85}
                sizes="(max-width: 640px) 92vw, 480px"
                className="object-cover"
              />
              <button
                ref={closeRef}
                onClick={close}
                aria-label="Close"
                className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-black shadow-md backdrop-blur transition-colors hover:bg-black hover:text-white"
              >
                <BsXLg size={14} />
              </button>
            </div>

            <div className="p-3">
              <button
                onClick={close}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-black py-3.5 text-base font-bold text-white transition-all duration-300 hover:bg-[#a7dff4] hover:text-black active:scale-95"
              >
                {PROMO_COPY.popupCta}
                <BsArrowRight size={18} />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
