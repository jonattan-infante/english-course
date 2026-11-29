// Página de una actividad (FEAT-002, ADR-0004): HTML estático generado en
// `next build`, uno por carpeta de content/. Un id que no existe da el 404.
//
// La cabecera ("Back to all activities" y el título) y el bloque de la pantalla inicial
// (nivel, duración, objetivos, instrucciones) son comunes a todo motor: los arma la
// página y el motor los pinta según su fase (FEAT-003, F1: el bloque inicial solo
// antes de "Start"; la cabecera, siempre). Hoy el único formato con motor es
// individual-game (lo garantiza listActivities). Textos fijos: _lib/ui-text.ts (FEAT-004).
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { toPlainText } from "../../../content-schema/inline-text.ts";
import { QuizEngine } from "../../../engines/quiz/QuizEngine.tsx";
import { InlineText } from "../../../engines/shared/InlineText.tsx";
import ui from "../../../engines/shared/ui.module.css";
import { ActivityMeta } from "../../_components/ActivityMeta.tsx";
import { getActivity, listActivities } from "../../_lib/activities.ts";
import { SITE_TEXT, formatActivityTitle } from "../../_lib/ui-text.ts";
import styles from "./page.module.css";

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
    title: published ? formatActivityTitle(toPlainText(published.activity.title)) : SITE_TEXT.notFoundTitle,
  };
}

export default async function ActivityPage({ params }: PageProps<"/actividades/[id]">) {
  const { id } = await params;
  const published = getActivity(id);
  if (published === undefined) {
    notFound();
  }
  const { activity } = published;

  const header = (
    <>
      <p>
        <Link href="/">{SITE_TEXT.backToActivities}</Link>
      </p>
      <h1>
        <InlineText text={activity.title} />
      </h1>
    </>
  );
  // FEAT-003: objetivos e instrucciones van en tarjetas (envoltorios presentacionales;
  // el h2 y su lista o párrafo siguen juntos, como fija page.test.tsx).
  const intro = (
    <>
      <ActivityMeta activity={activity} />
      <div className={`${ui.card} ${styles.objectives}`}>
        <h2>{SITE_TEXT.goalsHeading}</h2>
        <ul>
          {activity.objectives.map((objective) => (
            <li key={objective.id}>
              <InlineText text={objective.description} />
            </li>
          ))}
        </ul>
      </div>
      <div className={`${ui.card} ${styles.instructions}`} data-tile="teal">
        <h2>{SITE_TEXT.instructionsHeading}</h2>
        <p>
          <InlineText text={activity.instructions} />
        </p>
      </div>
    </>
  );

  return (
    <main>
      <QuizEngine
        items={activity.items}
        supportText={activity.supportText}
        header={header}
        intro={intro}
      />
    </main>
  );
}
