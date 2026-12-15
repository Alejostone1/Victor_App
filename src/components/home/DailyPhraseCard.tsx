"use client";

import { motion } from "framer-motion";
import { useSpeaker } from "@/components/lesson/AudioButtons";
import { UI_STRINGS } from "@/lib/config";
import type { DailyPhrase } from "@/lib/content/dailyPhrases";
import { cn } from "@/lib/utils";

const t = UI_STRINGS.home;

/** "Frase del día": una frase útil con 🔊 y 🐢; cambia cada día. */
export function DailyPhraseCard({ phrase }: { phrase: DailyPhrase }) {
  const { speaking, play } = useSpeaker();
  return (
    <section className="flex flex-col gap-2 rounded-3xl border-2 border-border bg-surface p-4" aria-labelledby="phrase-title">
      <h2 id="phrase-title" className="text-sm font-black uppercase tracking-wider text-muted">
        💬 {t.phraseTitle}
      </h2>
      <div className="flex items-center gap-3">
        <div className="flex min-w-0 flex-1 flex-col">
          <p lang="en" className="text-2xl font-extrabold leading-tight">
            {phrase.en}
          </p>
          <p className="text-lg text-muted">{phrase.es}</p>
        </div>
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={() => play(phrase.en)}
          aria-label={t.phraseListen}
          className={cn(
            "flex size-14 shrink-0 items-center justify-center rounded-full bg-primary text-2xl text-primary-foreground shadow-[0_4px_0_0_rgb(0_0_0/0.2)]",
            speaking === "normal" && "ring-4 ring-primary/30",
          )}
        >
          <span aria-hidden="true">🔊</span>
        </motion.button>
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={() => play(phrase.en, "slow")}
          aria-label={t.phraseSlow}
          className={cn(
            "flex size-14 shrink-0 items-center justify-center rounded-full border-2 border-border bg-background text-2xl",
            speaking === "slow" && "border-primary",
          )}
        >
          <span aria-hidden="true">🐢</span>
        </motion.button>
      </div>
    </section>
  );
}
