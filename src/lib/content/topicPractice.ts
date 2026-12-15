// "Practicar este tema": sesión corta que se arma sola con lo aprendido en una unidad.
// Mezcla ejercicios escritos a mano con otros generados desde las tarjetas (flashcards),
// así cada práctica es distinta y combina escuchar, elegir, escribir, deletrear y hablar.
import { UI_STRINGS } from "@/lib/config";
import { getUnit } from "@/lib/content/loader";
import type { Exercise, ExerciseOf, Lesson, Unit } from "@/lib/content/schema";
import { seededShuffle } from "@/lib/utils";

export const TOPIC_PREFIX = "topic:";
export const TOPIC_PRACTICE_SIZE = 10;

export function topicLessonId(unitId: string): string {
  return `${TOPIC_PREFIX}${unitId}`;
}

export function parseTopicId(lessonId: string): string | null {
  if (!lessonId.startsWith(TOPIC_PREFIX)) return null;
  const unitId = lessonId.slice(TOPIC_PREFIX.length);
  return getUnit(unitId) ? unitId : null;
}

type Card = ExerciseOf<"flashcard">;
type VisualFields = { emoji?: string; color?: string; symbol?: string };

const LETTER_CARD = /^[A-Z][a-z]$/;
const SINGLE_WORD = /^[A-Za-z]{2,8}$/;

function visualOf(card: Card): VisualFields | null {
  if (card.color) return { color: card.color };
  if (card.symbol) return { symbol: card.symbol };
  if (card.emoji) return { emoji: card.emoji };
  return null;
}

function slug(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
}

/** Otras tarjetas para usar de distractores, siempre las mismas para la misma palabra. */
function others<T extends { en: string }>(items: readonly T[], card: T, n: number): T[] {
  return seededShuffle(
    items.filter((c) => c.en.toLowerCase() !== card.en.toLowerCase()),
    card.en,
  ).slice(0, n);
}

/** El errorTag más usado en la unidad (para que los fallos de la práctica también cuenten en el refuerzo). */
function mainTag(unit: Unit): string[] {
  const counts = new Map<string, number>();
  for (const l of unit.lessons) for (const e of l.exercises) for (const t of e.errorTags ?? []) counts.set(t, (counts.get(t) ?? 0) + 1);
  const best = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
  return best ? [best[0]] : [];
}

/** "bee. Ball" → letra "bee", palabra "Ball". */
function splitLetterSay(card: Card): { letterSay: string; word: string | null } {
  const [first, second] = (card.say ?? card.en[0]).split(".").map((s) => s.trim());
  return { letterSay: first || card.en[0], word: second && SINGLE_WORD.test(second) ? second : null };
}

function fromLetterCards(cards: readonly Card[], errorTags: string[]): Exercise[] {
  const out: Exercise[] = [];
  for (const card of cards) {
    const letter = card.en[0].toUpperCase();
    const { letterSay, word } = splitLetterSay(card);
    const choices = [card, ...others(cards, card, 2)].map((c) => ({ value: c.en[0].toUpperCase(), symbol: c.en[0].toUpperCase() }));
    out.push({
      id: `g-tap-letter-${letter.toLowerCase()}`,
      type: "tap_choose",
      skill: "listening",
      audio: letterSay,
      word: `${letter} (${card.hint ?? letterSay})`,
      options: choices,
      answer: letter,
      errorTags,
    });
    if (word) {
      out.push({
        id: `g-spell-${slug(word)}`,
        type: "spell_word",
        skill: "writing",
        answer: word.toLowerCase(),
        emoji: card.emoji,
        errorTags,
      });
      if (word.length <= 6) {
        out.push({ id: `g-lspell-${slug(word)}`, type: "listen_spell", skill: "listening", answer: word.toLowerCase(), errorTags });
      }
    }
  }
  return out;
}

