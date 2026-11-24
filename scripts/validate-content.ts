// Validación de todo content/ contra el esquema de actividad (FEAT-001, Caso 2).
//
// Uso: node scripts/validate-content.ts [directorio]   (por defecto: content)
// Cada archivo .json bajo el directorio es una actividad. Sin directorio o sin
// archivos, pasa: todavía no hay actividades publicadas.
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { validateActivity } from "../src/content-schema/activity.ts";

export interface ContentProblem {
  /** Ruta del archivo relativa a la raíz mostrada, con "/" como separador. */
  file: string;
  field: string;
  message: string;
}

export interface ContentReport {
  files: string[];
  problems: ContentProblem[];
}

export async function validateContentDir(
  contentDir: string,
  displayRoot: string = process.cwd(),
): Promise<ContentReport> {
  const absoluteFiles = await listJsonFiles(contentDir);
  const files: string[] = [];
  const problems: ContentProblem[] = [];

  for (const absoluteFile of absoluteFiles) {
    const file = toDisplayPath(absoluteFile, displayRoot);
    files.push(file);

    let data: unknown;
    try {
      // Se tolera el BOM que agregan algunos editores en Windows.
      data = JSON.parse((await readFile(absoluteFile, "utf8")).replace(/^﻿/, ""));
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      problems.push({ file, field: "(archivo)", message: `JSON inválido: ${detail}` });
      continue;
    }

    const result = validateActivity(data);
    if (!result.success) {
      for (const issue of result.issues) {
        problems.push({ file, ...issue });
      }
    }
  }

  return { files, problems };
}

async function listJsonFiles(dir: string): Promise<string[]> {
  try {
    const entries = await readdir(dir, { recursive: true, withFileTypes: true });
    return entries
      .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith(".json"))
      .map((entry) => path.join(entry.parentPath, entry.name))
      .sort();
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return [];
    }
    throw error;
  }
}

function toDisplayPath(file: string, root: string): string {
  return path.relative(root, file).split(path.sep).join("/");
}

export function formatReport(report: ContentReport): string {
  if (report.problems.length === 0) {
    return `Contenido válido: ${report.files.length} archivo(s) de actividad revisado(s).`;
  }
  const failedFiles = new Set(report.problems.map((problem) => problem.file)).size;
  const lines = report.problems.map(
    (problem) => `  ${problem.file} -> ${problem.field}: ${problem.message}`,
  );
  return [
    `Contenido inválido: ${report.problems.length} problema(s) en ${failedFiles} archivo(s).`,
    ...lines,
    "Esquema: src/content-schema/activity.ts",
  ].join("\n");
}

if (import.meta.main) {
  const contentDir = path.resolve(process.argv[2] ?? "content");
  const report = await validateContentDir(contentDir);
  if (report.problems.length === 0) {
    console.log(formatReport(report));
  } else {
    console.error(formatReport(report));
    process.exitCode = 1;
  }
}
