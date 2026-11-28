import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// Verificación de configuración (sin parser YAML: el workflow es corto y estas
// líneas son las que importan). Cubre el Caso 5, H7 (QA ronda 1) y H12 (ronda 2).
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const workflow = await readFile(path.join(repoRoot, ".github/workflows/gate.yml"), "utf8");
const manifest = JSON.parse(await readFile(path.join(repoRoot, "package.json"), "utf8")) as {
  engines: { node: string };
  scripts: Record<string, string>;
};

describe("workflow de CI (.github/workflows/gate.yml)", () => {
  it("corre en pull_request y en push a main", () => {
    expect(workflow).toMatch(/^on:\n {2}pull_request:\n {2}push:\n {4}branches: \[main\]$/m);
  });

  it("instala con npm ci y corre el mismo comando que en local (Caso 5)", () => {
    const runs = [...workflow.matchAll(/^\s+- run: (.+)$/gm)].map((match) => match[1]);
    expect(runs).toEqual(["npm ci", "npm run gate"]);
  });

  it("toma la versión de Node de package.json, que fija 26.x", () => {
    expect(workflow).toMatch(/node-version-file: package\.json/);
    expect(manifest.engines.node).toBe("26.x");
  });

  it("H7 y H12: agrupa por número de PR (cancela solo dentro del mismo PR) y cada push a main tiene grupo propio", () => {
    expect(workflow).toMatch(
      /^concurrency:\n {2}group: \$\{\{ github\.workflow \}\}-\$\{\{ github\.event\.pull_request\.number \|\| github\.run_id \}\}\n {2}cancel-in-progress: true$/m,
    );
    expect(workflow).not.toContain("github.head_ref");
  });
});

describe("npm run gate", () => {
  it("encadena los pasos en el orden documentado en ARCHITECTURE.md", () => {
    expect(manifest.scripts.gate?.split(" && ")).toEqual([
      "npm run check:deps",
      "npm run check:anthropic",
      "npm run validate:content",
      "npm run lint",
      "npm run typecheck",
      "npm run test",
      "npm run build",
      "npm run check:anthropic:build",
    ]);
  });
});
