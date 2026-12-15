"use client";

import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { ActionBar } from "@/components/lesson/ActionBar";
import { ExerciseTitle } from "@/components/lesson/ExerciseTitle";
import { Button } from "@/components/ui/Button";
import { Visual } from "@/components/ui/Visual";
import { UI_STRINGS } from "@/lib/config";
import { gradeText } from "@/lib/grading";
import type { ExerciseProps } from "./types";

/** "r _ _" para "red"; "g _ _ _ _   m _ _ _ _ _ _" para frases. */
function letterHint(answer: string): string {
  return answer
    .split(" ")
    .map((word) => word.split("").map((ch, i) => (i === 0 || !/[a-z]/i.test(ch) ? ch : "_")).join(" "))
    .join("   ");
}

/** Mira la imagen y escribe la palabra en inglés. Puede pedir una pista sin castigo. */
export function SeeType({ exercise, retry, locked, onAnswer }: ExerciseProps<"see_type">) {
  const [value, setValue] = useState("");
  const [hint, setHint] = useState(false);
  const [checked, setChecked] = useState(false);

  function check(event?: FormEvent) {
    event?.preventDefault();
    if (!value.trim() || checked) return;
    setChecked(true);
    const result = gradeText(value, exercise.answer, exercise.accept);
    onAnswer({
      isCorrect: result !== "wrong",
      userAnswer: value.trim(),
      feedback: { result, correctAnswer: exercise.answer, audio: exercise.answer },
    });
  }

  return (
    <form onSubmit={check} className="flex flex-col gap-6">
      <ExerciseTitle retry={retry}>{UI_STRINGS.lesson.instructions.see_type}</ExerciseTitle>
      <motion.div
        initial={{ scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 16 }}
        className="mx-auto flex min-h-40 w-full max-w-xs flex-col items-center justify-center gap-3 rounded-3xl border-2 border-border bg-surface p-6 shadow-[0_6px_0_0_var(--border)]"
      >
        <Visual visual={exercise.visual} size="xl" className={exercise.visual.symbol ? "text-primary" : undefined} />
        {exercise.es && <p className="text-xl font-bold text-muted">{exercise.es}</p>}
      </motion.div>

      {hint ? (
        <p className="text-center text-2xl font-bold" lang="en" aria-live="polite">
          <span className="text-lg font-semibold text-muted">{UI_STRINGS.lesson.seeTypeHintLabel} </span>
          <span className="whitespace-pre tracking-wider">{letterHint(exercise.answer)}</span>
        </p>
      ) : (
        <Button variant="ghost" onClick={() => setHint(true)} disabled={checked || locked}>
          💡 {UI_STRINGS.lesson.seeTypeHint}
        </Button>
      )}

      <input
        lang="en"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        readOnly={checked || locked}
        autoCapitalize="none"
        autoCorrect="off"
        autoComplete="off"
        spellCheck={false}
        aria-label={UI_STRINGS.lesson.instructions.see_type}
        placeholder={UI_STRINGS.lesson.typeHere}
        className="w-full rounded-2xl border-2 border-border bg-surface px-4 py-4 text-center text-2xl font-bold outline-none focus:border-primary"
      />
      {!checked && (
        <ActionBar>
          <Button type="submit" disabled={!value.trim()}>
            {UI_STRINGS.check}
          </Button>
        </ActionBar>
      )}
    </form>
  );
}
