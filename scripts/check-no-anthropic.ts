// Guardrail de ADR-0001: la app no usa la API de Anthropic en producción.
//
// Uso:
//   node scripts/check-no-anthropic.ts [raíz]           package.json y código del repo
//   node scripts/check-no-anthropic.ts --build [raíz]   artefactos de `next build`
//
// Dos redes complementarias:
// 1. Fuente: dependencias de package.json cuyo nombre o especificación contiene
//    "anthropic", y menciones en cualquier archivo de código del repo (no solo
//    src/: un lib/ o un app/ en la raíz también entran al build).
// 2. Build: lo que de verdad se publica (.next/server y .next/static). Atrapa los
//    caminos que la fuente no ve: módulos fuera del repo enlazados o importados y
//    proveedores de terceros que traen la URL o la variable por defecto.
//
// Los documentos (.md) mencionan estos nombres a propósito y no se revisan; este
// archivo y su test tampoco.
import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";

export const ADR_PATH = "docs/adr/0001-contenido-pregenerado.md";

/** Directorios del build que se publican y se revisan con --build. */
export const BUILD_DIRS = [".next/server", ".next/static"] as const;

const DEPENDENCY_FIELDS = [
  "dependencies",
  "devDependencies",
  "peerDependencies",
  "optionalDependencies",
] as const;

const SOURCE_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".mts",
  ".cts",
  ".json",
]);

const SKIPPED_DIRS = new Set(["node_modules", ".git", ".next", "out", "build", "coverage", ".vercel"]);

const SKIPPED_FILES = new Set([
  // package.json tiene su propio chequeo; el lockfile no es código y lista
  // dependencias transitivas de herramientas de desarrollo.
  "package.json",
  "package-lock.json",
  // El guardrail y su test mencionan los nombres prohibidos a propósito.
  "scripts/check-no-anthropic.ts",
  "scripts/check-no-anthropic.test.ts",
]);

// Especificador de módulo que contiene "anthropic": @ai-sdk/anthropic,
// @langchain/anthropic, etc. Se aplica sobre la línea en minúsculas.
const ANTHROPIC_SPECIFIER =
  /(?:\bfrom\s*|\bimport\s*\(\s*|\brequire\s*\(\s*|\bimport\s+)["'`]([^"'`]*anthropic[^"'`]*)["'`]/;

interface TextRule {
  reason: string;
  /** Recibe la línea en minúsculas. */
  matches: (line: string) => boolean;
}

const TEXT_RULES: readonly TextRule[] = [
  {
    reason: "importa un paquete de Anthropic (@anthropic-ai/*)",
    matches: (line) => line.includes("@anthropic-ai/"),
  },
  {
    reason: 'importa un módulo cuyo nombre contiene "anthropic" (p. ej. @ai-sdk/anthropic)',
    matches: (line) => {
      const specifier = ANTHROPIC_SPECIFIER.exec(line)?.[1];
      return specifier !== undefined && !specifier.includes("@anthropic-ai/");
    },
  },
  {
    reason: "referencia la variable ANTHROPIC_API_KEY",
    matches: (line) => line.includes("anthropic_api_key"),
  },
  {
    reason: "llama a la API de Anthropic por HTTP (api.anthropic.com)",
    matches: (line) => line.includes("api.anthropic.com"),
  },
];

export interface Violation {
  /** Ruta relativa a la raíz, con "/" como separador. */
  file: string;
  line?: number;
  message: string;
}

/** Red 1: package.json y todo archivo de código del repo. */
export async function findAnthropicViolations(rootDir: string): Promise<Violation[]> {
  const walked = await walk(rootDir, rootDir, {
    extensions: SOURCE_EXTENSIONS,
    skippedDirs: SKIPPED_DIRS,
    skippedFiles: SKIPPED_FILES,
  });
  const violations = [...(await checkPackageJson(rootDir)), ...walked.violations];
  for (const file of walked.files) {
    violations.push(...(await scanFile(rootDir, file)));
  }
  return violations;
}

/** Red 2: lo que `next build` deja para publicar. Falla si no hay build. */
export async function findBuildViolations(rootDir: string): Promise<Violation[]> {
  const serverDir = path.join(rootDir, ".next", "server");
  if (!(await isDirectory(serverDir))) {
    return [
      {
        file: ".next/server",
        message: "no existe: corre `npm run build` antes de revisar el build",
      },
    ];
  }
  const violations: Violation[] = [];
  for (const buildDir of BUILD_DIRS) {
    const absoluteDir = path.join(rootDir, buildDir);
    if (!(await isDirectory(absoluteDir))) {
      continue;
    }
    const walked = await walk(rootDir, absoluteDir, {});
    violations.push(...walked.violations);
    for (const file of walked.files) {
      // Código minificado: una violación por archivo y motivo basta.
      const seen = new Set<string>();
      for (const violation of await scanFile(rootDir, file)) {
        if (!seen.has(violation.message)) {
          seen.add(violation.message);
          violations.push(violation);
        }
      }
    }
  }
  return violations;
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
      // Nombre o especificación: @anthropic-ai/sdk, @ai-sdk/anthropic,
      // "npm:@anthropic-ai/sdk@^1", "github:anthropics/...", URLs de tarball.
      const target = `${name} ${typeof spec === "string" ? spec : ""}`.toLowerCase();
      if (target.includes("anthropic")) {
        violations.push({
          file: "package.json",
          message: `${field} declara "${name}": "${String(spec)}" (cliente o paquete de Anthropic)`,
        });
      }
    }
  }
  return violations;
}

