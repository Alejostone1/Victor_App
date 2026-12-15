"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { UI_STRINGS } from "@/lib/config";
import { WHATS_NEW, WHATS_NEW_STORAGE_KEY } from "@/lib/whatsNew";

const t = UI_STRINGS.whatsNew;

function markSeen() {
  try {
    localStorage.setItem(WHATS_NEW_STORAGE_KEY, WHATS_NEW.id);
  } catch {
    // Sin localStorage (modo privado): el aviso puede volver a salir, no pasa nada.
  }
}

/**
 * Tarjeta 🎁 "Novedades" del inicio y hoja que sube desde abajo con lo nuevo.
 * La hoja se abre sola una vez por actualización (`WHATS_NEW.id`).
 */
export function WhatsNew({ tryHref }: { tryHref: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let seen: string | null = null;
    try {
      seen = localStorage.getItem(WHATS_NEW_STORAGE_KEY);
    } catch {
      seen = WHATS_NEW.id;
    }
    if (seen === WHATS_NEW.id) return;
    // Un momento después de entrar, para que primero se vea el inicio.
    const timer = setTimeout(() => setOpen(true), 700);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        markSeen();
        setOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  function close() {
    markSeen();
    setOpen(false);
  }

  return (
    <MotionConfig reducedMotion="user">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="soft-pulse flex w-full items-center gap-3 rounded-3xl border-[3px] border-[#f59e0b] bg-surface p-4 text-left shadow-[0_5px_0_0_#d97706] transition-transform active:translate-y-1 active:shadow-none"
      >
        <span className="text-5xl" aria-hidden="true">
          🎁
        </span>
        <span className="flex flex-1 flex-col">
          <span className="text-sm font-black uppercase tracking-wider text-[#b45309] dark:text-[#fbbf24]">{t.cardLabel}</span>
          <span className="text-xl font-extrabold leading-tight">{t.cardTitle(WHATS_NEW.items.length)}</span>
          <span className="text-muted">{t.cardHint}</span>
        </span>
        <span className="text-3xl text-[#d97706]" aria-hidden="true">
          ➜
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            key="whats-new"
            className="fixed inset-0 z-40 flex items-end justify-center bg-black/50 lg:items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="whats-new-title"
              className="flex max-h-[92dvh] w-full max-w-[560px] flex-col gap-4 overflow-y-auto rounded-t-[2rem] bg-background px-5 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] lg:rounded-[2rem]"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 260, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
            >
              <span className="h-1.5 w-12 self-center rounded-full bg-border lg:hidden" aria-hidden="true" />
              <div className="flex flex-col items-center gap-1 text-center">
                <motion.span
                  className="text-6xl"
                  aria-hidden="true"
                  initial={{ scale: 0, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 300, damping: 12, delay: 0.15 }}
                >
                  🎁
                </motion.span>
                <h2 id="whats-new-title" className="text-3xl font-extrabold leading-tight">
                  {t.title}
                </h2>
                <p className="text-lg text-muted">{t.subtitle}</p>
              </div>
              <ul className="flex flex-col gap-3">
                {WHATS_NEW.items.map((item, i) => (
                  <motion.li
                    key={item.title}
                    className="flex items-center gap-3 rounded-3xl border-2 border-border bg-surface p-3"
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + i * 0.08 }}
                  >
                    <span
                      className="flex size-14 shrink-0 items-center justify-center rounded-2xl text-3xl"
                      style={{ backgroundColor: item.tint }}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    <span className="flex flex-col">
                      <span className="text-lg font-extrabold leading-tight">{item.title}</span>
                      <span className="text-muted">{item.text}</span>
                    </span>
                  </motion.li>
                ))}
              </ul>
              <Link
                href={tryHref}
                onClick={markSeen}
                className="flex min-h-14 items-center justify-center rounded-2xl bg-primary px-6 text-xl font-extrabold text-primary-foreground shadow-[0_5px_0_0_rgb(0_0_0/0.25)] active:translate-y-0.5 active:shadow-none"
              >
                {t.tryIt}
              </Link>
              <button type="button" onClick={close} className="min-h-touch text-lg font-bold text-muted">
                {t.notNow}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
