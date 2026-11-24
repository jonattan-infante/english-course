import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { formatReport, validateContentDir } from "./validate-content.ts";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "..");
const fixtures = path.join(here, "__fixtures__", "content");
const script = path.join(here, "validate-content.ts");

describe("validateContentDir", () => {
  it("pasa si el directorio no existe (todavía no hay actividades)", async () => {
    const report = await validateContentDir(path.join(fixtures, "no-existe"), fixtures);
    expect(report).toEqual({ files: [], problems: [] });
  });

  it("pasa si el directorio no tiene archivos JSON", async () => {
    const report = await validateContentDir(path.join(fixtures, "empty"), fixtures);
    expect(report).toEqual({ files: [], problems: [] });
  });

  it("acepta actividades válidas e ignora archivos que no son JSON", async () => {
    const report = await validateContentDir(path.join(fixtures, "valid"), fixtures);
    expect(report.problems).toEqual([]);
    expect(report.files).toEqual([
      "valid/fixture-audio/activity.json",
      "valid/fixture-individual-game/activity.json",
      "valid/fixture-video/activity.json",
    ]);
  });

  it("tolera el BOM UTF-8 al inicio del archivo", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "validate-content-bom-"));
    try {
      const valid = await readFile(
        path.join(fixtures, "valid", "fixture-individual-game", "activity.json"),
        "utf8",
      );
      await writeFile(path.join(dir, "activity.json"), `\uFEFF${valid}`);
      const report = await validateContentDir(dir, dir);
      expect(report).toEqual({ files: ["activity.json"], problems: [] });
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it("indica archivo y campo de cada actividad incompleta (Caso 2)", async () => {
    const report = await validateContentDir(path.join(fixtures, "invalid"), fixtures);
    const summary = report.problems.map(({ file, field }) => `${file} -> ${field}`);
    expect(summary).toEqual([
      "invalid/fixture-audio-without-transcript/activity.json -> transcript",
      "invalid/fixture-malformed-json/activity.json -> (archivo)",
      "invalid/fixture-missing-answer-key/activity.json -> items[1].answerKey",
      "invalid/fixture-missing-level/activity.json -> level",
      "invalid/fixture-missing-objectives/activity.json -> objectives",
    ]);
    expect(report.problems.find((p) => p.field === "level")?.message).toBe(
      "falta el campo obligatorio",
    );
    expect(report.problems.find((p) => p.field === "(archivo)")?.message).toMatch(
      /^JSON inválido/,
    );
  });

  it("el reporte de fallas lista archivo, campo y mensaje", async () => {
    const report = await validateContentDir(
      path.join(fixtures, "invalid", "fixture-missing-level"),
      fixtures,
    );
    expect(formatReport(report)).toContain(
      "invalid/fixture-missing-level/activity.json -> level: falta el campo obligatorio",
    );
  });
});

describe("CLI validate-content", () => {
  const run = (dir: string) =>
    spawnSync(process.execPath, [script, dir], { cwd: repoRoot, encoding: "utf8" });

  it("termina en 1 e imprime archivo y campo si hay contenido inválido", () => {
    const result = run(path.join(fixtures, "invalid"));
    expect(result.status).toBe(1);
    expect(result.stderr).toContain(
      "scripts/__fixtures__/content/invalid/fixture-missing-level/activity.json -> level: falta el campo obligatorio",
    );
  });

  it("termina en 0 con contenido válido", () => {
    const result = run(path.join(fixtures, "valid"));
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("Contenido válido: 3 archivo(s)");
  });
});
