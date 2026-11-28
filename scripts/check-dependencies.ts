// Lista blanca de dependencias directas (FEAT-001, H8).
//
// Uso: node scripts/check-dependencies.ts [raíz]   (por defecto: directorio actual)
//
// Toda dependencia de package.json (las cuatro secciones) tiene que estar en
// scripts/approved-dependencies.json con su motivo y la feature que la aprueba.
// Objetivo: que agregar cualquier paquete, en especial un SDK de IA (prohibido
// en tiempo de ejecución por ADR-0001), sea un cambio visible en el diff. Previene
// errores honestos; no es una barrera contra la evasión deliberada.
import { readFile } from "node:fs/promises";
import path from "node:path";

export const ALLOWLIST_PATH = "scripts/approved-dependencies.json";

const DEPENDENCY_FIELDS = [
  "dependencies",
  "devDependencies",
  "peerDependencies",
  "optionalDependencies",
] as const;

// Solo versiones del registro de npm: un alias o una fuente externa haría que
// un nombre aprobado instale otro paquete.
const NON_REGISTRY_SPEC =
  /^(?:npm:|file:|link:|workspace:|portal:|patch:|git(?:\+[a-z]+)?:|github:|gitlab:|bitbucket:|gist:|https?:)/i;
const REPO_SHORTHAND = /^[^@\s/]+\/\S+$/;

export interface DependencyProblem {
  location: string;
  message: string;
}

interface Approval {
  reason: string;
  approvedIn: string;
}

export async function checkDependencies(rootDir: string): Promise<DependencyProblem[]> {
  const manifest = await readJson(path.join(rootDir, "package.json"));
  if (manifest === undefined) {
    return [{ location: "package.json", message: "no existe" }];
  }
  const allowlist = await readJson(path.join(rootDir, ALLOWLIST_PATH));
  if (allowlist === undefined) {
    return [
      {
        location: ALLOWLIST_PATH,
        message: "no existe: crea la lista de dependencias aprobadas",
      },
    ];
  }

  const problems: DependencyProblem[] = [];
  const approved = readApprovals(allowlist, problems);
  const declared = new Set<string>();

  for (const field of DEPENDENCY_FIELDS) {
    const deps = (manifest as Record<string, unknown>)[field];
    if (deps === null || typeof deps !== "object") {
      continue;
    }
    for (const [name, spec] of Object.entries(deps as Record<string, unknown>)) {
      declared.add(name);
      const location = `package.json -> ${field}["${name}"]`;
      if (!approved.has(name)) {
        problems.push({
          location,
          message: `paquete no aprobado. Si hace falta, agrégalo a ${ALLOWLIST_PATH} con "reason" y "approvedIn" en el mismo PR. Ningún SDK de IA se aprueba sin un ADR que reemplace a ADR-0001`,
        });
      }
      const specText = typeof spec === "string" ? spec.trim() : "";
      if (NON_REGISTRY_SPEC.test(specText) || REPO_SHORTHAND.test(specText)) {
        problems.push({
          location,
          message: `especificación "${specText}" no permitida: solo versiones del registro de npm (sin alias npm:, file:, git ni URL)`,
        });
      }
    }
  }

  for (const name of approved.keys()) {
    if (!declared.has(name)) {
      problems.push({
        location: `${ALLOWLIST_PATH} -> "${name}"`,
        message: "aprobado pero no declarado en package.json: quítalo de la lista",
      });
    }
  }
  return problems;
}

function readApprovals(allowlist: unknown, problems: DependencyProblem[]): Map<string, Approval> {
  const approvals = new Map<string, Approval>();
  const packages = (allowlist as { packages?: unknown } | null)?.packages;
  if (packages === null || typeof packages !== "object" || Array.isArray(packages)) {
    problems.push({ location: ALLOWLIST_PATH, message: 'falta el objeto "packages"' });
    return approvals;
  }
  for (const [name, entry] of Object.entries(packages as Record<string, unknown>)) {
    const { reason, approvedIn } = (entry ?? {}) as Partial<Record<keyof Approval, unknown>>;
    if (!isText(reason) || !isText(approvedIn)) {
      problems.push({
        location: `${ALLOWLIST_PATH} -> "${name}"`,
        message: 'cada paquete necesita "reason" y "approvedIn" con texto',
      });
      continue;
    }
    approvals.set(name, { reason, approvedIn });
  }
  return approvals;
}

function isText(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

async function readJson(file: string): Promise<unknown> {
  let raw: string;
  try {
    raw = await readFile(file, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return undefined;
    }
    throw error;
  }
  return JSON.parse(raw) as unknown;
}

export function formatProblems(problems: DependencyProblem[]): string {
  if (problems.length === 0) {
    return `Dependencias: todas las de package.json están aprobadas en ${ALLOWLIST_PATH}.`;
  }
  return [
    `Dependencias: ${problems.length} problema(s).`,
    ...problems.map(({ location, message }) => `  ${location}: ${message}`),
    `Lista aprobada: ${ALLOWLIST_PATH} · Motivo: docs/adr/0001-contenido-pregenerado.md`,
  ].join("\n");
}

if (import.meta.main) {
  const rootDir = path.resolve(process.argv[2] ?? ".");
  const problems = await checkDependencies(rootDir);
  if (problems.length === 0) {
    console.log(formatProblems(problems));
  } else {
    console.error(formatProblems(problems));
    process.exitCode = 1;
  }
}
