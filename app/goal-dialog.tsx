import { useEffect, useRef, useState, type FormEvent } from "react";
import { GoalForm } from "./goal-form";
import {
  formatValue,
  load,
  save,
  type Goal,
  type Category,
  type Measurement,
} from "./goals-api";

export type Action = "edit" | "progress" | "archive" | "restore";
export type Selection =
  { action: "create"; goal?: undefined } | { goal: Goal; action: Action };
const titles = {
  create: "Mục tiêu mới",
  edit: "Chỉnh sửa mục tiêu",
  progress: "Kết quả",
  archive: "Lưu trữ mục tiêu?",
  restore: "Khôi phục mục tiêu?",
};

type Props = Selection & {
  archived: boolean;
  categories: Category[];
  onClose: () => void;
  onSaved: (goal: Goal) => void;
};

export function GoalDialog({
  goal,
  action,
  archived,
  categories,
  onClose,
  onSaved,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    el.querySelector<HTMLInputElement>('input[name="name"]')?.focus();
    return () => el.close();
  }, []);
  async function toggleArchive(goal: Goal) {
    setSaving(true);
    setError("");
    try {
      onSaved(
        await save<Goal>("/api/goals/" + goal.id, "PATCH", {
          archived: action === "archive",
        }),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể lưu thay đổi.");
    } finally {
      setSaving(false);
    }
  }
  return (
    <dialog
      className="panel goal-dialog"
      ref={dialog}
      aria-labelledby="dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!saving) onClose();
      }}
    >
      <div className="dialog-title">
        <h2 id="dialog-title">{titles[action]}</h2>
        <button aria-label="Đóng" disabled={saving} onClick={onClose}>
          ×
        </button>
      </div>
      {action === "edit" || action === "create" ? (
        <GoalForm
          onSaving={setSaving}
          goal={goal}
          categories={categories}
          onSaved={onSaved}
        />
      ) : action === "progress" ? (
        <Progress
          onSaving={setSaving}
          goal={goal}
          archived={archived}
          onSaved={onSaved}
        />
      ) : (
        <>
          <p>
            <strong>{goal.name}</strong>{" "}
            {archived
              ? "sẽ trở lại danh sách đang theo dõi."
              : "sẽ được chuyển vào danh sách đã lưu trữ. Mọi kết quả vẫn được giữ lại."}
          </p>
          {error && <p role="alert">{error}</p>}
          <div className="dialog-actions">
            <button disabled={saving} onClick={onClose}>
              Hủy
            </button>
            <button
              className="primary"
              disabled={saving}
              onClick={() => toggleArchive(goal)}
            >
              {archived ? "Khôi phục" : "Lưu trữ"}
            </button>
          </div>
        </>
      )}
    </dialog>
  );
}

const time = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  dateStyle: "short",
  timeStyle: "short",
});

function Progress({
  goal,
  archived,
  onSaved,
  onSaving,
}: Pick<Props, "archived" | "onSaved"> & {
  goal: Goal;
  onSaving: (saving: boolean) => void;
}) {
  const url = "/api/goals/" + goal.id + "/progress";
  const [records, setRecords] = useState<Measurement[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const pending = useRef<{ value: number; id: string } | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    load<Measurement>(
      url,
      AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]),
    )
      .then((list) => {
        if (!controller.signal.aborted) setRecords(list);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [url, attempt]);

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const value = Number(new FormData(event.currentTarget).get("value"));
    setSaving(true);
    onSaving(true);
    setError("");
    try {
      if (pending.current?.value !== value)
        pending.current = { value, id: crypto.randomUUID() };
      const added = await save<Measurement>(url, "POST", pending.current);
      onSaved({ ...goal, currentValue: added.value });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể lưu kết quả.");
    } finally {
      onSaving(false);
      setSaving(false);
    }
  }

  return (
    <>
      <p className="metric-intro">
        <strong>{goal.name}</strong>
        {goal.targetValue !== null && (
          <span>
            Kết quả mong muốn {formatValue(goal.targetValue, goal.unit)}
          </span>
        )}
      </p>
      {!archived && (
        <form onSubmit={add}>
          <fieldset disabled={saving}>
            <p className="form-help">
              Chỉ ghi khi có số đo mới, ví dụ điểm thi thử. Số buổi được tính
              khi bạn đánh dấu hoàn thành.
            </p>
            <label>
              Kết quả mới{goal.unit ? " (" + goal.unit + ")" : ""}
              <input
                required
                type="number"
                name="value"
                step="any"
                inputMode="decimal"
              />
            </label>
            {error && <p role="alert">{error}</p>}
            <button className="primary" type="submit">
              {saving ? "Đang lưu…" : "Ghi kết quả"}
            </button>
          </fieldset>
        </form>
      )}
      <h3>Lịch sử kết quả</h3>
      {failed ? (
        <button
          className="action"
          onClick={() => {
            setFailed(false);
            setAttempt((a) => a + 1);
          }}
        >
          Tải lại lịch sử
        </button>
      ) : !records ? (
        <p role="status">Đang tải…</p>
      ) : records.length === 0 ? (
        <p>Chưa ghi nhận kết quả.</p>
      ) : (
        <ol className="records">
          {records.map((r) => (
            <li key={r.id}>
              <time dateTime={r.measuredAt}>
                {time.format(new Date(r.measuredAt))}
              </time>
              <strong>{formatValue(r.value, goal.unit)}</strong>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
