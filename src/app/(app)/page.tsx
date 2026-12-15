import { Suspense } from "react";
import Link from "next/link";
import { DailyGoalRing } from "@/components/gamification/DailyGoalRing";
import { StreakBadge } from "@/components/gamification/StreakBadge";
import { Anna } from "@/components/anna/Anna";
import { BoardCards } from "@/components/explore/BoardCards";
import { DailyPhraseCard } from "@/components/home/DailyPhraseCard";
import { WhatsNew } from "@/components/home/WhatsNew";
import { ContinueSection, StagesSection } from "@/components/path/UnitPath";
import { InstallAppCard } from "@/components/pwa/InstallAppCard";
import { requireOnboardedProfile } from "@/lib/auth/session";
import { APP_CONFIG, UI_STRINGS } from "@/lib/config";
import { phraseOfDay } from "@/lib/content/dailyPhrases";
import { getUnit } from "@/lib/content/loader";
import { addDays, localDate } from "@/lib/dates";
import { getActivitySummary, getReinforcement, getReviewCounts } from "@/lib/gamification/server";
import { getLessonProgress } from "@/lib/progress";
import { isWhatsNewFresh } from "@/lib/whatsNew";

const t = UI_STRINGS.home;

export default function HomePage() {
  // Celular: una columna. PC (lg): saludo con racha y meta a la derecha; debajo, "Continuar" y al lado
  // las tarjetas del día y los tableros; luego la ruta por etapas en 2–3 columnas.
  return (
    <section className="mx-auto flex w-full max-w-[720px] flex-col gap-6 p-4 sm:p-6 lg:max-w-6xl lg:gap-8 lg:p-8">
      <Suspense fallback={<GreetingSkeleton />}>
        <Greeting />
      </Suspense>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start lg:gap-8">
        <div className="flex flex-col gap-5">
          <Suspense fallback={null}>
            <WhatsNewSlot />
          </Suspense>
          <Suspense fallback={<div className="h-56 animate-pulse rounded-3xl bg-border" />}>
            <ContinueSection />
          </Suspense>
        </div>
        <div className="flex flex-col gap-5">
          <Suspense fallback={null}>
            <TodayCards />
          </Suspense>
          <Suspense fallback={<div className="h-28 animate-pulse rounded-3xl bg-border" />}>
            <PhraseOfTheDay />
          </Suspense>
          <Suspense fallback={<div className="h-36 animate-pulse rounded-3xl bg-border" />}>
            <QuickPractice />
          </Suspense>
          <Link
            href="/tutor"
            className="flex items-center gap-4 rounded-3xl border-2 border-success bg-success-soft p-4 shadow-[0_5px_0_0_var(--success)] transition-transform active:translate-y-1 active:shadow-none"
          >
            <Anna size={64} mood="happy" />
            <span className="flex flex-1 flex-col">
              <span className="text-xl font-extrabold leading-tight">{UI_STRINGS.tutor.homeTitle}</span>
              <span className="text-muted">{UI_STRINGS.tutor.homeBody}</span>
            </span>
          </Link>
          <InstallAppCard variant="home" />
          <section className="flex flex-col gap-3" aria-labelledby="explore-title">
            <h2 id="explore-title" className="text-xl font-extrabold">
              👆 {UI_STRINGS.path.exploreBoardsTitle}
            </h2>
            <BoardCards compact />
          </section>
        </div>
      </div>
      <Suspense fallback={<HomeSkeleton />}>
        <StagesSection />
      </Suspense>
    </section>
  );
}

/** Hora local (0–23) en la zona horaria de la app. */
function localHour(): number {
  return Number(new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone: APP_CONFIG.timeZone }).format(new Date()));
}

function localDateLabel(): string {
  const label = new Intl.DateTimeFormat("es-CO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: APP_CONFIG.timeZone,
  }).format(new Date());
  return label.charAt(0).toUpperCase() + label.slice(1);
}

/** Encabezado azul: Anna saluda según la hora, con racha, meta y estrellas. */
async function Greeting() {
  const [profile, activity] = await Promise.all([requireOnboardedProfile(), getActivitySummary()]);
  const hour = localHour();
  return (
    <header className="flex flex-col gap-4 rounded-[2rem] bg-gradient-to-br from-[#2563eb] to-[#1d4ed8] p-4 text-white sm:p-5 shadow-[0_6px_0_0_#1e3a8a] lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:p-7">
      <div className="flex flex-col gap-3 lg:flex-1">
        <div className="flex items-center justify-between gap-3">
          <p className="text-base font-bold opacity-90">{localDateLabel()}</p>
          <span className="shrink-0 rounded-full bg-[#fff4d6] px-3 py-1 text-lg font-extrabold text-[#8a5a00]">
            ⭐ {profile.total_xp}
          </span>
        </div>
        <div className="flex items-end gap-3">
          <Anna size={84} mood="wave" className="lg:size-28" />
          <div className="relative mb-2 flex min-w-0 flex-1 flex-col rounded-3xl rounded-bl-md bg-white px-4 py-3 text-foreground shadow-[0_4px_0_0_rgb(0_0_0/0.15)]">
            <p lang="en" className="text-lg font-black leading-tight text-[#1d4ed8] lg:text-2xl">
              {t.greetingEn(hour)}
              <span aria-hidden="true"> {t.greetingIcon(hour)}</span>
            </p>
            <h1 className="text-lg font-extrabold leading-snug lg:text-2xl">{t.greetingEs(hour, profile.display_name)}</h1>
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-3 text-foreground lg:w-[30rem] lg:shrink-0">
        {activity.streak.broken && (
          <p className="rounded-2xl bg-white p-4 text-lg font-bold">💙 {UI_STRINGS.welcomeBack(profile.display_name)}</p>
        )}
        <div className="grid grid-cols-2 gap-2 sm:gap-3">
          <StreakBadge streak={activity.streak} />
          <DailyGoalRing minutes={activity.minutesToday} goal={profile.daily_goal_minutes} />
        </div>
        {activity.streak.restDays.includes(addDays(activity.today, -1)) && (
          <p className="text-center text-sm text-white/90">{t.restDayUsed}</p>
        )}
      </div>
    </header>
  );
}

