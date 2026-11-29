import type { Metadata } from "next";
import Link from "next/link";
import ui from "../engines/shared/ui.module.css";
import { Mosaic } from "./_components/Mosaic.tsx";
import styles from "./not-found.module.css";

export const metadata: Metadata = {
  title: "Página no encontrada",
};

// FEAT-003: mosaico decorativo (aria-hidden) y el enlace con el aspecto del botón
// principal; el texto y el destino no cambian.
export default function NotFound() {
  return (
    <main>
      <Mosaic className={styles.band} columns={6} rows={2} seed={4} />
      <h1>Página no encontrada</h1>
      <p className={styles.text}>La dirección que buscas no existe o cambió de lugar.</p>
      <p>
        <Link href="/" className={ui.button}>
          Volver al inicio
        </Link>
      </p>
    </main>
  );
}
