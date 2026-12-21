"use client";
import { useState } from "react";
import Link from "next/link";
import { useMonth, label } from "../activities";
import { report } from "./report";

export default function Insights() {
  const [requested, setMonth] = useState("");
  const { data, loading } = useMonth(requested);
  if (!data) return loading;
  const { totals, groups, attention } = report(data);
  const { month } = data;
  function shift(n: number) {
    const date = new Date(month + "-01T00:00:00Z");
    date.setUTCMonth(date.getUTCMonth() + n);
    setMonth(date.toISOString().slice(0, 7));
  }
  return (
    <>
      <div className="report-nav">
        <button
          className="action"
          aria-label="Tháng trước"
          disabled={month === "1000-01"}
          onClick={() => shift(-1)}
        >
          ‹
        </button>
        <h2>Tháng {label(month)}</h2>
        <button
          className="action"
          aria-label="Tháng sau"
          disabled={month === "9999-12"}
          onClick={() => shift(1)}
        >
          ›
        </button>
        <button className="action" onClick={() => setMonth("")}>
          Tháng này
        </button>
      </div>
      <div className="report-metrics">
        <section className="panel">
          <h3>Giữ cam kết</h3>
          <strong>
            {totals.percent === null ? "—" : totals.percent + "%"}
          </strong>
          <p>
            {totals.due
              ? totals.kept + "/" + totals.due + " cam kết đến hạn"
              : "Chưa có cam kết đến hạn"}
          </p>
        </section>
        <section className="panel">
          <h3>Buổi hoàn thành</h3>
          <strong>{totals.done}</strong>
          <p>Đã xếp {totals.planned} buổi trong tháng</p>
        </section>
        <section className="panel">
          <h3>Ngày có hoạt động</h3>
          <strong>{totals.days}</strong>
          <p>Mỗi ngày chỉ tính một lần</p>
        </section>
      </div>
      <p className="cutoff">
        Tỷ lệ cam kết chỉ tính những ngày đã kết thúc theo giờ Việt Nam. Buổi
        hoàn thành hôm nay được cộng ngay vào tiến độ.
      </p>
      {attention.length > 0 && (
        <aside className="attention">
          <b>Chưa hoàn thành buổi nào</b>
          <p>{attention.map((g) => g.name).join(" · ")}</p>
        </aside>
      )}
      <div className="report-nav">
        <h2>Phân bổ theo mục tiêu</h2>
        <Link
          className="action"
          href={
            month === data.today.slice(0, 7)
              ? "/planner"
              : "/planner?month=" + month
          }
        >
          Mở lịch tháng
        </Link>
      </div>
      {!totals.planned && (
        <p className="cutoff">Tháng này chưa có buổi nào được xếp.</p>
      )}
      {groups.map((group) => (
        <section className="panel breakdown" key={group.category ?? ""}>
          <div className="group-title">
            <h3>{group.category ?? "Chưa phân nhóm"}</h3>
            <span>
              {group.done} buổi · {group.days} ngày
            </span>
          </div>
          {group.members.map((g) => (
            <div className="goal-line" key={g.id}>
              <div>
                <strong>
                  {g.name}
                  {g.archived ? " (đã lưu trữ)" : ""}
                </strong>
                <p>
                  {g.days} ngày · Đã xếp {g.planned} buổi
                  {g.due ? " · Giữ " + g.kept + "/" + g.due + " cam kết" : ""}
                </p>
              </div>
              <div>
                <b>
                  Đã làm {g.done}
                  {g.targetSessions ? "/" + g.targetSessions : ""} buổi
                </b>
                {g.targetSessions ? (
                  <div className="track">
                    <div
                      style={{
                        width:
                          Math.min(100, (g.done / g.targetSessions) * 100) +
                          "%",
                      }}
                    />
                  </div>
                ) : (
                  <p>Chưa đặt chỉ tiêu</p>
                )}
              </div>
            </div>
          ))}
        </section>
      ))}
    </>
  );
}
