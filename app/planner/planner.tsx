"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

import {
  type Goal,
  type Activity,
  type Month,
  api,
  label,
  level,
  useMonth,
  CompletionButton,
} from "../activities";
export default function Planner() {
  const month = useSearchParams().get("month") ?? "";
  const initial = /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(month)
    ? month + "-01"
    : "";
  return <MonthView key={initial} initial={initial} />;
}
function MonthView({ initial }: { initial: string }) {
  const [view, setView] = useState({ date: initial, revision: 0 });
  return (
    <Calendar
      key={view.revision}
      date={view.date}
      navigate={(date) => setView({ date, revision: view.revision + 1 })}
    />
  );
}

function Calendar({
  date,
  navigate,
}: {
  date: string;
  navigate: (date: string) => void;
}) {
  const { data, loading, update } = useMonth(date.slice(0, 7));
  const [picked, pick] = useState("");
  const [editing, edit] = useState<Activity | null>(null);
  const [saving, busy] = useState(false);
  if (!data) return loading;
  const { today, month, activities, goals } = data;
  const day = (picked.startsWith(month) && picked) || date || today;
  const start = new Date(month + "-01T00:00:00Z");
  function shift(n: number) {
    const d = new Date(start);
    d.setUTCMonth(d.getUTCMonth() + n);
    return d.toISOString().slice(0, 10);
  }
  const count = new Date(
    Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0),
  ).getUTCDate();
  const active = goals.filter((g) => !g.archived);
  const find = (id: string) => goals.find((g) => g.id === id);
  const sessions = activities.filter((a) => a.scheduledOn === day);
  return (
    <div className="board plan-board">
      <section className="month-pane">
        <div className="month-head">
          <button
            aria-label="Tháng trước"
            disabled={saving || month === "1000-01"}
            onClick={() => navigate(shift(-1))}
          >
            ‹
          </button>
          <h2>Tháng {label(month)}</h2>
          <button
            aria-label="Tháng sau"
            disabled={saving || month === "9999-12"}
            onClick={() => navigate(shift(1))}
          >
            ›
          </button>
          <button
            className="action"
            disabled={saving}
            onClick={() => navigate("")}
          >
            Hôm nay
          </button>
        </div>
        <div className="calendar panel">
          {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((s) => (
            <b key={s}>{s}</b>
          ))}
          {Array.from({ length: count }, (_, i) => {
            const d = month + "-" + String(i + 1).padStart(2, "0");
            const list = activities.filter((a) => a.scheduledOn === d);
            return (
              <button
                key={d}
                style={
                  i === 0
                    ? { gridColumnStart: ((start.getUTCDay() + 6) % 7) + 1 }
                    : undefined
                }
                aria-pressed={day === d}
                aria-current={today === d ? "date" : undefined}
                aria-label={label(d) + ", " + list.length + " buổi"}
                disabled={saving}
                onClick={() => {
                  pick(d);
                  edit(null);
                }}
              >
                <span>{i + 1}</span>
                {list.slice(0, 2).map((a) => (
                  <em key={a.id} className={a.commitment}>
                    {a.checkedAt ? "✓ " : ""}
                    {find(a.goalId)?.name}
                  </em>
                ))}
                {list.length > 2 && <small>+{list.length - 2}</small>}
              </button>
            );
          })}
        </div>
        <div className="legend">
          <span className="committed">Cam kết</span>
          <span className="flexible">Linh hoạt</span>
        </div>
      </section>
      <section className="panel editor schedule">
        <h2>Ngày {label(day)}</h2>
        {sessions.length === 0 ? (
          <p>Chưa có buổi nào.</p>
        ) : (
          sessions.map((a) => (
            <div className="session" key={a.id}>
              <div>
                <strong>{find(a.goalId)?.name}</strong>
                {find(a.goalId)?.archived && " (đã lưu trữ)"}
                <br />
                <small className={a.commitment}>{level(a.commitment)}</small>
                {a.checkedAt ? (
                  <strong>Đã hoàn thành</strong>
                ) : (
                  day < today && (
                    <span>
                      {a.commitment === "committed" ? "Đã lỡ" : "Đã bỏ qua"}
                    </span>
                  )
                )}
              </div>
              {day < today && (
                <CompletionButton activity={a} update={update} late />
              )}
              {day === today && a.checkedAt && (
                <Link className="action" href="/today">
                  Hôm nay
                </Link>
              )}
              {day >= today && !a.checkedAt && (
                <button
                  className="action"
                  disabled={saving}
                  onClick={() => edit(a)}
                >
                  Sửa
                </button>
              )}
            </div>
          ))
        )}
        {day < today ? (
          <p>Chỉ ghi nhận nếu bạn đã thực hiện vào ngày này.</p>
        ) : active.length || editing ? (
          <Editor
            key={day + (editing?.id ?? "")}
            {...{ day, data, editing, navigate, saving, busy }}
            cancel={() => edit(null)}
          />
        ) : (
          <Link className="action" href="/">
            Tạo mục tiêu để xếp lịch
          </Link>
        )}
      </section>
      <section className="panel editor allocation">
        <h2>Phân bổ tháng {label(month)}</h2>
        {goals
          .filter(
            (g) => !g.archived || activities.some((a) => a.goalId === g.id),
          )
          .map((g) => (
            <div className="quota" key={g.id}>
              <div>
                <strong>
                  {g.name}
                  {g.archived ? " (đã lưu trữ)" : ""}
                </strong>
                {!g.archived && month >= today.slice(0, 7) && (
                  <Target
                    key={month}
                    goal={g}
                    month={month}
                    saving={saving}
                    busy={busy}
                    saved={() => navigate(day)}
                  />
                )}
              </div>
              <div>
                <Totals rows={activities} goal={g} />
                <strong>
                  Đã hoàn thành{" "}
                  {
                    activities.filter((a) => a.goalId === g.id && a.checkedAt)
                      .length
                  }{" "}
                  buổi
                </strong>
              </div>
            </div>
          ))}
        {!activities.length && !active.length && (
          <p>Chưa có mục tiêu đang theo dõi.</p>
        )}
      </section>
    </div>
  );
}

