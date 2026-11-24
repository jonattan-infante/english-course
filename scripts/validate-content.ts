// Validación de todo content/ contra el esquema de actividad (FEAT-001, Caso 2).
//
// Uso: node scripts/validate-content.ts [directorio]   (por defecto: content)
// Cada archivo .json bajo el directorio es una actividad. Sin directorio o sin
// archivos, pasa: todavía no hay actividades publicadas.
import { readFile, readdir, stat } from "node:fs/promises";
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

const BOM = /^\uFEFF/;

export async function validateContentDir(
  contentDir: string,
  displayRoot: string = process.cwd(),
): Promise<ContentReport> {
  const listing = await listJsonFiles(contentDir, displayRoot);
  const files: string[] = [];
  const problems: ContentProblem[] = [...listing.problems];

  for (const absoluteFile of listing.files) {
    const file = toDisplayPath(absoluteFile, displayRoot);
    files.push(file);

    let data: unknown;
    try {
      // Se tolera el BOM que agregan algunos editores en Windows.
      data = JSON.parse((await readFile(absoluteFile, "utf8")).replace(BOM, ""));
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

interface Listing {
  files: string[];
  problems: ContentProblem[];
}

async function listJsonFiles(dir: string, displayRoot: string): Promise<Listing> {
  const info = await stat(dir).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") {
      return undefined;
    }
    throw error;
  });
  if (info === undefined) {
    return { files: [], problems: [] };
  }
  if (!info.isDirectory()) {
    return {
      files: [],
      problems: [
        {
          file: toDisplayPath(dir, displayRoot),
          field: "(archivo)",
          message: "se esperaba un directorio con una carpeta por actividad, no un archivo",
        },
      ],
    };
  }
  const listing: Listing = { files: [], problems: [] };
  await collect(dir, displayRoot, listing);
  listing.files.sort();
  return listing;
}

/**
 * Recorre el directorio sin perder enlaces simbólicos: un enlace a un archivo
 * .json se valida; un enlace a un directorio es un problema (no se recorre y
 * su contenido quedaría sin validar). Un enlace roto se ignora.
 */
async function collect(dir: string, displayRoot: string, listing: Listing): Promise<void> {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const absolute = path.join(dir, entry.name);
    let isDir = entry.isDirectory();
    let isFile = entry.isFile();
    if (entry.isSymbolicLink()) {
      const target = await stat(absolute).catch(() => undefined);
      if (target === undefined) {
        continue;
      }
      if (target.isDirectory()) {
        listing.problems.push({
          file: toDisplayPath(absolute, displayRoot),
          field: "(archivo)",
          message: "enlace simbólico a un directorio: no se valida; usa una carpeta real",
        });
        continue;
      }
      isDir = false;
      isFile = target.isFile();
    }
    if (isDir) {
      await collect(absolute, displayRoot, listing);
    } else if (isFile && entry.name.toLowerCase().endsWith(".json")) {
      listing.files.push(absolute);
    }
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
