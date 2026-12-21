import type { Activity, Month } from "../activities";

function summarize(rows: Activity[], today: string) {
  const finished = rows.filter((a) => a.checkedAt && a.scheduledOn <= today);
  const due = rows.filter(
    (a) => a.commitment === "committed" && a.scheduledOn < today,
  );
  const kept = due.filter((a) => a.checkedAt).length;
  const days = new Set(finished.map((a) => a.scheduledOn));
  return {
    planned: rows.length,
    done: finished.length,
    days: days.size,
    kept,
    due: due.length,
    percent: due.length ? Math.round((kept * 100) / due.length) : null,
  };
}

export function report({ activities, goals, today, month }: Month) {
  const totals = summarize(activities, today);
  const byGoal = goals
    .map((goal) => {
      const rows = activities.filter((a) => a.goalId === goal.id);
      const summary = summarize(rows, today);
      const pending = rows.some((a) => a.scheduledOn < today && !a.checkedAt);
      return {
        ...goal,
        ...summary,
        attention:
          !goal.archived &&
          !summary.done &&
          (pending ||
            (!rows.length &&
              !!goal.targetSessions &&
              month <= today.slice(0, 7))),
      };
    })
    .filter(
      (g) =>
        g.planned ||
        g.targetSessions ||
        (!g.archived && month >= today.slice(0, 7)),
    );
  const groups = Array.from(new Set(byGoal.map((g) => g.category))).map(
    (category) => {
      const members = byGoal.filter((g) => g.category === category);
      const ids = new Set(members.map((g) => g.id));
      return {
        category,
        members,
        ...summarize(
          activities.filter((a) => ids.has(a.goalId)),
          today,
        ),
      };
    },
  );
  return { totals, groups, attention: byGoal.filter((g) => g.attention) };
}
