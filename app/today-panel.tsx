import Link from "next/link";
import { CompletionButton, label, level, type useMonth } from "./activities";
import type { Goal } from "./goals-api";

export function TodayPanel({
  calendar,
  goals,
  archivedGoals,
}: {
  calendar: ReturnType<typeof useMonth>;
  goals: Goal[];
  archivedGoals: Goal[];
}) {
  const { data, loading, update } = calendar;
  const sessions =
    data?.activities.filter((a) => a.scheduledOn === data.today) ?? [];
  const done = sessions.filter((a) => a.checkedAt).length;
  return (
    <aside className="panel home-today" aria-label="Việc hôm nay">
      <div className="today-title">
        <h2>Hôm nay</h2>
        {data && <time dateTime={data.today}>{label(data.today)}</time>}
      </div>
      {!data ? (
        loading
      ) : !sessions.length ? (
        <p>Hôm nay chưa có lịch.</p>
      ) : (
        <>
          <p role="status">
            Đã hoàn thành {done}/{sessions.length} buổi
          </p>
          <ul>
            {sessions.map((a) => {
              const current = goals.find((g) => g.id === a.goalId);
              const archived = archivedGoals.find((g) => g.id === a.goalId);
              const original = data.goals.find((g) => g.id === a.goalId);
              return (
                <li key={a.id}>
                  <div>
                    <strong>
                      {current?.name ?? archived?.name ?? original?.name}
                      {!current && (archived || original?.archived)
                        ? " (đã lưu trữ)"
                        : ""}
                    </strong>
                    <small>
                      {level(a.commitment)}
                      {a.checkedAt ? " · Đã xong" : ""}
                    </small>
                  </div>
                  <CompletionButton activity={a} update={update} />
                </li>
              );
            })}
          </ul>
        </>
      )}
      <Link href="/planner">
        {sessions.length ? "Mở lịch tháng" : "Xếp lịch"}{" "}
        <span aria-hidden>→</span>
      </Link>
    </aside>
  );
}
