import Link from "next/link";
import { InlineText } from "../engines/shared/InlineText.tsx";
import { ActivityMeta } from "./_components/ActivityMeta.tsx";
import { Mosaic } from "./_components/Mosaic.tsx";
import { listActivities } from "./_lib/activities.ts";
import styles from "./page.module.css";

// Inicio. FEAT-003: el mosaico y la flecha de cada tarjeta son decorativos (aria-hidden);
// toda la tarjeta es clicable porque el enlace la cubre con un pseudo-elemento, sin
// cambiar el marcado del enlace ni el del h1.
export default function Home() {
  const activities = listActivities();
  return (
    <main>
      <div className={styles.hero}>
        <Mosaic className={styles.band} columns={8} rows={2} seed={0} />
        <h1>Práctica de inglés</h1>
        <p className={styles.lede}>
          Material alternativo para practicar inglés: juegos, audios y videos con ejercicios,
          pensado para adultos hispanohablantes.
        </p>
      </div>
      {activities.length === 0 ? (
        <p className={styles.empty}>Las actividades se publicarán aquí cuando estén revisadas.</p>
      ) : (
        <div className={styles.activities}>
          <h2>Actividades</h2>
          <ul className={styles.list}>
            {activities.map(({ id, activity }, index) => (
              <li key={id} className={styles.card}>
                <Mosaic className={styles.cover} columns={11} rows={2} seed={index * 3 + 1} />
                <Link href={`/actividades/${id}`}>
                  <InlineText text={activity.title} />
                </Link>
                <ActivityMeta activity={activity} />
                <span className={styles.go} aria-hidden="true" />
              </li>
            ))}
          </ul>
        </div>
      )}
    </main>
  );
}
