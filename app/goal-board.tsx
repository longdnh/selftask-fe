"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";

type Category = { id: string; name: string };
type Goal = {
  id: string;
  name: string;
  categoryId: string | null;
  targetSessions: number | null;
  currentValue: number | null;
  targetValue: number | null;
  unit: string | null;
  deadline: string | null;
};

async function load<T>(path: string, signal: AbortSignal): Promise<T[]> {
  const response = await fetch(path, { cache: "no-store", signal });
  if (!response.ok) throw new Error("Không tải được dữ liệu");
  return response.json();
}

function GoalCard({ goal, category }: { goal: Goal; category?: Category }) {
  const number = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 12 });
  const result = (n: number) =>
    [number.format(n), goal.unit].filter(Boolean).join(" ");
  const group = category?.name ?? "Chưa phân nhóm";
  return (
    <li className="panel goal">
      <div className="group" data-group={group}>
        {group}
      </div>
      <h3>{goal.name}</h3>
      <div className="facts">
        {goal.targetSessions !== null && (
          <span>Chỉ tiêu {goal.targetSessions} buổi tháng này</span>
        )}
        {goal.currentValue !== null && (
          <span>Hiện tại {result(goal.currentValue)}</span>
        )}
        {goal.targetValue !== null && (
          <span>Đích {result(goal.targetValue)}</span>
        )}
        {goal.deadline && (
          <span>Hạn {goal.deadline.split("-").reverse().join("/")}</span>
        )}
      </div>
    </li>
  );
}

export function GoalBoard() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [filter, setFilter] = useState("");
  const [status, setStatus] = useState<"loading" | "error" | "ready">(
    "loading",
  );
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const pending = useRef<{ draft: string; id: string } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const signal = AbortSignal.any([
      controller.signal,
      AbortSignal.timeout(10000),
    ]);
    Promise.all([
      load<Goal>("/api/goals", signal),
      load<Category>("/api/categories", signal),
    ])
      .then(([items, groups]) => {
        if (signal.aborted) return;
        setGoals(items);
        setCategories(groups);
        setStatus("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("error");
      });
    return () => controller.abort();
  }, [attempt]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || status !== "ready") return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const text = (key: string) =>
      String(fields.get(key) ?? "").trim() || undefined;
    const numeric = (key: string) =>
      text(key) === undefined ? undefined : Number(text(key));
    const data = {
      name: text("name"),
      categoryId: text("categoryId"),
      deadline: text("deadline"),
      targetSessions: numeric("targetSessions"),
      currentValue: numeric("currentValue"),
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
    try {
      const draft = JSON.stringify(data);
      if (pending.current?.draft !== draft)
        pending.current = { draft, id: crypto.randomUUID() };
      const response = await fetch("/api/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, id: pending.current.id }),
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) {
        setError(
          response.status === 400
            ? "Kiểm tra lại các thông tin đã nhập."
            : "Chưa thể xác nhận lưu mục tiêu. Hãy thử lại.",
        );
        return;
      }
      const created: Goal = await response.json();
      setGoals((items) => [
        created,
        ...items.filter((item) => item.id !== created.id),
      ]);
      setFilter("");
      pending.current = null;
      form.reset();
      setNotice("Đã thêm mục tiêu.");
    } catch {
      setError("Chưa thể xác nhận lưu mục tiêu. Kiểm tra kết nối rồi thử lại.");
    } finally {
      setSaving(false);
    }
  }

  const visible = goals.filter((goal) => !filter || goal.categoryId === filter);
  return (
    <div className="board">
      <section className="collection" aria-label="Danh sách mục tiêu">
        <div className="filters" role="group" aria-label="Lọc theo nhóm">
          {[{ id: "", name: "Tất cả" }, ...categories].map((c) => (
            <button
              key={c.id}
              aria-pressed={filter === c.id}
              onClick={() => setFilter(c.id)}
            >
              {c.name}
              <span>
                {c.id
                  ? goals.filter((g) => g.categoryId === c.id).length
                  : goals.length}
              </span>
            </button>
          ))}
        </div>
        {status === "loading" ? (
          <p role="status">Đang tải mục tiêu…</p>
        ) : status === "error" ? (
          <div className="panel empty">
            <h2>Chưa tải được mục tiêu</h2>
            <p>Kiểm tra kết nối tới máy chủ Selftask.</p>
            <button
              className="primary"
              onClick={() => {
                setStatus("loading");
                setAttempt((a) => a + 1);
              }}
            >
              Thử lại
            </button>
          </div>
        ) : visible.length === 0 ? (
          <div className="panel empty">
            <Image src="/summit.svg" width={310} height={160} alt="" />
            <h2>
              {filter ? "Nhóm này chưa có mục tiêu" : "Bắt đầu từ một mục tiêu"}
            </h2>
            <p>
              {filter
                ? "Chọn nhóm khác hoặc tạo thêm mục tiêu."
                : "Chỉ cần một cái tên. Bạn có thể đặt thêm chỉ tiêu khi đã sẵn sàng."}
            </p>
          </div>
        ) : (
          <ul>
            {visible.map((g) => (
              <GoalCard
                key={g.id}
                goal={g}
                category={categories.find((c) => c.id === g.categoryId)}
              />
            ))}
          </ul>
        )}
      </section>
      <form
        className="panel editor"
        onSubmit={submit}
        onChange={() => {
          setNotice("");
          setError("");
        }}
      >
        <h2>Mục tiêu mới</h2>
        <fieldset disabled={saving}>
          <label>
            Tên mục tiêu
            <input
              name="name"
              placeholder="Ví dụ: IELTS 7.0"
              required
              maxLength={120}
              autoComplete="off"
            />
          </label>
          <label>
            Nhóm
            <select name="categoryId" defaultValue="">
              <option value="">Chưa phân nhóm</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <details
            onInvalidCapture={(event) => {
              event.currentTarget.open = true;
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
                min="1"
                max="2147483647"
              />
            </label>
            <div className="pair">
              <label>
                Hiện tại
                <input name="currentValue" type="number" step="any" />
              </label>
              <label>
                Đích cần đạt
                <input name="targetValue" type="number" step="any" />
              </label>
            </div>
            <label>
              Đơn vị
              <input name="unit" maxLength={30} placeholder="điểm, km…" />
            </label>
            <label>
              Hạn hoàn thành
              <input name="deadline" type="date" max="9999-12-31" />
            </label>
          </details>
          {error && <p role="alert">{error}</p>}
          <button
            className="primary"
            disabled={status !== "ready"}
            type="submit"
          >
            <span aria-hidden>＋</span>
            {saving ? "Đang lưu…" : "Thêm mục tiêu"}
          </button>
        </fieldset>
        <p role="status">{notice}</p>
      </form>
    </div>
  );
}
