import { z } from "zod";

// Esquemas del contenido (sección 7 de la especificación). Todo JSON de content/ se valida aquí.

export const skillSchema = z.enum(["listening", "speaking", "vocabulary", "writing", "reading"]);

const base = {
  id: z.string().min(1),
  skill: skillSchema,
  errorTags: z.array(z.string()).optional(),
};

const nonEmpty = z.string().trim().min(1);
const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, "color debe ser #rrggbb");

/** Algo que se ve: un emoji, un color (muestra) o un símbolo grande ("A", "7"). */
const visualFields = {
  emoji: z.string().optional(),
  color: hexColor.optional(),
  symbol: z.string().optional(),
};
const hasVisual = (v: { emoji?: string; color?: string; symbol?: string }) => Boolean(v.emoji || v.color || v.symbol);
export const visualSchema = z.object(visualFields).refine(hasVisual, { message: "visual necesita emoji, color o symbol" });

export const flashcardSchema = z.object({
  ...base,
  type: z.literal("flashcard"),
  en: nonEmpty,
  es: nonEmpty,
  emoji: z.string().optional(),
  /** Muestra de color (unidad de colores). */
  color: hexColor.optional(),
  /** Símbolo grande: una letra ("Bb") o un número ("7"). */
  symbol: z.string().optional(),
  /** Cómo suena, escrito para hispanohablantes: "bi", "séven". */
  hint: z.string().optional(),
  /** Texto que se pronuncia si es distinto de `en` (p. ej. letras: "bee"). */
  say: z.string().optional(),
  image: z.string().optional(),
});

/** Escucha una palabra y toca la imagen, color, letra o número correcto. */
export const tapChooseSchema = z
  .object({
    ...base,
    type: z.literal("tap_choose"),
    audio: nonEmpty,
    /** Palabra en inglés que se muestra al corregir. */
    word: nonEmpty,
    options: z
      .array(z.object({ value: nonEmpty, ...visualFields }).refine(hasVisual, { message: "opción sin emoji, color ni symbol" }))
      .min(2)
      .max(6),
    answer: nonEmpty,
  })
  .refine((e) => e.options.some((o) => o.value === e.answer), { message: "answer debe ser un value de options" });

/** Mira la imagen (emoji, color o número) y elige cómo se dice en inglés. */
export const pictureChooseSchema = z
  .object({
    ...base,
    type: z.literal("picture_choose"),
    visual: visualSchema,
    /** Pregunta opcional en español; por defecto "¿Cómo se dice en inglés?". */
    question: z.string().optional(),
    options: z.array(nonEmpty).min(2),
    answer: nonEmpty,
  })
  .refine((e) => e.options.includes(e.answer), { message: "answer debe estar en options" });

export const listenChooseSchema = z
  .object({
    ...base,
    type: z.literal("listen_choose"),
    audio: nonEmpty,
    options: z.array(nonEmpty).min(2),
    answer: nonEmpty,
  })
  .refine((e) => e.options.includes(e.answer), { message: "answer debe estar en options" });

export const listenTypeSchema = z.object({
  ...base,
  type: z.literal("listen_type"),
  audio: nonEmpty,
  answer: nonEmpty,
  accept: z.array(nonEmpty).optional(),
});

export const speakRepeatSchema = z.object({
  ...base,
  type: z.literal("speak_repeat"),
  text: nonEmpty,
  es: nonEmpty,
  minScore: z.number().int().min(0).max(100).default(70),
});

export const wordOrderSchema = z.object({
  ...base,
  type: z.literal("word_order"),
  es: nonEmpty,
  words: z.array(nonEmpty).min(2),
  answer: nonEmpty,
});

export const fillBlankSchema = z
  .object({
    ...base,
    type: z.literal("fill_blank"),
    sentence: z.string().includes("___"),
    options: z.array(nonEmpty).min(2),
    answer: nonEmpty,
  })
  .refine((e) => e.options.includes(e.answer), { message: "answer debe estar en options" });

export const translateSchema = z.object({
  ...base,
  type: z.literal("translate"),
  es: nonEmpty,
  answer: nonEmpty,
  accept: z.array(nonEmpty).optional(),
});

/** Palabra en inglés escrita solo con letras (para armar o deletrear). */
const letterWord = z.string().regex(/^[A-Za-z]{2,12}$/, "solo letras, de 2 a 12");

/** Arma la palabra tocando fichas de letras (sin teclado). Se ve una imagen o la palabra en español. */
export const spellWordSchema = z
  .object({
    ...base,
    type: z.literal("spell_word"),
    answer: letterWord,
    /** Pista en español ("rojo"). */
    es: z.string().optional(),
    ...visualFields,
    /** Letras de más para despistar (por defecto se eligen solas). */
    extra: z.string().regex(/^[a-z]*$/).optional(),
  })
  .refine((e) => Boolean(e.es || e.emoji || e.color || e.symbol), { message: "spell_word necesita es o algo que se vea" });

/** Escucha el deletreo ("D… O… G") y escribe la palabra. */
export const listenSpellSchema = z.object({
  ...base,
  type: z.literal("listen_spell"),
  answer: letterWord,
  /** Qué significa, se muestra al corregir. */
  es: z.string().optional(),
});