function Totals({ rows, goal }: { rows: Activity[]; goal: Goal }) {
  const items = rows.filter((a) => a.goalId === goal.id);
  const total = items.length;
  const committed = items.filter((a) => a.commitment === "committed").length;
  const target = goal.targetSessions;
  return (
    <div>
      {total}
      {target ? "/" + target : ""} buổi · {committed} cam kết ·{" "}
      {total - committed} linh hoạt
      {target && total < target && (
        <small className="shortage">Còn thiếu {target - total} buổi</small>
      )}
    </div>
  );
}

type Props = {
  day: string;
  data: Month;
  editing: Activity | null;
  navigate: (date: string) => void;
  cancel: () => void;
  saving: boolean;
  busy: (value: boolean) => void;
};
function Editor({ day, data, editing, navigate, cancel, saving, busy }: Props) {
  const [goalId, goal] = useState(
    editing?.goalId ?? data.goals.find((g) => !g.archived)?.id ?? "",
  );
  const [scheduledOn, schedule] = useState(day);
  const [commitment, choose] = useState(editing?.commitment ?? "committed");
  const [error, fail] = useState("");
  const [remove, deleting] = useState(false);
  const [weekly, repeat] = useState(false);
  const [pending, setPending] = useState<{ ids: string[]; body: string }>();
  const weeklyDates = [day];
  for (let i = 1; i <= 4; i++) {
    const date = new Date(Date.parse(day) + i * 7 * 86400000)
      .toISOString()
      .slice(0, 10);
    if (!date.startsWith(data.month)) break;
    weeklyDates.push(date);
  }
  const dates = weekly && !editing ? weeklyDates : [scheduledOn];
  const month = scheduledOn.slice(0, 7);
  const valid = scheduledOn >= data.today && scheduledOn.length === 10;
  const crossing = !remove && valid && month !== data.month;
  const destination = useMonth(month, crossing);
  const allowed = data.goals.some((g) => g.id === goalId && !g.archived);
  const ready = remove || (valid && allowed && (!crossing || destination.data));
  const draft = {
    goalId,
    scheduledOn,
    commitment,
    id: editing?.id ?? "",
    checkedAt: null,
  };
  async function submit() {
    if (!ready || saving) return;
    busy(true);
    fail("");
    try {
      const body = JSON.stringify({ goalId, scheduledOn, commitment });
      const key = body + dates.length;
      const ids =
        pending?.body === key
          ? pending.ids
          : dates.map(() => crypto.randomUUID());
      const [id, ...repeatIds] = ids;
      setPending({ ids, body: key });
      const path = editing ? "/" + editing.id : weekly ? "/weekly" : "";
      const res = await fetch(api + path, {
        method: remove ? "DELETE" : editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: remove
          ? undefined
          : editing
            ? body
            : JSON.stringify({
                id,
                goalId,
                scheduledOn,
                commitment,
                repeatIds: weekly ? repeatIds : undefined,
              }),
        signal: AbortSignal.timeout(10000),
      });
      if (res.ok || (remove && res.status === 404))
        navigate(remove ? day : scheduledOn);
      else
        fail(
          res.status === 409 || res.status === 404
            ? "Lịch hoặc mục tiêu đã thay đổi. Hãy tải lại trang."
            : "Chưa lưu được. Kiểm tra thông tin và thử lại.",
        );
    } catch {
      fail("Chưa xác nhận lưu. Kiểm tra kết nối và thử lại.");
    } finally {
      busy(false);
    }
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      <h3>
        {remove ? "Gỡ buổi này khỏi lịch?" : editing ? "Sửa buổi" : "Thêm buổi"}
      </h3>
      <fieldset disabled={saving}>
        {!remove && (
          <>
            {editing && (
              <label>
                Ngày xếp lịch
                <input
                  type="date"
                  min={data.today}
                  max="9999-12-31"
                  required
                  value={scheduledOn}
                  onChange={(e) => schedule(e.target.value)}
                />
              </label>
            )}
            <label>
              Mục tiêu
              <select
                required
                value={goalId}
                onChange={(e) => goal(e.target.value)}
              >
                {!allowed && (
                  <option value={goalId} disabled>
                    Chọn mục tiêu đang theo dõi
                  </option>
                )}
                {data.goals
                  .filter((g) => !g.archived)
                  .map((g) => (
                    <option value={g.id} key={g.id}>
                      {g.name}
                    </option>
                  ))}
              </select>
            </label>
            <div className="levels">
              {["committed", "flexible"].map((c) => (
                <button
                  type="button"
                  key={c}
                  aria-pressed={commitment === c}
                  onClick={() => choose(c)}
                >
                  {level(c)}
                </button>
              ))}
            </div>
            {!editing && weeklyDates.length > 1 && (
              <label className="repeat-week">
                <input
                  type="checkbox"
                  checked={weekly}
                  onChange={(e) => repeat(e.target.checked)}
                />
                Lặp hằng tuần đến hết tháng
              </label>
            )}
            {!valid && <p role="alert">Chọn hôm nay hoặc ngày sau.</p>}
          </>
        )}
        {crossing && !destination.data && destination.loading}
        {ready && (
          <div className="preview" aria-live="polite">
            <strong>Sau khi lưu</strong>
            {weekly && (
              <p>
                {dates.length} buổi · Ngày{" "}
                {dates.map((d) => d.slice(-2)).join(", ")}
              </p>
            )}
            {[
              data,
              ...(crossing && destination.data ? [destination.data] : []),
            ].map((plan) => {
              const rows = plan.activities.filter((a) => a.id !== editing?.id);
              const duplicates = dates.filter((d) =>
                rows.some((a) => a.goalId === goalId && a.scheduledOn === d),
              );
              if (!remove && month === plan.month)
                rows.push(...dates.map((d) => ({ ...draft, scheduledOn: d })));
              return plan.goals
                .filter(
                  (g) =>
                    (plan.month === data.month && g.id === editing?.goalId) ||
                    (!remove && month === plan.month && g.id === goalId),
                )
                .map((g) => (
                  <div key={plan.month + g.id}>
                    <b>
                      {g.name} · {label(plan.month)}
                    </b>
                    <Totals rows={rows} goal={g} />
                    {!remove && g.id === goalId && duplicates.length > 0 && (
                      <small className="shortage">
                        Đã có cùng mục tiêu vào{" "}
                        {duplicates.map(label).join(", ")}. Lưu sẽ xếp thêm
                        buổi.
                      </small>
                    )}
                  </div>
                ));
            })}
          </div>
        )}
        {error && <p role="alert">{error}</p>}
        <button className="primary" disabled={!ready}>
          {saving
            ? "Đang lưu…"
            : remove
              ? "Xác nhận gỡ"
              : editing
                ? "Lưu thay đổi"
                : "Xếp buổi"}
        </button>
        {editing && (
          <div className="edit-buttons">
            <button
              type="button"
              onClick={() => (remove ? deleting(false) : cancel())}
            >
              Hủy
            </button>
            {!remove && (
              <button type="button" onClick={() => deleting(true)}>
                Gỡ khỏi lịch
              </button>
            )}
          </div>
        )}
      </fieldset>
    </form>
  );
}