/** Temas con "Practicar este tema" destacados en el inicio (Abecedario, Números, Colores). */
const QUICK_UNIT_IDS = ["a1-u02", "a1-u03", "a1-u04"] as const;
const QUICK_LABELS: Record<(typeof QUICK_UNIT_IDS)[number], string> = {
  "a1-u02": "Letras",
  "a1-u03": "Números",
  "a1-u04": "Colores",
};

/** Va a la práctica del tema si ya empezó la unidad; si no, a la unidad para empezarla. */
async function quickTargets() {
  const { completed } = await getLessonProgress();
  return QUICK_UNIT_IDS.flatMap((id) => {
    const unit = getUnit(id);
    if (!unit) return [];
    const started = unit.lessons.some((l) => completed.has(l.id));
    return [{ unit, label: QUICK_LABELS[id], href: started ? `/practice/unit/${id}` : `/unit/${id}`, started }];
  });
}

async function WhatsNewSlot() {
  await requireOnboardedProfile();
  if (!isWhatsNewFresh(localDate())) return null;
  const targets = await quickTargets();
  const tryHref = (targets.find((x) => x.started) ?? targets[0])?.href ?? "/explore";
  return <WhatsNew tryHref={tryHref} />;
}

async function PhraseOfTheDay() {
  await requireOnboardedProfile();
  return <DailyPhraseCard phrase={phraseOfDay(localDate())} />;
}

async function QuickPractice() {
  const targets = await quickTargets();
  const fresh = isWhatsNewFresh(localDate());
  return (
    <section className="flex flex-col gap-3" aria-labelledby="quick-title">
      <div>
        <h2 id="quick-title" className="text-xl font-extrabold">
          ⚡ {t.quickTitle}
        </h2>
        <p className="text-muted">{t.quickHint}</p>
      </div>
      <ul className="grid grid-cols-3 gap-3 pt-2">
        {targets.map(({ unit, label, href }) => (
          <li key={unit.id}>
            <Link
              href={href}
              className="relative flex h-full flex-col items-center gap-1 rounded-3xl p-3 text-center text-white shadow-[0_5px_0_0_rgb(0_0_0/0.25)] transition-transform active:translate-y-1 active:shadow-none"
              style={{ backgroundColor: unit.color }}
            >
              {fresh && (
                <span className="absolute -top-3 -right-1 rounded-full bg-[#b45309] px-2 py-0.5 text-xs font-black text-white shadow">
                  {t.newBadge}
                </span>
              )}
              <span className="text-4xl" aria-hidden="true">
                {unit.icon}
              </span>
              <span className="text-base font-extrabold leading-tight">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** "Repasar hoy" y "Refuerzo recomendado", solo si aplican. */
async function TodayCards() {
  const [reviews, reinforcement] = await Promise.all([getReviewCounts(), getReinforcement()]);
  if (reviews.due === 0 && !reinforcement) return null;
  return (
    <div className="flex flex-col gap-3">
      {reviews.due > 0 && (
        <Link
          href="/review/session"
          className="flex items-center gap-4 rounded-3xl border-2 border-success bg-success-soft p-4 shadow-[0_5px_0_0_var(--success)] transition-transform active:translate-y-1 active:shadow-none"
        >
          <span className="text-5xl" aria-hidden="true">
            🧠
          </span>
          <span className="flex flex-1 flex-col">
            <span className="text-xl font-extrabold leading-tight">{t.reviewTitle(reviews.due)}</span>
            <span className="text-muted">{t.reviewHint}</span>
          </span>
          <span className="text-3xl text-success" aria-hidden="true">
            ➜
          </span>
        </Link>
      )}
      {reinforcement && (
        <Link
          href={`/practice/${reinforcement.tag}`}
          className="flex items-center gap-4 rounded-3xl border-2 border-error bg-error-soft p-4 shadow-[0_5px_0_0_var(--error)] transition-transform active:translate-y-1 active:shadow-none"
        >
          <span className="text-5xl" aria-hidden="true">
            {reinforcement.icon}
          </span>
          <span className="flex flex-1 flex-col">
            <span className="text-sm font-bold uppercase tracking-wide text-muted">💪 {t.reinforceTitle}</span>
            <span className="text-xl font-extrabold leading-tight">{reinforcement.title}</span>
            <span className="text-muted">{t.reinforceHint(reinforcement.errors)}</span>
          </span>
          <span className="text-3xl text-error" aria-hidden="true">
            ➜
          </span>
        </Link>
      )}
    </div>
  );
}

function GreetingSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-hidden="true">
      <div className="h-16 w-2/3 animate-pulse rounded-2xl bg-border" />
      <div className="grid grid-cols-2 gap-3">
        <div className="h-24 animate-pulse rounded-3xl bg-border" />
        <div className="h-24 animate-pulse rounded-3xl bg-border" />
      </div>
    </div>
  );
}

function HomeSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-hidden="true">
      <div className="h-44 w-full animate-pulse rounded-3xl bg-border" />
      <div className="grid grid-cols-3 gap-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-3xl bg-border" />
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-44 animate-pulse rounded-3xl bg-border" />
        ))}
      </div>
    </div>
  );
}
