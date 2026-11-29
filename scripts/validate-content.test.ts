import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { findLayoutProblems, formatReport, validateContentDir } from "./validate-content.ts";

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

  it("H5: si content es un archivo, lo dice sin stack trace", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "validate-content-file-"));
    try {
      await writeFile(path.join(dir, "content"), "x\n");
      const report = await validateContentDir(path.join(dir, "content"), dir);
      expect(report).toEqual({
        files: [],
        problems: [
          {
            file: "content",
            field: "(archivo)",
            message: "se esperaba un directorio con una carpeta por actividad, no un archivo",
          },
        ],
      });
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it("valida actividades enlazadas simbólicamente y rechaza enlaces a directorios", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "validate-content-symlink-"));
    try {
      const content = path.join(dir, "content");
      await mkdir(path.join(content, "enlazada"), { recursive: true });
      await symlink(
        path.join(fixtures, "invalid", "fixture-missing-level", "activity.json"),
        path.join(content, "enlazada", "activity.json"),
      );
      await symlink(path.join(fixtures, "valid"), path.join(content, "carpeta-enlazada"));
      const report = await validateContentDir(content, dir);
      expect(report.problems.map(({ file, field }) => `${file} -> ${field}`)).toEqual([
        "content/carpeta-enlazada -> (archivo)",
        "content/enlazada/activity.json -> level",
      ]);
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

  it("H5: termina en 1 con mensaje legible si content es un archivo", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "validate-content-cli-"));
    try {
      await writeFile(path.join(dir, "content"), "x\n");
      const result = spawnSync(process.execPath, [script], { cwd: dir, encoding: "utf8" });
      expect(result.status).toBe(1);
      expect(result.stderr).toContain("content -> (archivo): se esperaba un directorio");
      expect(result.stderr).not.toContain("ENOTDIR");
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it("termina en 0 con contenido válido", () => {
    const result = run(path.join(fixtures, "valid"));
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("Contenido válido: 3 archivo(s)");
  });
});

// FEAT-002 (ADR-0004): solo content/<id>/activity.json se publica.
describe("convención de ubicación content/<id>/activity.json", () => {
  const validActivity = path.join(fixtures, "valid", "fixture-individual-game", "activity.json");

  async function contentWith(relativeFiles: string[]): Promise<{ dir: string; content: string }> {
    const dir = await mkdtemp(path.join(tmpdir(), "validate-content-layout-"));
    const content = path.join(dir, "content");
    const valid = await readFile(validActivity, "utf8");
    for (const relative of relativeFiles) {
      await mkdir(path.dirname(path.join(content, relative)), { recursive: true });
      await writeFile(path.join(content, relative), valid);
    }
    return { dir, content };
  }

  it("acepta content/<id>/activity.json con un id válido", async () => {
    const { dir, content } = await contentWith(["art-1-museum/activity.json", "art-2/activity.json"]);
    try {
      const report = await validateContentDir(content, dir);
      expect(findLayoutProblems(report, content, dir)).toEqual([]);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it("señala cada archivo fuera de la convención, aunque cumpla el esquema", async () => {
    const { dir, content } = await contentWith([
      "suelto.json",
      "Art_1/activity.json",
      "art-1/otro.json",
      "unidad/art-1/activity.json",
    ]);
    try {
      const report = await validateContentDir(content, dir);
      expect(report.problems).toEqual([]);
      expect(findLayoutProblems(report, content, dir)).toEqual(
        [
          "content/Art_1/activity.json",
          "content/art-1/otro.json",
          "content/suelto.json",
          "content/unidad/art-1/activity.json",
        ].map((file) => ({
          file,
          field: "(archivo)",
          message:
            "fuera de la convención content/<id>/activity.json (id: minúsculas, números y guiones)",
        })),
      );
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it("el CLI termina en 1 si un archivo está fuera de la convención", async () => {
    const { dir } = await contentWith(["art-1.json"]);
    try {
      const result = spawnSync(process.execPath, [script], { cwd: dir, encoding: "utf8" });
      expect(result.status).toBe(1);
      expect(result.stderr).toContain(
        "content/art-1.json -> (archivo): fuera de la convención content/<id>/activity.json",
      );
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});
