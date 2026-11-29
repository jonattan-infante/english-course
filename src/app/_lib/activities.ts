// Carga de content/ en el build (FEAT-002, ADR-0004). Las páginas son estáticas:
// esto corre en `next build` (y en `next dev`), nunca al servir una página en
// producción. Lectura síncrona a propósito: el inicio sigue siendo un componente
// síncrono.
//
// El gate ya validó content/ antes del build; aquí se vuelve a validar como segunda
// red, y además se rechaza publicar un formato que todavía no tiene motor.
//
// Las rutas se escriben siempre como path.join(process.cwd(), "content", ...): así
// Turbopack sabe que solo se lee content/. Con una carpeta recibida por parámetro
// rastrea el proyecto entero como dependencia del servidor (advertencia "Dynamic
// filesystem access"). Los tests cambian process.cwd() para usar otra carpeta.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import {
  type Activity,
  type ActivityFormat,
  type EstimatedMinutes,
  validateActivity,
} from "../../content-schema/activity.ts";
import {
  ACTIVITY_FILE_NAME,
  CONTENT_LAYOUT_MESSAGE,
  isValidActivityId,
} from "../../content-schema/content-layout.ts";

/** Formatos con motor. Una actividad de otro formato hace fallar el build. */
export const PLAYABLE_FORMATS: readonly ActivityFormat[] = ["individual-game"];

export interface PublishedActivity {
  /** Nombre de la carpeta; también la URL: /actividades/<id>. */
  id: string;
  activity: Activity;
}

const naturalOrder = new Intl.Collator("en", { numeric: true });

/** Ruta para mensajes, relativa al directorio de trabajo y con "/". */
function shown(file: string): string {
  return path.relative(process.cwd(), file).split(path.sep).join("/");
}

/**
 * Todas las actividades de content/<id>/activity.json, en orden natural por id
 * ("art-2" antes que "art-10"). Sin content/, devuelve una lista vacía.
 */
export function listActivities(): PublishedActivity[] {
  if (!existsSync(path.join(process.cwd(), "content"))) {
    return [];
  }
  return readdirSync(path.join(process.cwd(), "content"), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((id) => existsSync(path.join(process.cwd(), "content", id, ACTIVITY_FILE_NAME)))
    .sort(naturalOrder.compare)
    .map(loadActivity);
}

export function getActivity(id: string): PublishedActivity | undefined {
  return listActivities().find((published) => published.id === id);
}

function loadActivity(id: string): PublishedActivity {
  const file = path.join(process.cwd(), "content", id, ACTIVITY_FILE_NAME);
  if (!isValidActivityId(id)) {
    throw new Error(`${shown(file)}: ${CONTENT_LAYOUT_MESSAGE}`);
  }

  let data: unknown;
  try {
    // Se tolera el BOM que agregan algunos editores en Windows.
    const text = readFileSync(path.join(process.cwd(), "content", id, ACTIVITY_FILE_NAME), "utf8");
    data = JSON.parse(text.replace(/^\uFEFF/, ""));
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new Error(`${shown(file)}: JSON inválido: ${detail}`);
  }

  const result = validateActivity(data);
  if (!result.success) {
    const issues = result.issues.map((issue) => `  ${issue.field}: ${issue.message}`);
    throw new Error(
      [`${shown(file)} no cumple el esquema (detalle: npm run validate:content):`, ...issues].join("\n"),
    );
  }
  if (!PLAYABLE_FORMATS.includes(result.data.format)) {
    throw new Error(
      `${shown(file)}: el formato "${result.data.format}" todavía no tiene motor; no se puede publicar`,
    );
  }
  return { id, activity: result.data };
}

/** "9 a 11 minutos", "10 minutos", "1 minuto". */
export function formatDuration({ min, max }: EstimatedMinutes): string {
  const unit = (minutes: number) => (minutes === 1 ? "minuto" : "minutos");
  return min === max ? `${min} ${unit(min)}` : `${min} a ${max} ${unit(max)}`;
}

/** "8 preguntas", "1 pregunta". */
export function formatQuestionCount(count: number): string {
  return `${count} ${count === 1 ? "pregunta" : "preguntas"}`;
}