/** Mira la imagen y escribe la palabra en inglés (con pista de letras si la pide). */
export const seeTypeSchema = z.object({
  ...base,
  type: z.literal("see_type"),
  visual: visualSchema,
  answer: nonEmpty,
  accept: z.array(nonEmpty).optional(),
  es: z.string().optional(),
});

/** Escucha una frase, mira la imagen y responde Sí o No. */
export const trueFalseSchema = z.object({
  ...base,
  type: z.literal("true_false"),
  audio: nonEmpty,
  visual: visualSchema,
  isTrue: z.boolean(),
  /** Lo que sí es, en inglés (se muestra si la frase era falsa). */
  correct: z.string().optional(),
  es: z.string().optional(),
});

export const matchPairsSchema = z.object({
  ...base,
  type: z.literal("match_pairs"),
  pairs: z.array(z.tuple([nonEmpty, nonEmpty])).min(2),
});

export const dialogueLineSchema = z.object({
  speaker: nonEmpty,
  en: nonEmpty,
  es: nonEmpty,
  userTurn: z.boolean(),
});

export const dialogueSchema = z.object({
  ...base,
  type: z.literal("dialogue"),
  lines: z.array(dialogueLineSchema).min(2),
});

export const exerciseSchema = z.discriminatedUnion("type", [
  flashcardSchema,
  listenChooseSchema,
  listenTypeSchema,
  speakRepeatSchema,
  wordOrderSchema,
  fillBlankSchema,
  translateSchema,
  matchPairsSchema,
  dialogueSchema,
  tapChooseSchema,
  pictureChooseSchema,
  spellWordSchema,
  listenSpellSchema,
  seeTypeSchema,
  trueFalseSchema,
]);

export const vocabItemSchema = z.object({
  key: nonEmpty,
  en: nonEmpty,
  es: nonEmpty,
  image: z.string().optional(),
});

export const lessonSchema = z.object({
  id: nonEmpty,
  title: nonEmpty,
  type: z.enum(["learn", "practice", "dialogue", "checkpoint"]),
  /** Emoji del nodo en el camino (si no, el del tipo de lección). */
  icon: z.string().optional(),
  grammarTip: z.object({ es: nonEmpty, example: nonEmpty }).optional(),
  vocab: z.array(vocabItemSchema).optional(),
  exercises: z.array(exerciseSchema).min(1),
});

export const unitSchema = z
  .object({
    id: nonEmpty,
    level: z.enum(["A1", "A2", "B1"]),
    order: z.number().int().positive(),
    title: nonEmpty,
    titleEn: nonEmpty,
    icon: nonEmpty,
    /** Color de la unidad (#rrggbb oscuro, para texto blanco encima). */
    color: hexColor.default("#2563eb"),
    /** Frase corta en español de lo que se aprende. */
    description: z.string().optional(),
    /** "Al terminar podrás…": 2 a 4 metas comunicativas concretas. */
    canDo: z.array(nonEmpty).max(4).optional(),
    lessons: z.array(lessonSchema).min(1),
  })
  .superRefine((unit, ctx) => {
    const lessonIds = new Set<string>();
    for (const lesson of unit.lessons) {
      if (lessonIds.has(lesson.id)) {
        ctx.addIssue({ code: "custom", message: `Lección repetida: ${lesson.id}` });
      }
      lessonIds.add(lesson.id);
      const exerciseIds = new Set<string>();
      for (const ex of lesson.exercises) {
        if (exerciseIds.has(ex.id)) {
          ctx.addIssue({ code: "custom", message: `Ejercicio repetido: ${lesson.id}/${ex.id}` });
        }
        exerciseIds.add(ex.id);
      }
    }
  });

/** Ruta del nivel: etapas y unidades (con o sin contenido todavía). */
export const roadmapSchema = z
  .object({
    stages: z.array(z.object({ id: z.number().int().positive(), title: nonEmpty, icon: nonEmpty, description: nonEmpty })).min(1),
    units: z
      .array(z.object({ order: z.number().int().positive(), stage: z.number().int().positive(), title: nonEmpty, goal: nonEmpty, icon: nonEmpty }))
      .min(1),
  })
  .superRefine((r, ctx) => {
    const stageIds = new Set(r.stages.map((s) => s.id));
    for (const u of r.units) if (!stageIds.has(u.stage)) ctx.addIssue({ code: "custom", message: `Etapa ${u.stage} no existe (unidad ${u.order})` });
  });

export type Skill = z.infer<typeof skillSchema>;
export type Exercise = z.infer<typeof exerciseSchema>;
export type ExerciseType = Exercise["type"];
export type ExerciseOf<T extends ExerciseType> = Extract<Exercise, { type: T }>;
export type DialogueLine = z.infer<typeof dialogueLineSchema>;
export type Visual = z.infer<typeof visualSchema>;
export type VocabItem = z.infer<typeof vocabItemSchema>;
export type Lesson = z.infer<typeof lessonSchema>;
export type Unit = z.infer<typeof unitSchema>;
export type Roadmap = z.infer<typeof roadmapSchema>;
export type RoadmapEntry = Roadmap["units"][number];
export type Stage = Roadmap["stages"][number];
