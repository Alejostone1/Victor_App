import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { LessonPlayer } from "@/components/lesson/LessonPlayer";
import { requireOnboardedProfile } from "@/lib/auth/session";
import { getUnit, getUnits } from "@/lib/content/loader";
import { buildTopicLesson, freshTopicSeed } from "@/lib/content/topicPractice";
import { getLessonProgress } from "@/lib/progress";

export function generateStaticParams() {
  return getUnits().map((unit) => ({ unitId: unit.id }));
}

/** "Practicar este tema": ejercicios variados de las lecciones ya terminadas de la unidad. */
export default function TopicPracticePage({ params }: PageProps<"/practice/unit/[unitId]">) {
  return (
    <Suspense fallback={<div className="mx-auto h-72 w-full max-w-[720px] animate-pulse rounded-3xl bg-border p-4" />}>
      <TopicGate params={params} />
    </Suspense>
  );
}

async function TopicGate({ params }: { params: PageProps<"/practice/unit/[unitId]">["params"] }) {
  const { unitId } = await params;
  const unit = getUnit(unitId);
  if (!unit) notFound();
  const profile = await requireOnboardedProfile();
  const { completed } = await getLessonProgress();
  // Cada visita arma una práctica distinta.
  const lesson = buildTopicLesson(unitId, completed, freshTopicSeed());
  if (lesson === null) redirect(`/unit/${unitId}`);
  return <LessonPlayer lesson={lesson} unitTitle={unit.title} voiceRate={profile.voice_rate} />;
}
