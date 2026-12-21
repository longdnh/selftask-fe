import { useRef, useState, type FormEvent } from "react";
import { save, type Category, type Goal } from "./goals-api";

type Props = {
  categories: Category[];
  goal?: Goal;
  ready?: boolean;
  onSaving?: (saving: boolean) => void;
  onSaved: (goal: Goal) => void;
};

export function GoalForm({
  categories,
  goal,
  ready = true,
  onSaving,
  onSaved,
}: Props) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const pending = useRef<{ draft: string; id: string } | null>(null);
  const fixedUnit = Boolean(goal?.unit && goal.currentValue !== null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || saving) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const text = (key: string) => String(fields.get(key) ?? "").trim() || null;
    const numeric = (key: string) =>
      text(key) === null ? null : Number(text(key));
    const data = {
      name: text("name"),
      categoryId: text("categoryId"),
      deadline: text("deadline"),
      targetSessions: numeric("targetSessions"),
      targetValue: numeric("targetValue"),
      unit: text("unit"),
    };
    setNotice("");
    if (!data.name) {
      setError("Nhập tên mục tiêu để tiếp tục.");
      form.querySelector("input")?.focus();
      return;
    }
    setError("");
    setSaving(true);
    onSaving?.(true);
    try {
      if (goal) {
        const changes = Object.fromEntries(
          Object.entries(data).filter(
            ([key, value]) => goal[key as keyof Goal] !== value,
          ),
        );
        if (!Object.keys(changes).length) {
          setError("Chưa có thay đổi để lưu.");
          return;
        }
        onSaved(await save<Goal>("/api/goals/" + goal.id, "PATCH", changes));
      } else {
        const input = Object.fromEntries(
          Object.entries({
            ...data,
            currentValue: numeric("currentValue"),
          }).filter(([, value]) => value !== null),
        );
        const draft = JSON.stringify(input);
        if (pending.current?.draft !== draft)
          pending.current = { draft, id: crypto.randomUUID() };
        const created = await save<Goal>("/api/goals", "POST", {
          ...input,
          id: pending.current.id,
        });
        pending.current = null;
        form.reset();
        onSaved(created);
        setNotice("Đã thêm mục tiêu.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể lưu mục tiêu.");
    } finally {
      setSaving(false);
      onSaving?.(false);
    }
  }

  return (
    <form
      className={goal ? "editor edit-form" : "panel editor"}
      onSubmit={submit}
      onChange={() => {
        setNotice("");
        setError("");
      }}
    >
      {!goal && <h2>Mục tiêu mới</h2>}
      <fieldset disabled={saving}>
        <label>
          Tên mục tiêu
          <input
            name="name"
            defaultValue={goal?.name}
            placeholder="Ví dụ: IELTS 7.0"
            required
            maxLength={120}
            autoComplete="off"
          />
        </label>
        <label>
          Nhóm
          <select name="categoryId" defaultValue={goal?.categoryId ?? ""}>
            <option value="">Chưa phân nhóm</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <details
          open={!!goal}
          onInvalidCapture={(e) => {
            e.currentTarget.open = true;
          }}
        >
          <summary>
            Chỉ tiêu và thời hạn <small>Tùy chọn</small>
          </summary>
          <label>
            Số buổi tháng này
            <input
              name="targetSessions"
              type="number"
              defaultValue={goal?.targetSessions ?? ""}
              min="1"
              max="2147483647"
            />
          </label>
          <div className={goal ? "" : "pair"}>
            {!goal && (
              <label>
                Hiện tại
                <input name="currentValue" type="number" step="any" />
              </label>
            )}
            <label>
              Đích cần đạt
              <input
                name="targetValue"
                type="number"
                defaultValue={goal?.targetValue ?? ""}
                step="any"
              />
            </label>
          </div>
          <label>
            Đơn vị
            <input
              name="unit"
              readOnly={fixedUnit}
              defaultValue={goal?.unit ?? ""}
              maxLength={30}
              placeholder="điểm, km…"
            />
            {fixedUnit && (
              <small>Đã có kết quả nên đơn vị được giữ cố định.</small>
            )}
          </label>
          <label>
            Hạn hoàn thành
            <input
              name="deadline"
              type="date"
              defaultValue={goal?.deadline ?? ""}
              max="9999-12-31"
            />
          </label>
        </details>
        {error && <p role="alert">{error}</p>}
        <button className="primary" disabled={!ready} type="submit">
          {!goal && <span aria-hidden>＋</span>}
          {saving ? "Đang lưu…" : goal ? "Lưu thay đổi" : "Thêm mục tiêu"}
        </button>
      </fieldset>
      <p role="status">{notice}</p>
    </form>
  );
}
