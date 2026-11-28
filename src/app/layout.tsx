import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Práctica de inglés",
  description:
    "Material alternativo para practicar inglés: juegos, audios y videos con ejercicios para adultos hispanohablantes.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
