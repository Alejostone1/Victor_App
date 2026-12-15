"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ListenControls, useAutoPlay } from "@/components/lesson/AudioButtons";
import { ExerciseTitle } from "@/components/lesson/ExerciseTitle";
import { OptionCard, type OptionState } from "@/components/lesson/OptionCard";
import { Visual } from "@/components/ui/Visual";
import { UI_STRINGS } from "@/lib/config";
import { prettySentence } from "@/lib/grading";
import type { ExerciseProps } from "./types";

/** Escucha una frase y mira la imagen: ¿coinciden? Responder es un solo toque. */
export function TrueFalse({ exercise, retry, locked, onAnswer }: ExerciseProps<"true_false">) {
  const [selected, setSelected] = useState<boolean | null>(null);
  useAutoPlay(exercise.audio);
  const t = UI_STRINGS.lesson;

  function choose(value: boolean) {
    if (selected !== null || locked) return;
    setSelected(value);
    const isCorrect = value === exercise.isTrue;
    const said = prettySentence(exercise.audio);
    const correctAnswer = exercise.isTrue
      ? `${t.yes}: ${said}${exercise.es ? ` (${exercise.es})` : ""}`
      : exercise.correct
        ? t.trueFalseCorrect(exercise.correct)
        : t.no;
    onAnswer({
      isCorrect,
      userAnswer: value ? t.yes : t.no,
      feedback: { result: isCorrect ? "correct" : "wrong", correctAnswer, audio: exercise.correct ?? exercise.audio },
    });
  }

  function stateOf(value: boolean): OptionState {
    if (selected === null) return "idle";
    if (value === exercise.isTrue) return "correct";
    return value === selected ? "wrong" : "dim";
  }

  return (
    <div className="flex flex-col gap-6">
      <ExerciseTitle retry={retry}>{t.instructions.true_false}</ExerciseTitle>
      <motion.div
        initial={{ scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 16 }}
        className="mx-auto flex min-h-40 w-full max-w-xs items-center justify-center rounded-3xl border-2 border-border bg-surface p-6 shadow-[0_6px_0_0_var(--border)]"
      >
        <Visual visual={exercise.visual} size="xl" className={exercise.visual.symbol ? "text-primary" : undefined} />
      </motion.div>
      <ListenControls text={exercise.audio} size="md" />
      <div className="grid grid-cols-2 gap-3" role="radiogroup">
        <OptionCard state={stateOf(true)} disabled={selected !== null || locked} onClick={() => choose(true)} className="justify-center text-2xl">
          <span aria-hidden="true">👍</span> {t.yes}
        </OptionCard>
        <OptionCard state={stateOf(false)} disabled={selected !== null || locked} onClick={() => choose(false)} className="justify-center text-2xl">
          <span aria-hidden="true">👎</span> {t.no}
        </OptionCard>
      </div>
    </div>
  );
}
