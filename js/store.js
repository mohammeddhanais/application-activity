// Stands in for the server. load() fakes a network call, and the student's own
// actions are kept apart from the seed data, so Reset only has to clear them.

const Store = (() => {
  const KEY = "application-activity-actions";
  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const today = startOfDay(new Date());

  let actions = read();

  // Seed dates move with the calendar, so actions saved on another day would no
  // longer line up with them. Those are dropped.
  function read() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved && saved.day === today.toDateString()) return saved.byId;
    } catch { /* storage blocked or unreadable: start clean */ }
    return {};
  }

  function write() {
    try {
      localStorage.setItem(KEY, JSON.stringify({ day: today.toDateString(), byId: actions }));
    } catch { /* still works for this visit */ }
  }

  function hydrate(seed) {
    const mine = actions[seed.id] || {};
    const events = seed.events.map((e) => ({ type: e.type, on: Status.addDays(today, -e.daysAgo) }));
    if (mine.followUp) events.push({ type: "followUp", on: today, text: mine.followUp });
    return {
      ...seed,
      events,
      closesOn: seed.closesInDays ? Status.addDays(today, seed.closesInDays) : null,
      movedOn: Boolean(mine.movedOn),
      reminder: Boolean(mine.reminder),
    };
  }

  function load(mode) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (mode === "error") reject(new Error("Simulated network error"));
        else resolve(mode === "empty" ? [] : list());
      }, 450);
    });
  }

  const list = () => SEED.map(hydrate);

  function act(id, change) {
    actions = { ...actions, [id]: { ...actions[id], ...change } };
    write();
  }

  function reset() {
    actions = {};
    try { localStorage.removeItem(KEY); } catch { /* nothing to clear */ }
  }

  return { load, list, act, reset, today };
})();
