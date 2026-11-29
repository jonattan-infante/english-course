// Solo para tests: actividades sintéticas y raíces de proyecto temporales con su
// content/. No es contenido de aprendizaje real.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

export function syntheticActivity(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    title: "Fixture: actividad `bigger`",
    instructions: "Datos sintéticos de prueba. Elige Comprobar.",
    level: "A2",
    objectives: [{ id: "O1", description: "Fixture objective" }],
    audience: "Adultos hispanohablantes",
    format: "individual-game",
    estimatedMinutes: { min: 9, max: 11 },
    items: [
      {
        id: "sa-1",
        type: "short-answer",
        objective: "O1",
        prompt: "Fixture ___ sentence.",
        hint: "big",
        answerKey: ["bigger"],
        feedback: "Fixture feedback.",
      },
    ],
    ...overrides,
  };
}

export interface TempProject {
  /** Raíz del proyecto temporal; content/ cuelga de aquí. */
  root: string;
  contentDir: string;
  cleanup: () => void;
}

/**
 * Crea <tmp>/content/<id>/activity.json por cada entrada. Un valor de texto se
 * escribe tal cual (para JSON mal formado); un objeto, como JSON.
 */
export function tempProject(activities: Record<string, unknown>): TempProject {
  const root = mkdtempSync(path.join(tmpdir(), "english-course-content-"));
  const contentDir = path.join(root, "content");
  mkdirSync(contentDir);
  for (const [id, data] of Object.entries(activities)) {
    mkdirSync(path.join(contentDir, id), { recursive: true });
    const text = typeof data === "string" ? data : `${JSON.stringify(data, null, 2)}\n`;
    writeFileSync(path.join(contentDir, id, "activity.json"), text);
  }
  return { root, contentDir, cleanup: () => rmSync(root, { recursive: true, force: true }) };
}