function Target({
  goal,
  month,
  saving,
  busy,
  saved,
}: {
  goal: Goal;
  month: string;
  saving: boolean;
  busy: (value: boolean) => void;
  saved: () => void;
}) {
  const [open, show] = useState(false);
  const [error, fail] = useState(false);
  if (!open)
    return (
      <button
        className="target-edit"
        disabled={saving}
        onClick={() => show(true)}
      >
        {goal.targetSessions ? "Sửa chỉ tiêu" : "Đặt chỉ tiêu"}
      </button>
    );
  return (
    <form
      className="target-form"
      onSubmit={async (e) => {
        e.preventDefault();
        const value = new FormData(e.currentTarget).get("target");
        busy(true);
        fail(false);
        try {
          const res = await fetch(api + "/targets/" + goal.id, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              month,
              targetSessions: value ? Number(value) : null,
            }),
            signal: AbortSignal.timeout(10000),
          });
          if (res.ok) saved();
          else fail(true);
        } catch {
          fail(true);
        } finally {
          busy(false);
        }
      }}
    >
      <fieldset disabled={saving}>
        <label>
          Số buổi tháng {label(month)}
          <input
            name="target"
            type="number"
            min="1"
            max="2147483647"
            defaultValue={goal.targetSessions ?? ""}
            placeholder="Để trống để bỏ chỉ tiêu"
          />
        </label>
        <div>
          <button className="action">Lưu chỉ tiêu</button>{" "}
          <button
            type="button"
            onClick={() => {
              show(false);
              fail(false);
            }}
          >
            Hủy
          </button>
        </div>
        {error && (
          <p role="alert">Chưa lưu được. Hãy kiểm tra lịch và thử lại.</p>
        )}
      </fieldset>
    </form>
  );
}
