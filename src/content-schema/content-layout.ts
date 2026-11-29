// Convención de content/ (ADR-0004): cada actividad vive en
// content/<id>/activity.json y se publica en /actividades/<id>. El id es el nombre
// de la carpeta. Módulo puro (sin fs): lo usan el validador del gate y la app.
//
// Node lo ejecuta desde scripts/: sin el alias `@/` y con importaciones relativas `.ts`.

export const ACTIVITY_FILE_NAME = "activity.json";

/** Minúsculas, números y guiones; sin guiones al inicio, al final ni dobles. */
export const ACTIVITY_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const CONTENT_LAYOUT_MESSAGE =
  "fuera de la convención content/<id>/activity.json (id: minúsculas, números y guiones)";

export function isValidActivityId(id: string): boolean {
  return ACTIVITY_ID_PATTERN.test(id);
}

/**
 * Id de la actividad a partir de la ruta de su archivo relativa a content/
 * ("museum-tour/activity.json" -> "museum-tour"). Devuelve null si la ruta no
 * sigue la convención. Acepta "/" y "\" como separador.
 */
export function activityIdFromRelativePath(relativePath: string): string | null {
  const parts = relativePath.split(/[\\/]/);
  if (parts.length !== 2) {
    return null;
  }
  const [id, file] = parts;
  if (id === undefined || file !== ACTIVITY_FILE_NAME || !isValidActivityId(id)) {
    return null;
  }
  return id;
}
