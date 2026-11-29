import Link from "next/link";
import { InlineText } from "../engines/shared/InlineText.tsx";
import { ActivityMeta } from "./_components/ActivityMeta.tsx";
import { listActivities } from "./_lib/activities.ts";

export default function Home() {
  const activities = listActivities();
  return (
    <main>
      <h1>Práctica de inglés</h1>
      <p>
        Material alternativo para practicar inglés: juegos, audios y videos con
        ejercicios, pensado para adultos hispanohablantes.
      </p>
      {activities.length === 0 ? (
        <p>Las actividades se publicarán aquí cuando estén revisadas.</p>
      ) : (
        <>
          <h2>Actividades</h2>
          <ul className="activity-list">
            {activities.map(({ id, activity }) => (
              <li key={id}>
                <Link href={`/actividades/${id}`}>
                  <InlineText text={activity.title} />
                </Link>
                <ActivityMeta activity={activity} />
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
