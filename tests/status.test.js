const test = require("node:test");
const assert = require("node:assert/strict");
const Status = require("../js/status.js");
const SEED = require("../js/data.js");

const today = new Date(2027, 0, 1);
const HISTORY = [5, 6, 7, 8, 9, 10, 11, 12, 13, 14]; // usual: day 6 to day 12

function make(events, extra = {}) {
  return {
    stage: "applied", replyDays: HISTORY, ...extra,
    events: Object.entries(events).map(([type, daysAgo]) => ({ type, on: Status.addDays(today, -daysAgo) })),
  };
}
const kind = (app) => Status.describe(app, today).step.kind;

test("usual reply range comes from past replies", () => {
  assert.deepEqual(Status.usualReply(HISTORY), { from: 6, to: 12 });
});

test("fewer than 5 past replies gives no estimate", () => {
  assert.equal(Status.usualReply([3, 9, 12, 20]), null);
});

test("on the last usual day you still wait; the next day you follow up", () => {
  assert.equal(kind(make({ applied: 12 })), "wait");
  assert.equal(kind(make({ applied: 13 })), "followUp");
});

test("the wait date is the first day a follow-up makes sense", () => {
  const { step } = Status.describe(make({ applied: 10 }), today);
  assert.equal(Status.daysBetween(today, step.date), 3);
  assert.equal(Status.describe(make({ applied: 10 }), step.date).step.kind, "followUp");
});

test("with no estimate, the general 14-day wait applies", () => {
  assert.equal(kind(make({ applied: 14 }, { replyDays: [9] })), "wait");
  assert.equal(kind(make({ applied: 15 }, { replyDays: [9] })), "followUp");
});

test("a follow-up is never suggested twice", () => {
  assert.equal(kind(make({ applied: 30, followUp: 6 })), "waitAfterFollowUp");
  assert.equal(kind(make({ applied: 30, followUp: 7 })), "moveOn");
});

test("a job closed for a week with no decision suggests moving on", () => {
  assert.equal(kind(make({ applied: 30, jobClosed: 7 })), "moveOn");
  assert.equal(kind(make({ applied: 30, jobClosed: 6 })), "followUp");
});

test("a real decision always wins over timing rules", () => {
  assert.equal(kind(make({ applied: 60, interview: 1 }, { stage: "interviewing" })), "interview");
  assert.equal(kind(make({ applied: 60, declined: 1 }, { stage: "declined" })), "none");
});

test("outside applications never claim to know activity", () => {
  const info = Status.describe(make({ applied: 60 }, { external: true }), today);
  assert.equal(info.step.kind, "external");
  assert.equal(info.usual, null);
});

test("day counts survive a clock change", () => {
  assert.equal(Status.daysBetween(new Date(2027, 2, 13), new Date(2027, 2, 15)), 2);
});

test("seed data is consistent", () => {
  const ids = new Set(SEED.map((a) => a.id));
  assert.equal(ids.size, SEED.length);
  for (const app of SEED.filter((a) => a.stage !== "saved")) {
    const applied = app.events.find((e) => e.type === "applied").daysAgo;
    assert.ok(app.events.every((e) => e.daysAgo <= applied), `${app.id}: nothing happens before applying`);
    assert.ok(app.replyDays.length <= app.pastApplicants, `${app.id}: replies cannot exceed applicants`);
  }
});
