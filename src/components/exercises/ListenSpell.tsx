"use client";

import { useState, type FormEvent } from "react";
import { ActionBar } from "@/components/lesson/ActionBar";
import { ListenControls, useAutoPlay } from "@/components/lesson/AudioButtons";
import { ExerciseTitle } from "@/components/lesson/ExerciseTitle";
import { Button } from "@/components/ui/Button";
import { UI_STRINGS } from "@/lib/config";
import { gradeSpelling, spelledOut } from "@/lib/grading";
import type { ExerciseProps } from "./types";

/** Escucha el deletreo ("D. O. G.") y escribe la palabra. Practica los nombres de las letras. */
export function ListenSpell({ exercise, retry, locked, onAnswer }: ExerciseProps<"listen_spell">) {
  const audio = spelledOut(exercise.answer);
  const [value, setValue] = useState("");
  const [checked, setChecked] = useState(false);
  useAutoPlay(audio);

  function check(event?: FormEvent) {
    event?.preventDefault();
    if (!value.trim() || checked) return;
    setChecked(true);
    const result = gradeSpelling(value, exercise.answer);
    const word = exercise.answer.toLowerCase();
    onAnswer({
      isCorrect: result === "correct",
      userAnswer: value.trim(),
      feedback: {
        result,
        correctAnswer: exercise.es ? `${word} (${exercise.es})` : word,
        audio: exercise.answer,
      },
    });
  }

  return (
    <form onSubmit={check} className="flex flex-col gap-6">
      <ExerciseTitle retry={retry}>{UI_STRINGS.lesson.instructions.listen_spell}</ExerciseTitle>
      <ListenControls text={audio} className="py-4" />
      <p className="text-center text-lg text-muted">{UI_STRINGS.lesson.spellLetters}</p>
      <input
        lang="en"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        readOnly={checked || locked}
        autoCapitalize="none"
        autoCorrect="off"
        autoComplete="off"
        spellCheck={false}
        aria-label={UI_STRINGS.lesson.instructions.listen_spell}
        placeholder={UI_STRINGS.lesson.typeHere}
        className="w-full rounded-2xl border-2 border-border bg-surface px-4 py-4 text-center text-3xl font-bold tracking-widest outline-none placeholder:text-xl placeholder:font-normal placeholder:tracking-normal focus:border-primary"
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
