"use client";
import Link from "next/link";
import { CompletionButton, useMonth, label, level } from "../activities";

export default function Today() {
  const { data, loading, update } = useMonth("");
  if (!data) return loading;
  const { today, goals, activities } = data;
  const sessions = activities.filter((a) => a.scheduledOn === today);
  const required = sessions.filter((a) => a.commitment === "committed");
  const kept = required.filter((a) => a.checkedAt).length;
  const done = sessions.filter((a) => a.checkedAt).length;
  const monthly = goals.filter(
    (g) =>
      activities.some((a) => a.goalId === g.id) ||
      (!g.archived && g.targetSessions),
  );
  return (
    <div className="board daily-board">
      <section>
        <div className="daily-heading">
          <time dateTime={today}>{label(today)}</time>
          <Link className="action" href="/planner">
            Mở lịch tháng
          </Link>
        </div>
        {!sessions.length ? (
          <div className="panel empty">
            <h2>Hôm nay chưa có lịch</h2>
            <p>Bạn có thể nghỉ hoặc thêm một buổi trong lịch tháng.</p>
          </div>
        ) : (
          <>
            <div className="panel daily-summary" role="status">
              <h2>
                {required.length
                  ? "Đã giữ " + kept + "/" + required.length + " cam kết"
                  : "Hôm nay chỉ có buổi linh hoạt"}
              </h2>
              <p>
                Hoàn thành {done}/{sessions.length} buổi trong ngày
              </p>
            </div>
            {["committed", "flexible"].map((kind) => {
              const rows = sessions.filter((a) => a.commitment === kind);
              return (
                rows.length > 0 && (
                  <section key={kind} className="daily-group">
                    <h2>{level(kind)}</h2>
                    <ul>
                      {rows.map((a) => {
                        const goal = goals.find((g) => g.id === a.goalId);
                        return (
                          <li className="panel daily-item" key={a.id}>
                            <div>
                              <h3>
                                {goal?.name}
                                {goal?.archived ? " (đã lưu trữ)" : ""}
                              </h3>
                              <span>
                                {a.checkedAt
                                  ? "✓ Đã hoàn thành"
                                  : "Chưa hoàn thành"}
                              </span>
                            </div>
                            <CompletionButton activity={a} update={update} />
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                )
              );
            })}
          </>
        )}
      </section>
      <aside className="panel editor">
        <h2>Tiến độ tháng này</h2>
        {!monthly.length && <p>Chưa có buổi hoặc chỉ tiêu trong tháng.</p>}
        {monthly.map((g) => {
          const actual = activities.filter(
            (a) => a.goalId === g.id && a.checkedAt,
          ).length;
          return (
            <div className="daily-total" key={g.id}>
              <strong>{g.name}</strong>
              <p>
                Đã hoàn thành {actual}
                {g.targetSessions ? "/" + g.targetSessions : ""} buổi
              </p>
              {g.targetSessions && (
                <progress
                  aria-label={g.name}
                  value={Math.min(actual, g.targetSessions)}
                  max={g.targetSessions}
                />
              )}
            </div>
          );
        })}
      </aside>
    </div>
  );
}
