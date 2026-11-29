import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import { SITE_TEXT } from "./_lib/ui-text.ts";
import "./globals.css";

// Fuentes de la identidad «Mosaico» (FEAT-003), ambas con licencia OFL. next/font las
// descarga en el build y las sirve desde el propio sitio: ninguna solicitud a terceros
// en tiempo de ejecución (V7). Solo los pesos que se usan y el subconjunto latin, que
// cubre á, é, í, ó, ú, ñ, ü, ¿ y ¡.
const display = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-bricolage",
  display: "swap",
});

const body = Figtree({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-figtree",
  display: "swap",
});

export const metadata: Metadata = {
  title: SITE_TEXT.siteName,
  description: SITE_TEXT.siteDescription,
};

// FEAT-004 (ADR-0008, ADR-0010): el documento está en inglés. Las clases de next/font van
// en <body>, no en <html>: el documento debe empezar con <html lang="en"> sin más
// atributos (page.test.tsx).
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${body.variable}`}>{children}</body>
    </html>
  );
}
