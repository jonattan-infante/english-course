// Guardrail de ADR-0001: la app no usa la API de Anthropic en producción.
//
// Uso: node scripts/check-no-anthropic.ts [raíz]   (por defecto: directorio actual)
// Revisa solo package.json y src/: los documentos del repo mencionan estos
// nombres a propósito. Por eso este archivo vive fuera de src/.
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

export const ADR_PATH = "docs/adr/0001-contenido-pregenerado.md";

const FORBIDDEN_PACKAGE = "@anthropic-ai/";

const FORBIDDEN_IN_SOURCE = [
  { needle: "@anthropic-ai/", reason: "importa un paquete de Anthropic (@anthropic-ai/*)" },
  { needle: "ANTHROPIC_API_KEY", reason: "referencia la variable ANTHROPIC_API_KEY" },
  { needle: "api.anthropic.com", reason: "llama a la API de Anthropic por HTTP" },
] as const;

const DEPENDENCY_FIELDS = [
  "dependencies",
  "devDependencies",
  "peerDependencies",
  "optionalDependencies",
] as const;

export interface Violation {
  /** Ruta relativa a la raíz, con "/" como separador. */
  file: string;
  line?: number;
  message: string;
}

export async function findAnthropicViolations(rootDir: string): Promise<Violation[]> {
  return [
    ...(await checkPackageJson(rootDir)),
    ...(await checkSourceDir(rootDir, "src")),
  ];
}

async function checkPackageJson(rootDir: string): Promise<Violation[]> {
  const raw = await readIfExists(path.join(rootDir, "package.json"));
  if (raw === undefined) {
    return [];
  }
  const manifest = JSON.parse(raw) as Record<string, unknown>;
  const violations: Violation[] = [];
  for (const field of DEPENDENCY_FIELDS) {
    const deps = manifest[field];
    if (deps === null || typeof deps !== "object") {
      continue;
    }
    for (const [name, spec] of Object.entries(deps as Record<string, unknown>)) {
      // También detecta alias como "cliente": "npm:@anthropic-ai/sdk@^1".
      const target = `${name} ${typeof spec === "string" ? spec : ""}`.toLowerCase();
      if (target.includes(FORBIDDEN_PACKAGE)) {
        violations.push({
          file: "package.json",
          message: `${field} declara "${name}": "${String(spec)}" (paquete de Anthropic)`,
        });
      }
    }
  }
  return violations;
}

async function checkSourceDir(rootDir: string, relativeDir: string): Promise<Violation[]> {
  const files = await listFiles(path.join(rootDir, relativeDir));
  const violations: Violation[] = [];
  for (const absoluteFile of files) {
    const file = path.relative(rootDir, absoluteFile).split(path.sep).join("/");
    const lines = (await readFile(absoluteFile, "utf8")).split(/\r?\n/);
    lines.forEach((text, index) => {
      const lowered = text.toLowerCase();
      for (const { needle, reason } of FORBIDDEN_IN_SOURCE) {
        if (lowered.includes(needle.toLowerCase())) {
          violations.push({ file, line: index + 1, message: reason });
        }
      }
    });
  }
  return violations;
}

async function listFiles(dir: string): Promise<string[]> {
  try {
    const entries = await readdir(dir, { recursive: true, withFileTypes: true });
    return entries
      .filter((entry) => entry.isFile())
      .map((entry) => path.join(entry.parentPath, entry.name))
      .filter((file) => !file.split(path.sep).includes("node_modules"))
      .sort();
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return [];
    }
    throw error;
  }
}

async function readIfExists(file: string): Promise<string | undefined> {
  try {
    return await readFile(file, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return undefined;
    }
    throw error;
  }
}

export function formatViolations(violations: Violation[]): string {
  if (violations.length === 0) {
    return "Guardrail ADR-0001: sin dependencias ni referencias a la API de Anthropic en package.json y src/.";
  }
  const lines = violations.map(({ file, line, message }) =>
    `  ${line === undefined ? file : `${file}:${line}`} -> ${message}`,
  );
  return [
    `Guardrail ADR-0001: ${violations.length} violación(es). La app no puede usar la API de Anthropic en producción.`,
    ...lines,
    `Motivo y alternativas: ${ADR_PATH}`,
  ].join("\n");
}

if (import.meta.main) {
  const rootDir = path.resolve(process.argv[2] ?? ".");
  const violations = await findAnthropicViolations(rootDir);
  if (violations.length === 0) {
    console.log(formatViolations(violations));
  } else {
    console.error(formatViolations(violations));
    process.exitCode = 1;
  }
}
