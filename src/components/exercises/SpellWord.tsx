"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ActionBar } from "@/components/lesson/ActionBar";
import { ExerciseTitle } from "@/components/lesson/ExerciseTitle";
import { Button } from "@/components/ui/Button";
import { Visual } from "@/components/ui/Visual";
import { UI_STRINGS } from "@/lib/config";
import { gradeSpelling } from "@/lib/grading";
import { speak } from "@/lib/speech/tts";
import { playTap } from "@/lib/sound";
import { cn, seededShuffle } from "@/lib/utils";
import type { ExerciseProps } from "./types";

type Tile = { id: number; letter: string };

const ALPHABET = "abcdefghijklmnopqrstuvwxyz";
const tileClasses =
  "flex size-14 items-center justify-center rounded-2xl border-2 border-border bg-surface text-3xl font-black shadow-[0_3px_0_0_var(--border)]";

/** Letras de la palabra + unas de más para despistar, mezcladas. */
function buildTiles(answer: string, extra: string | undefined, seed: string): Tile[] {
  const letters = answer.toLowerCase().split("");
  const decoys =
    extra ?? seededShuffle(ALPHABET.split("").filter((l) => !letters.includes(l)), `${seed}:${answer}`).slice(0, 2).join("");
  return seededShuffle([...letters, ...decoys.split("")].map((letter, id) => ({ id, letter })), seed);
}

/** Arma la palabra tocando fichas de letras: escritura sin teclado. */
export function SpellWord({ exercise, seed, retry, locked, onAnswer }: ExerciseProps<"spell_word">) {
  const tiles = useMemo(() => buildTiles(exercise.answer, exercise.extra, seed), [exercise.answer, exercise.extra, seed]);
  const [chosen, setChosen] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const disabled = checked || locked;
  const slots = exercise.answer.length;
  const hasVisual = Boolean(exercise.emoji || exercise.color || exercise.symbol);

  function add(tile: Tile) {
    if (disabled || chosen.length >= slots) return;
    playTap();
    setChosen((c) => [...c, tile.id]);
  }

  function removeLast() {
    if (disabled) return;
    setChosen((c) => c.slice(0, -1));
  }

  function check() {
    setChecked(true);
    const word = chosen.map((id) => tiles.find((t) => t.id === id)?.letter ?? "").join("");
    const result = gradeSpelling(word, exercise.answer);
    onAnswer({
      isCorrect: result === "correct",
      userAnswer: word,
      feedback: { result, correctAnswer: exercise.answer.toLowerCase(), audio: exercise.answer },
    });
    void speak(exercise.answer);
  }

  return (
    <div className="flex flex-col gap-6">
      <ExerciseTitle retry={retry}>{UI_STRINGS.lesson.instructions.spell_word}</ExerciseTitle>

      <div className="mx-auto flex w-full max-w-xs flex-col items-center gap-3 rounded-3xl border-2 border-border bg-surface p-5 shadow-[0_6px_0_0_var(--border)]">
        {hasVisual && <Visual visual={exercise} size="lg" />}
        {exercise.es && <p className="text-2xl font-bold">{exercise.es}</p>}
      </div>

      <div
        className="mx-auto grid w-full justify-center gap-2"
        style={{ gridTemplateColumns: `repeat(${slots}, minmax(0, 3.5rem))` }}
        aria-label={UI_STRINGS.lesson.spellEmpty}
      >
        {Array.from({ length: slots }, (_, i) => {
          const id = chosen[i];
          const letter = id === undefined ? "" : tiles.find((t) => t.id === id)?.letter;
          return (
            <span
              key={i}
              lang="en"
              className={cn(
                "flex aspect-square w-full items-center justify-center rounded-2xl border-2 text-3xl font-black",
                letter ? "border-primary bg-primary/10" : "border-dashed border-muted bg-surface",
              )}
            >
              {letter}
            </span>
          );
        })}
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {tiles.map((tile) => {
          const used = chosen.includes(tile.id);
          return (
            <motion.button
              key={tile.id}
              type="button"
              lang="en"
              whileTap={{ scale: 0.9 }}
              onClick={() => add(tile)}
              disabled={disabled || used}
              aria-label={tile.letter}
              className={cn(tileClasses, used && "invisible")}
            >
              {tile.letter}
            </motion.button>
          );
        })}
      </div>

      {!checked && (
        <ActionBar>
          <div className="flex w-full gap-3">
            <Button variant="secondary" className="w-auto" onClick={removeLast} disabled={chosen.length === 0}>
              <span aria-hidden="true">⌫</span> {UI_STRINGS.lesson.spellErase}
            </Button>
            <Button onClick={check} disabled={chosen.length < slots}>
              {UI_STRINGS.check}
            </Button>
          </div>
        </ActionBar>
      )}
    </div>
  );
}
