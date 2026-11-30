// Nivel, duración y cantidad de preguntas de una actividad. Como lista y sin
// separadores tipográficos ("·"), que el lector de pantalla pronunciaría.
import type { Activity } from "../../content-schema/activity.ts";
import { formatDuration, formatLevel, formatQuestionCount } from "../_lib/ui-text.ts";

export function ActivityMeta({ activity }: { activity: Activity }) {
  return (
    <ul className="activity-meta">
      <li>{formatLevel(activity.level)}</li>
      <li>{formatDuration(activity.estimatedMinutes)}</li>
      <li>{formatQuestionCount(activity.items.length)}</li>
    </ul>
  );
}
