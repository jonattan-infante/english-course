// Página de una actividad (FEAT-002, ADR-0004): HTML estático generado en
// `next build`, uno por carpeta de content/. Un id que no existe da el 404.
//
// La cabecera (título, nivel, duración, objetivos, instrucciones) es común a todo
// motor; el motor recibe solo lo que necesita para jugar. Hoy el único formato con
// motor es individual-game (lo garantiza listActivities).
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { toPlainText } from "../../../content-schema/inline-text.ts";
import { QuizEngine } from "../../../engines/quiz/QuizEngine.tsx";
import { InlineText } from "../../../engines/shared/InlineText.tsx";
import { ActivityMeta } from "../../_components/ActivityMeta.tsx";
import { getActivity, listActivities } from "../../_lib/activities.ts";

export const dynamicParams = false;

export function generateStaticParams(): { id: string }[] {
  return listActivities().map(({ id }) => ({ id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/actividades/[id]">): Promise<Metadata> {
  const { id } = await params;
  const published = getActivity(id);
  return {
    title: published
      ? `${toPlainText(published.activity.title)} · Práctica de inglés`
      : "Página no encontrada",
  };
}

export default async function ActivityPage({ params }: PageProps<"/actividades/[id]">) {
  const { id } = await params;
  const published = getActivity(id);
  if (published === undefined) {
    notFound();
  }
  const { activity } = published;

  return (
    <main>
      <p>
        <Link href="/">Volver al inicio</Link>
      </p>
      <h1>
        <InlineText text={activity.title} />
      </h1>
      <ActivityMeta activity={activity} />
      <h2>Objetivos</h2>
      <ul>
        {activity.objectives.map((objective) => (
          <li key={objective.id}>
            <InlineText text={objective.description} />
          </li>
        ))}
      </ul>
      <h2>Instrucciones</h2>
      <p>
        <InlineText text={activity.instructions} />
      </p>
      <QuizEngine items={activity.items} supportText={activity.supportText} />
    </main>
  );
}
