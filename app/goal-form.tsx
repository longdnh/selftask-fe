import { useRef, useState, type FormEvent } from "react";
import { save, type Category, type Goal } from "./goals-api";

type Props = {
  categories: Category[];
  goal?: Goal;
  onSaving?: (saving: boolean) => void;
  onSaved: (goal: Goal) => void;
};

export function GoalForm({ categories, goal, onSaving, onSaved }: Props) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef<{ draft: string; id: string } | null>(null);
  const fixedUnit = Boolean(goal?.unit && goal.currentValue !== null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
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
      className="editor edit-form"
      onSubmit={submit}
      onChange={() => {
        setError("");
      }}
    >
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
            Số buổi và thời hạn <small>Tùy chọn</small>
          </summary>
          <label>
            Số buổi muốn làm tháng này
            <input
              name="targetSessions"
              type="number"
              defaultValue={goal?.targetSessions ?? ""}
              min="1"
              max="2147483647"
            />
          </label>
          <p className="form-help">
            Chưa biết đặt bao nhiêu? Cứ để trống và theo dõi hai tuần. Nếu duy
            trì được 2 buổi mỗi tuần, bạn có thể thử 8 buổi cho tháng sau.
          </p>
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
        <details
          open={!!goal && (goal.targetValue !== null || !!goal.unit)}
          onInvalidCapture={(e) => {
            e.currentTarget.open = true;
          }}
        >
          <summary>
            Kết quả đo được <small>Tùy chọn</small>
          </summary>
          <p className="form-help">
            Ví dụ, bạn muốn đạt IELTS 7.0 nhưng chưa thi thử. Bạn có thể chỉ
            nhập 7 ở ô mong muốn. Số buổi được tính riêng.
          </p>
          <div className={goal ? "" : "pair"}>
            {!goal && (
              <label>
                Kết quả hiện tại
                <input
                  placeholder="Chưa đo"
                  name="currentValue"
                  type="number"
                  step="any"
                />
              </label>
            )}
            <label>
              Kết quả mong muốn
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
        </details>
        {error && <p role="alert">{error}</p>}
        <button className="primary" type="submit">
          {!goal && <span aria-hidden>＋</span>}
          {saving ? "Đang lưu…" : goal ? "Lưu thay đổi" : "Thêm mục tiêu"}
        </button>
      </fieldset>
    </form>
  );
}
