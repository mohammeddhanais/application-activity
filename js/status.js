// The rules behind the Activity column. Pure functions: no page access and no
// hidden clock ("today" is always passed in), so tests can cover every case.

const Status = (() => {
  const MIN_HISTORY = 5;       // fewer past replies than this is not a pattern
  const DEFAULT_WAIT = 14;     // general wait, used when there is no pattern
  const AFTER_FOLLOW_UP = 7;   // one follow-up, then give them a week
  const AFTER_JOB_CLOSED = 7;  // a closed job with no news for a week is a signal

  const DAY = 24 * 60 * 60 * 1000;

  function addDays(date, days) {
    const next = new Date(date);
    next.setDate(next.getDate() + days);
    return next;
  }

  // Compares calendar days, so clock changes cannot make a day 23 or 25 hours.
  function daysBetween(from, to) {
    const utc = (d) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
    return Math.round((utc(to) - utc(from)) / DAY);
  }

  // Nearest-rank percentile: always returns a wait that really happened.
  function percentile(values, p) {
    const sorted = [...values].sort((a, b) => a - b);
    return sorted[Math.max(0, Math.ceil(p * sorted.length) - 1)];
  }

  // "Usual" means the middle of past replies: 2 in 10 were faster than
  // `from`, and 8 in 10 had arrived by `to`.
  function usualReply(replyDays) {
    if (!replyDays || replyDays.length < MIN_HISTORY) return null;
    return { from: percentile(replyDays, 0.2), to: percentile(replyDays, 0.8) };
  }

  const eventOf = (app, type) => app.events.find((e) => e.type === type);

  /**
   * Turns raw events into what a student needs to know.
   * fact: what happened.  tone: ok | act | done | none.  step: what to do next.
   */
  function describe(app, today) {
    if (app.stage === "saved") {
      return { fact: "Not applied yet", tone: "none", step: { kind: "apply", date: app.closesOn } };
    }

    const applied = eventOf(app, "applied");
    const opened = eventOf(app, "opened");
    const closed = eventOf(app, "jobClosed");
    const followUp = eventOf(app, "followUp");
    const day = daysBetween(applied.on, today);
    const usual = usualReply(app.replyDays);
    const base = { day, usual };

    if (app.stage === "declined") {
      return { ...base, fact: "The employer declined", tone: "done", step: { kind: "none" } };
    }
    if (app.stage === "hired") {
      return { ...base, fact: "You were selected", tone: "done", step: { kind: "none" } };
    }
    if (app.stage === "interviewing") {
      return { ...base, fact: "Moved to interviews", tone: "ok", step: { kind: "interview" } };
    }
    if (app.movedOn) {
      return { ...base, fact: "You stopped waiting", tone: "done", step: { kind: "movedOn" } };
    }
    if (app.external) {
      return { ...base, usual: null, fact: "Applied on company site", tone: "none", step: { kind: "external" } };
    }

    const seen = opened ? "Opened by the hiring team" : "Not opened yet";

    if (followUp) {
      const waited = daysBetween(followUp.on, today);
      if (waited < AFTER_FOLLOW_UP) {
        return {
          ...base, fact: "You followed up", tone: "ok",
          step: { kind: "waitAfterFollowUp", date: addDays(followUp.on, AFTER_FOLLOW_UP) },
        };
      }
      return { ...base, fact: "No reply to your follow-up", tone: "act", step: { kind: "moveOn", reason: "noReply" } };
    }

    if (closed && daysBetween(closed.on, today) >= AFTER_JOB_CLOSED) {
      return { ...base, fact: "Job closed, no decision", tone: "act", step: { kind: "moveOn", reason: "jobClosed" } };
    }

    const waitDays = usual ? usual.to : DEFAULT_WAIT;
    if (day > waitDays) {
      return { ...base, fact: seen, tone: "act", step: { kind: "followUp" } };
    }
    return { ...base, fact: seen, tone: "ok", step: { kind: "wait", date: addDays(applied.on, waitDays + 1) } };
  }

  function lastUpdated(app) {
    return app.events.reduce((latest, e) => (e.on > latest ? e.on : latest), app.events[0].on);
  }

  return { describe, usualReply, percentile, daysBetween, addDays, lastUpdated, eventOf, DEFAULT_WAIT };
})();

if (typeof module !== "undefined") module.exports = Status;