async function scanFile(rootDir: string, absoluteFile: string): Promise<Violation[]> {
  const file = toDisplayPath(absoluteFile, rootDir);
  const lines = (await readFile(absoluteFile, "utf8")).split(/\r?\n/);
  const violations: Violation[] = [];
  lines.forEach((text, index) => {
    const lowered = text.toLowerCase();
    for (const rule of TEXT_RULES) {
      if (rule.matches(lowered)) {
        violations.push({ file, line: index + 1, message: rule.reason });
      }
    }
  });
  return violations;
}

interface WalkOptions {
  extensions?: ReadonlySet<string>;
  skippedDirs?: ReadonlySet<string>;
  skippedFiles?: ReadonlySet<string>;
}

interface WalkResult {
  files: string[];
  violations: Violation[];
}

/**
 * Recorre `dir` sin perder enlaces simbólicos: un enlace a archivo se revisa
 * (se lee su destino); un enlace a directorio es una violación, porque el
 * bundler lo seguiría y el guardrail no lo recorre. Un enlace roto se ignora:
 * no hay nada que empaquetar.
 */
async function walk(rootDir: string, dir: string, options: WalkOptions): Promise<WalkResult> {
  const result: WalkResult = { files: [], violations: [] };
  const entries = await readdir(dir, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));

  for (const entry of entries) {
    const absolute = path.join(dir, entry.name);
    const relative = toDisplayPath(absolute, rootDir);

    let isDir = entry.isDirectory();
    let isFile = entry.isFile();
    if (entry.isSymbolicLink()) {
      if (options.skippedDirs?.has(entry.name)) {
        continue;
      }
      const target = await stat(absolute).catch(() => undefined);
      if (target === undefined) {
        continue;
      }
      if (target.isDirectory()) {
        result.violations.push({
          file: relative,
          message:
            "enlace simbólico a un directorio: el guardrail no lo recorre y el bundler sí lo seguiría; usa archivos reales",
        });
        continue;
      }
      isDir = false;
      isFile = target.isFile();
    }

    if (isDir) {
      if (!options.skippedDirs?.has(entry.name)) {
        const nested = await walk(rootDir, absolute, options);
        result.files.push(...nested.files);
        result.violations.push(...nested.violations);
      }
      continue;
    }
    if (!isFile || options.skippedFiles?.has(relative)) {
      continue;
    }
    if (options.extensions && !options.extensions.has(path.extname(entry.name).toLowerCase())) {
      continue;
    }
    result.files.push(absolute);
  }
  return result;
}

function toDisplayPath(file: string, rootDir: string): string {
  return path.relative(rootDir, file).split(path.sep).join("/");
}

async function isDirectory(dir: string): Promise<boolean> {
  const info = await stat(dir).catch(() => undefined);
  return info?.isDirectory() ?? false;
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

export type Scope = "source" | "build";

export function formatViolations(violations: Violation[], scope: Scope = "source"): string {
  if (violations.length === 0) {
    return scope === "source"
      ? "Guardrail ADR-0001: sin dependencias ni referencias a la API de Anthropic en package.json ni en el código del repo."
      : `Guardrail ADR-0001 (build): sin referencias a la API de Anthropic en ${BUILD_DIRS.join(" y ")}.`;
  }
  const lines = violations.map(
    ({ file, line, message }) => `  ${line === undefined ? file : `${file}:${line}`} -> ${message}`,
  );
  const where = scope === "source" ? "" : " (build)";
  return [
    `Guardrail ADR-0001${where}: ${violations.length} violación(es). La app no puede usar la API de Anthropic en producción.`,
    ...lines,
    `Motivo y alternativas: ${ADR_PATH}`,
  ].join("\n");
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const scope: Scope = args.includes("--build") ? "build" : "source";
  const rootDir = path.resolve(args.find((arg) => !arg.startsWith("--")) ?? ".");
  const violations =
    scope === "build" ? await findBuildViolations(rootDir) : await findAnthropicViolations(rootDir);
  if (violations.length === 0) {
    console.log(formatViolations(violations, scope));
  } else {
    console.error(formatViolations(violations, scope));
    process.exitCode = 1;
  }
}
