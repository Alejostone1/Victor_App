import Link from "next/link";
import { UI_STRINGS } from "@/lib/config";
import type { Unit } from "@/lib/content/schema";
import { getLessonProgress } from "@/lib/progress";
import { buttonClasses } from "@/components/ui/Button";

const t = UI_STRINGS.topicPractice;

/** Tarjeta "Practicar este tema" de la página de unidad. Usar dentro de <Suspense>. */
export async function TopicPracticeCard({ unit }: { unit: Unit }) {
  const { completed } = await getLessonProgress();
  const started = unit.lessons.some((l) => completed.has(l.id));

  return (
    <section className="flex flex-col gap-3 rounded-3xl border-2 bg-surface p-5" style={{ borderColor: unit.color }} aria-labelledby="topic-practice-title">
      <h2 id="topic-practice-title" className="flex items-center gap-2 text-xl font-extrabold">
        <span aria-hidden="true">🔁</span> {t.title}
      </h2>
      <p className="text-muted">{started ? t.hint : t.lockedHint}</p>
      {started && (
        <Link href={`/practice/unit/${unit.id}`} className={buttonClasses("primary")} style={{ backgroundColor: unit.color }}>
          {t.button}
        </Link>
      )}
    </section>
  );
}