function fromWordCards(cards: readonly Card[], errorTags: string[]): Exercise[] {
  const out: Exercise[] = [];
  const withVisual = cards.filter((c) => visualOf(c) !== null);
  for (const card of cards) {
    const id = slug(card.en);
    const visual = visualOf(card);
    // Con frases largas la imagen sola es ambigua: "¿sí o no?" y "escribe lo que ves" solo para palabras cortas.
    const short = card.en.split(" ").length <= 2;
    out.push({ id: `g-speak-${id}`, type: "speak_repeat", skill: "speaking", text: card.en, es: card.es, minScore: 70 });
    if (cards.length >= 3) {
      out.push({
        id: `g-listen-${id}`,
        type: "listen_choose",
        skill: "listening",
        audio: card.en,
        options: [card.es, ...others(cards, card, 2).map((c) => c.es)],
        answer: card.es,
        errorTags,
      });
    }
    if (visual && withVisual.length >= 3) {
      const rivals = others(withVisual, card, 2);
      out.push({
        id: `g-picture-${id}`,
        type: "picture_choose",
        skill: "vocabulary",
        visual,
        options: [card.en, ...rivals.map((c) => c.en)],
        answer: card.en,
        errorTags,
      });
      out.push({
        id: `g-tap-${id}`,
        type: "tap_choose",
        skill: "listening",
        audio: card.en,
        word: `${card.en} (${card.es})`,
        options: [card, ...rivals].map((c) => ({ value: c.en, ...visualOf(c) })),
        answer: card.en,
        errorTags,
      });
    }
    if (visual && short && withVisual.length >= 3) {
      // Verdadero o falso: más o menos la mitad de las veces la imagen es de otra palabra.
      const rival = others(withVisual, card, 1)[0];
      const isTrue = card.en.length % 2 === 0;
      out.push({
        id: `g-tf-${id}`,
        type: "true_false",
        skill: "listening",
        audio: card.en,
        visual: isTrue ? visual : (visualOf(rival) ?? visual),
        isTrue: isTrue || visualOf(rival) === null,
        correct: isTrue ? undefined : rival.en,
        es: card.es,
        errorTags,
      });
    }
    if (visual && short) {
      out.push({ id: `g-see-${id}`, type: "see_type", skill: "writing", visual, answer: card.en, es: card.es, errorTags });
    }
    if (SINGLE_WORD.test(card.en)) {
      out.push({ id: `g-spell-${id}`, type: "spell_word", skill: "writing", answer: card.en.toLowerCase(), es: card.es, ...visual, errorTags });
      if (card.en.length >= 3 && card.en.length <= 6) {
        out.push({ id: `g-lspell-${id}`, type: "listen_spell", skill: "listening", answer: card.en.toLowerCase(), es: card.es, errorTags });
      }
    }
  }
  return out;
}

/** Todos los ejercicios posibles para la unidad (con las lecciones dadas). */
function buildPool(unit: Unit, lessons: readonly Lesson[]): Exercise[] {
  const errorTags = mainTag(unit);
  const seen = new Set<string>();
  const cards = lessons
    .flatMap((l) => l.exercises)
    .filter((e): e is Card => e.type === "flashcard")
    .filter((c) => (seen.has(c.en.toLowerCase()) ? false : (seen.add(c.en.toLowerCase()), true)));

  const authored = lessons.flatMap((l) =>
    l.exercises
      .filter((e) => e.type !== "flashcard" && e.type !== "dialogue")
      .map((e) => ({ ...e, id: `${l.id}:${e.id}` })),
  );
  const generated = [
    ...fromLetterCards(cards.filter((c) => LETTER_CARD.test(c.en)), errorTags),
    ...fromWordCards(cards.filter((c) => !LETTER_CARD.test(c.en)), errorTags),
  ];
  const byId = new Map<string, Exercise>();
  for (const e of [...authored, ...generated]) if (!byId.has(e.id)) byId.set(e.id, e);
  return [...byId.values()];
}

/** Elige ejercicios turnándose entre tipos, para que haya de todo un poco. */
function pickVaried(pool: readonly Exercise[], seed: string, size: number): Exercise[] {
  const groups = new Map<string, Exercise[]>();
  for (const e of seededShuffle(pool, seed)) groups.set(e.type, [...(groups.get(e.type) ?? []), e]);
  const order = seededShuffle([...groups.keys()], `${seed}:types`);
  const chosen: Exercise[] = [];
  while (chosen.length < size && [...groups.values()].some((g) => g.length > 0)) {
    for (const type of order) {
      const next = groups.get(type)?.shift();
      if (next && chosen.length < size) chosen.push(next);
    }
  }
  return chosen;
}

/**
 * Lección de práctica del tema. Con `completed` usa solo las lecciones ya terminadas y elige
 * unos 10 ejercicios variados; sin él devuelve todos (sirve para validar al guardar).
 */
export function buildTopicLesson(unitId: string, completed?: ReadonlySet<string>, seed = ""): Lesson | null {
  const unit = getUnit(unitId);
  if (!unit) return null;
  const lessons = completed ? unit.lessons.filter((l) => completed.has(l.id)) : unit.lessons;
  if (lessons.length === 0) return null;
  const pool = buildPool(unit, lessons);
  const exercises = completed ? pickVaried(pool, `${unitId}:${seed}`, TOPIC_PRACTICE_SIZE) : pool;
  if (exercises.length === 0) return null;
  return {
    id: topicLessonId(unitId),
    title: UI_STRINGS.topicPractice.lessonTitle(unit.title),
    type: "practice",
    icon: "🔁",
    exercises,
  };
}

/** Semilla nueva para que cada visita a la práctica salga distinta. */
export function freshTopicSeed(): string {
  return Date.now().toString(36);
}
