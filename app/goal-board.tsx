"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useMonth } from "./activities";
import { TodayPanel } from "./today-panel";
import { GoalDialog, type Action, type Selection } from "./goal-dialog";
import { load, formatValue, type Category, type Goal } from "./goals-api";

function GoalCard({
  goal,
  completed,
  category,
  archived,
  open,
}: {
  goal: Goal;
  completed?: number;
  category?: Category;
  archived: boolean;
  open: (action: Action) => void;
}) {
  const result = (n: number) => formatValue(n, goal.unit);
  const group = category?.name ?? "Chưa phân nhóm";
  return (
    <li className="panel goal">
      <div className="group" data-group={group}>
        {group}
      </div>
      <h3>{goal.name}</h3>
      <div className="facts">
        {completed !== undefined ? (
          <span>
            Tháng này đã làm {completed}
            {goal.targetSessions !== null ? "/" + goal.targetSessions : ""} buổi
          </span>
        ) : (
          goal.targetSessions !== null && (
            <span>Chỉ tiêu {goal.targetSessions} buổi tháng này</span>
          )
        )}
        {goal.currentValue !== null && (
          <span>Gần nhất {result(goal.currentValue)}</span>
        )}
        {goal.targetValue !== null && (
          <span>Muốn đạt {result(goal.targetValue)}</span>
        )}
        {goal.deadline && (
          <span>Hạn {goal.deadline.split("-").reverse().join("/")}</span>
        )}
      </div>
      <div className="card-actions" role="group" aria-label={goal.name}>
        <button className="action" onClick={() => open("progress")}>
          {archived ? "Lịch sử kết quả" : "Kết quả"}
        </button>
        {!archived && <button onClick={() => open("edit")}>Chỉnh sửa</button>}
        <button onClick={() => open(archived ? "restore" : "archive")}>
          {archived ? "Khôi phục" : "Lưu trữ"}
        </button>
      </div>
    </li>
  );
}

export function GoalBoard() {
  const calendar = useMonth("");
  const [goals, setGoals] = useState<Goal[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [filter, setFilter] = useState("");
  const [status, setStatus] = useState<"loading" | "error" | "ready">(
    "loading",
  );
  const [attempt, setAttempt] = useState(0);
  const [archivedGoals, setArchivedGoals] = useState<Goal[]>([]);
  const [archived, setArchived] = useState(false);
  const [dialog, setDialog] = useState<Selection | null>(null);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const signal = AbortSignal.any([
      controller.signal,
      AbortSignal.timeout(10000),
    ]);
    Promise.all([
      load<Goal>("/api/goals", signal),
      load<Category>("/api/categories", signal),
      load<Goal>("/api/goals/archived", signal),
    ])
      .then(([items, groups, stored]) => {
        if (signal.aborted) return;
        setGoals(items);
        setArchivedGoals(stored);
        setCategories(groups);
        setStatus("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("error");
      });
    return () => controller.abort();
  }, [attempt]);

  function onSaved(updated: Goal) {
    const action = dialog?.action;
    if (action === "create") {
      setGoals((items) => [
        updated,
        ...items.filter((item) => item.id !== updated.id),
      ]);
      setArchived(false);
      setFilter("");
      setFeedback("Đã thêm mục tiêu.");
    } else if (action === "archive" || action === "restore") {
      const [remove, add] =
        action === "archive"
          ? [setGoals, setArchivedGoals]
          : [setArchivedGoals, setGoals];
      remove((items) => items.filter((item) => item.id !== updated.id));
      add((items) => [
        updated,
        ...items.filter((item) => item.id !== updated.id),
      ]);
      setFeedback(
        action === "archive"
          ? "Đã lưu trữ mục tiêu."
          : "Đã khôi phục mục tiêu.",
      );
    } else {
      setGoals((items) =>
        items.map((item) => (item.id === updated.id ? updated : item)),
      );
      if (filter && updated.categoryId !== filter) setFilter("");
      setFeedback(
        action === "progress" ? "Đã ghi kết quả." : "Đã lưu thay đổi.",
      );
    }
    setDialog(null);
  }

  const items = archived ? archivedGoals : goals;
  const visible = items.filter((goal) => !filter || goal.categoryId === filter);
  return (
    <>
      <div className="home-heading">
        <h1>Mục tiêu của mình</h1>
        <button
          className="primary"
          aria-haspopup="dialog"
          disabled={status !== "ready"}
          onClick={() => {
            setFeedback("");
            setDialog({ action: "create" });
          }}
        >
          <span aria-hidden>＋</span>Thêm mục tiêu
        </button>
      </div>
      <div className="board home-board">
        <section className="collection" aria-label="Danh sách mục tiêu">
          <div
            className="switcher"
            role="group"
            aria-label="Trạng thái mục tiêu"
          >
            {[false, true].map((stored) => (
              <button
                key={String(stored)}
                aria-pressed={stored === archived}
                onClick={() => {
                  setArchived(stored);
                  setFilter("");
                  setFeedback("");
                }}
              >
                {stored ? "Đã lưu trữ" : "Đang theo dõi"}
              </button>
            ))}
          </div>
          <p role="status" className="feedback">
            {feedback}
          </p>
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
                    ? items.filter((g) => g.categoryId === c.id).length
                    : items.length}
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
                {filter
                  ? "Nhóm này chưa có mục tiêu"
                  : archived
                    ? "Chưa có mục tiêu lưu trữ"
                    : "Bắt đầu từ một mục tiêu"}
              </h2>
              <p>
                {filter
                  ? "Chọn nhóm khác hoặc tạo thêm mục tiêu."
                  : archived
                    ? "Mục tiêu đã lưu trữ sẽ xuất hiện tại đây."
                    : "Chỉ cần một cái tên. Bạn có thể đặt thêm chỉ tiêu khi đã sẵn sàng."}
              </p>
            </div>
          ) : (
            <ul>
              {visible.map((g) => (
                <GoalCard
                  key={g.id}
                  goal={g}
                  completed={
                    calendar.data?.activities.filter(
                      (a) => a.goalId === g.id && a.checkedAt,
                    ).length
                  }
                  archived={archived}
                  open={(action) => {
                    setDialog({ goal: g, action });
                    setFeedback("");
                  }}
                  category={categories.find((c) => c.id === g.categoryId)}
                />
              ))}
            </ul>
          )}
        </section>
        <TodayPanel
          calendar={calendar}
          goals={goals}
          archivedGoals={archivedGoals}
        />
      </div>
      {dialog && (
        <GoalDialog
          {...dialog}
          archived={archived}
          categories={categories}
          onClose={() => setDialog(null)}
          onSaved={onSaved}
        />
      )}
    </>
  );
}
