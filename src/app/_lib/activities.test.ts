import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  formatDuration,
  formatQuestionCount,
  getActivity,
  listActivities,
} from "./activities.ts";
import { type TempProject, syntheticActivity, tempProject } from "./testing.ts";

let project: TempProject | undefined;

// listActivities lee de process.cwd()/content (ver activities.ts): cada test
// apunta process.cwd() a un proyecto temporal con su propio content/.
function setup(activities: Record<string, unknown>): TempProject {
  project = tempProject(activities);
  vi.spyOn(process, "cwd").mockReturnValue(project.root);
  return project;
}

afterEach(() => {
  vi.restoreAllMocks();
  project?.cleanup();
  project = undefined;
});

describe("listActivities", () => {
  it("sin content/ devuelve una lista vacía", () => {
    const { contentDir } = setup({});
    rmSync(contentDir, { recursive: true });
    expect(listActivities()).toEqual([]);
  });

  it("carga content/<id>/activity.json en orden natural por id", () => {
    setup({
      "art-10-final": syntheticActivity({ title: "Diez" }),
      "art-2-grammar": syntheticActivity({ title: "Dos" }),
      "art-1-reading": syntheticActivity({ title: "Uno" }),
    });
    const loaded = listActivities();
    expect(loaded.map(({ id }) => id)).toEqual(["art-1-reading", "art-2-grammar", "art-10-final"]);
    expect(loaded[0]?.activity.title).toBe("Uno");
  });

  it("ignora archivos sueltos y carpetas sin activity.json", () => {
    const { contentDir } = setup({ "art-1": syntheticActivity() });
    writeFileSync(path.join(contentDir, "README.md"), "notas\n");
    mkdirSync(path.join(contentDir, "art-2-assets"));
    writeFileSync(path.join(contentDir, "art-2-assets", "audio.txt"), "x\n");
    expect(listActivities().map(({ id }) => id)).toEqual(["art-1"]);
  });

  it("falla con archivo y campo si una actividad no cumple el esquema", () => {
    setup({ "art-1": syntheticActivity({ level: "intermedio" }) });
    expect(() => listActivities()).toThrow(
      /art-1\/activity\.json no cumple el esquema[\s\S]*level: nivel CEFR inválido/,
    );
  });

  it("tolera el BOM UTF-8 al inicio del archivo", () => {
    setup({ "art-1": `﻿${JSON.stringify(syntheticActivity())}` });
    expect(listActivities().map(({ id }) => id)).toEqual(["art-1"]);
  });

  it("falla si el JSON está mal formado", () => {
    setup({ "art-1": '{ "title": ' });
    expect(() => listActivities()).toThrow(/art-1\/activity\.json: JSON inválido/);
  });

  it("no publica un formato sin motor", () => {
    setup({
      "art-1": syntheticActivity({ format: "audio", transcript: "Fixture transcript." }),
    });
    expect(() => listActivities()).toThrow(
      'art-1/activity.json: el formato "audio" todavía no tiene motor; no se puede publicar',
    );
  });

  it("no publica una carpeta con un id fuera de la convención", () => {
    setup({ Art_1: syntheticActivity() });
    expect(() => listActivities()).toThrow(
      /Art_1\/activity\.json: fuera de la convención content\/<id>\/activity\.json/,
    );
  });
});

describe("getActivity", () => {
  it("devuelve la actividad por id, o undefined si no existe", () => {
    setup({ "art-1": syntheticActivity() });
    expect(getActivity("art-1")?.activity.level).toBe("A2");
    expect(getActivity("art-9")).toBeUndefined();
  });
});

describe("formato de metadatos", () => {
  it("duración en palabras, sin guiones que el lector lea como resta", () => {
    expect(formatDuration({ min: 9, max: 11 })).toBe("9 to 11 minutes");
    expect(formatDuration({ min: 10, max: 10 })).toBe("10 minutes");
    expect(formatDuration({ min: 1, max: 1 })).toBe("1 minute");
  });

  it("cantidad de preguntas", () => {
    expect(formatQuestionCount(8)).toBe("8 questions");
    expect(formatQuestionCount(1)).toBe("1 question");
  });
});
