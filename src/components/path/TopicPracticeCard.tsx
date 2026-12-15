import Link from "next/link";
import { UI_STRINGS } from "@/lib/config";
import type { Unit } from "@/lib/content/schema";
import { localDate } from "@/lib/dates";
import { getLessonProgress } from "@/lib/progress";
import { isWhatsNewFresh } from "@/lib/whatsNew";

const t = UI_STRINGS.topicPractice;

/** Tarjeta "Practicar este tema" (arriba en la página de unidad). Usar dentro de <Suspense>. */
export async function TopicPracticeCard({ unit }: { unit: Unit }) {
  const { completed } = await getLessonProgress();
  const started = unit.lessons.some((l) => completed.has(l.id));
  const fresh = isWhatsNewFresh(localDate());

  return (
    <section
      className="relative flex flex-col gap-3 rounded-3xl border-[3px] bg-surface p-5"
      style={{ borderColor: unit.color, boxShadow: `0 5px 0 0 ${unit.color}` }}
      aria-labelledby="topic-practice-title"
    >
      {fresh && (
        <span className="absolute -top-3.5 left-5 rounded-full bg-[#b45309] px-3 py-0.5 text-sm font-black text-white shadow">
          ✨ {UI_STRINGS.home.newBadge}
        </span>
      )}
      <h2 id="topic-practice-title" className="flex items-center gap-2 pt-1 text-2xl font-extrabold leading-tight">
        <span className="text-4xl" aria-hidden="true">
          ⚡
        </span>
        {t.title}
      </h2>
      <p className="text-muted">{started ? t.hint : t.lockedHint}</p>
      {started && (
        <>
          <ul className="flex flex-wrap gap-2" aria-label="Tipos de ejercicio">
            {t.kinds.map((kind) => (
              <li
                key={kind}
                className="rounded-full px-3 py-1 text-sm font-bold"
                style={{ backgroundColor: `${unit.color}1a`, color: unit.color }}
              >
                {kind}
              </li>
            ))}
          </ul>
          <Link
            href={`/practice/unit/${unit.id}`}
            className="flex min-h-14 items-center justify-center gap-2 rounded-2xl px-6 text-xl font-extrabold text-white shadow-[0_4px_0_0_rgb(0_0_0/0.25)] active:translate-y-0.5 active:shadow-none"
            style={{ backgroundColor: unit.color }}
          >
            ▶ {t.button}
          </Link>
        </>
      )}
    </section>
  );
}
