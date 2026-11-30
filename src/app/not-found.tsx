import type { Metadata } from "next";
import Link from "next/link";
import ui from "../engines/shared/ui.module.css";
import { Mosaic } from "./_components/Mosaic.tsx";
import { SITE_TEXT } from "./_lib/ui-text.ts";
import styles from "./not-found.module.css";

export const metadata: Metadata = {
  title: SITE_TEXT.notFoundTitle,
};

// FEAT-003: mosaico decorativo (aria-hidden) y el enlace con el aspecto del botón
// principal; el texto y el destino no cambian.
export default function NotFound() {
  return (
    <main>
      <Mosaic className={styles.band} columns={6} rows={2} seed={4} />
      <h1>{SITE_TEXT.notFoundTitle}</h1>
      <p className={styles.text}>{SITE_TEXT.notFoundText}</p>
      <p>
        <Link href="/" className={ui.button}>
          {SITE_TEXT.backToActivities}
        </Link>
      </p>
    </main>
  );
}
