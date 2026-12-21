import { useState, useEffect } from "react";
export type Goal = {
  id: string;
  name: string;
  targetSessions: number | null;
  archived: boolean;
  category: string | null;
};
export type Activity = {
  id: string;
  goalId: string;
  scheduledOn: string;
  commitment: string;
  checkedAt: string | null;
};
export type Month = {
  goals: Goal[];
  activities: Activity[];
  month: string;
  today: string;
};
export const api = "/api/activities";
export const label = (date: string) => date.split("-").reverse().join("/");
export const level = (value: string) =>
  value === "committed" ? "Cam kết" : "Linh hoạt";

export function useMonth(month: string, enabled = true) {
  const [data, setData] = useState<Month>();
  const [failed, setFailed] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    async function read() {
      try {
        const res = await fetch(api + (month ? "?month=" + month : ""), {
          cache: "no-store",
          signal: AbortSignal.any([
            controller.signal,
            AbortSignal.timeout(10000),
          ]),
        });
        if (!res.ok) throw Error();
        const plan: Month = await res.json();
        if (!controller.signal.aborted) {
          setFailed(false);
          setData(plan);
        }
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }
    void read();
    return () => controller.abort();
  }, [attempt, month, enabled]);
  const loading = failed ? (
    <button
      type="button"
      className="action"
      onClick={() => {
        setFailed(false);
        retry((a) => a + 1);
      }}
    >
      Thử tải lại lịch
    </button>
  ) : (
    <p role="status">Đang tải lịch…</p>
  );
  function update(saved: Activity) {
    setData(
      (current) =>
        current && {
          ...current,
          activities: current.activities.map((row) =>
            row.id === saved.id ? saved : row,
          ),
        },
    );
  }
  useEffect(() => {
    if (!enabled || !data?.today) return;
    const midnight = Date.parse(data.today + "T00:00:00+07:00") + 86400000;
    const delay = midnight - Date.now();
    if (delay <= 0) return;
    const timer = setTimeout(() => retry((n) => n + 1), delay + 500);
    return () => clearTimeout(timer);
  }, [data?.today, enabled]);
  return {
    update,
    data:
      !failed && data?.month === (month || data?.today.slice(0, 7))
        ? data
        : undefined,
    loading,
  };
}

export function CompletionButton({
  activity,
  update,
  late = false,
}: {
  activity: Activity;
  update: (value: Activity) => void;
  late?: boolean;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  async function submit() {
    const { id, goalId, scheduledOn, commitment, checkedAt } = activity;
    setSaving(true);
    setError("");
    try {
      const response = await fetch(api + "/" + id + "/completion", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goalId,
          scheduledOn,
          commitment,
          completed: !checkedAt,
        }),
        signal: AbortSignal.timeout(10000),
      });
      if (response.status === 404 || response.status === 409) {
        setError("Lịch đã thay đổi. Hãy tải lại trang.");
        return;
      }
      if (!response.ok) throw Error();
      update(await response.json());
    } catch {
      setError("Chưa xác nhận lưu. Hãy thử lại.");
    } finally {
      setSaving(false);
    }
  }
  return (
    <div className="check-control">
      <button
        className={activity.checkedAt ? "action" : "primary"}
        disabled={saving}
        onClick={submit}
      >
        {saving
          ? "Đang lưu…"
          : activity.checkedAt
            ? "Hoàn tác"
            : late
              ? "Ghi nhận muộn"
              : "Hoàn thành"}
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
