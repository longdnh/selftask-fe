import test from "node:test";
import assert from "node:assert/strict";
import { report } from "../app/insights/report.ts";
const goals = [
  { id: "a", category: "A", targetSessions: 3 },
  { id: "b", category: "A" },
  { id: "c", category: null, targetSessions: 1 },
];
const session = (
  goalId,
  scheduledOn,
  commitment = "committed",
  checkedAt = "2027-01-01T02:00:00Z",
) => ({ goalId, scheduledOn, commitment, checkedAt });
const run = (activities, today = "2027-01-01") =>
  report({ goals, activities, today, month: today.slice(0, 7) });
test("counts each day once per goal, group and month independently of check time", () => {
  const a = session("a", "2027-01-01");
  const r = run([
    a,
    { ...a, commitment: "flexible" },
    session("b", "2027-01-01", "flexible"),
  ]);
  assert.deepEqual(r.totals, {
    days: 1,
    done: 3,
    planned: 3,
    kept: 0,
    due: 0,
    percent: null,
  });
  assert.equal(r.groups[0].members[0].days, 1);
  assert.equal(r.groups[0].days, 1);
  assert.deepEqual(
    r.attention.map((g) => g.id),
    ["c"],
  );
});
test("only closed days affect commitment, including a late check across New Year", () => {
  const rows = [
    session("a", "2026-12-31"),
    session("b", "2026-12-31", "committed", null),
    session("a", "2026-12-31", "flexible", null),
  ];
  const r = report({
    goals,
    activities: rows,
    today: "2027-01-01",
    month: "2026-12",
  });
  assert.equal(r.totals.percent, 50);
  assert.equal(r.totals.due, 2);
  assert.equal(r.totals.done, 1);
  assert.equal(r.groups[0].members[1].percent, 0);
  assert.equal(run([]).totals.percent, null);
});
test("flexible activity cannot change commitments or penalize future plans", () => {
  const r = run(
    [
      session("a", "2027-01-01", "flexible"),
      session("b", "2027-01-03", "committed", null),
    ],
    "2027-01-02",
  );
  assert.equal(r.totals.percent, null);
  assert.equal(r.totals.done, 1);
  assert.equal(r.groups[0].members[1].attention, false);
});
test("a flexible miss does not lower a perfect day, undo updates the report", () => {
  const kept = session("a", "2027-01-01");
  const skipped = session("b", "2027-01-01", "flexible", null);
  assert.equal(run([kept, skipped], "2027-01-02").totals.percent, 100);
  const undo = run([{ ...kept, checkedAt: null }, skipped], "2027-01-02");
  assert.equal(undo.totals.percent, 0);
  assert.equal(undo.totals.days, 0);
});
test("archived goals retain history without producing warnings", () => {
  const r = report({
    goals: [{ ...goals[0], archived: true }],
    today: "2027-01-02",
    month: "2027-01",
    activities: [session("a", "2027-01-01", "committed", null)],
  });
  assert.equal(r.totals.due, 1);
  assert.equal(r.groups[0].members.length, 1);
  assert.deepEqual(r.attention, []);
});
