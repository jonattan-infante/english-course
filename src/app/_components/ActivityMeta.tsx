// Nivel, duración y cantidad de preguntas de una actividad. Como lista y sin
// separadores tipográficos ("·"), que el lector de pantalla pronunciaría.
import type { Activity } from "../../content-schema/activity.ts";
import { formatDuration, formatQuestionCount } from "../_lib/activities.ts";

export function ActivityMeta({ activity }: { activity: Activity }) {
  return (
    <ul className="activity-meta">
      <li>{`Nivel ${activity.level}`}</li>
      <li>{formatDuration(activity.estimatedMinutes)}</li>
      <li>{formatQuestionCount(activity.items.length)}</li>
    </ul>
  );
}
