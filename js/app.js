// Holds the page state and connects clicks to it.

(() => {
  const $ = (selector) => document.querySelector(selector);
  const main = $("#main");
  const panel = $("#panel");
  const STAGE_ORDER = Object.keys(Views.STAGES);

  const params = new URLSearchParams(location.search);
  const state = {
    apps: [], today: Store.today, mode: params.get("state") || "",
    tab: "all", query: "", filter: "any", sort: { key: "updated", dir: -1 },
    openId: null,
  };

  /* ---------- List ---------- */

  function visible() {
    const q = state.query.trim().toLowerCase();
    const byKey = {
      updated: (a, b) => Status.lastUpdated(a) - Status.lastUpdated(b),
      status: (a, b) => STAGE_ORDER.indexOf(a.stage) - STAGE_ORDER.indexOf(b.stage),
    }[state.sort.key];

    return state.apps.filter((app) => {
      if (state.tab !== "all" && app.stage !== state.tab) return false;
      if (q && !`${app.company} ${app.role}`.toLowerCase().includes(q)) return false;
      const opened = Status.eventOf(app, "opened");
      if (state.filter === "act") return Status.describe(app, state.today).tone === "act";
      if (state.filter === "opened") return Boolean(opened);
      if (state.filter === "unopened") return app.stage === "applied" && !app.external && !opened;
      return true;
    }).sort((a, b) => byKey(a, b) * state.sort.dir);
  }

  function renderRows() {
    const list = visible();
    $("#rows").innerHTML = list.length ? list.map((a) => Views.row(a, state.today)).join("") : Views.noMatches();
    $("#results").textContent = `Showing ${list.length} of ${state.apps.length}`;
  }

  function render() {
    if (!state.apps.length) { main.innerHTML = Views.empty(); return; }
    main.innerHTML = Views.page(state);
    renderRows();
  }

  // Re-rendering replaces the button that was pressed, so put focus back on it.
  function renderAndFocus(selector) {
    render();
    const target = $(selector);
    if (target) target.focus();
  }

  async function load() {
    main.innerHTML = Views.loading();
    const mode = state.mode;
    try {
      const apps = await Store.load(mode);
      if (mode !== state.mode) return; // a newer request replaced this one
      state.apps = apps;
      render();
    } catch {
      if (mode === state.mode) main.innerHTML = Views.error();
    }
  }

  function setMode(mode) {
    state.mode = mode;
    $("#demo-state").value = mode;
    try { history.replaceState(null, "", mode ? `?state=${mode}` : location.pathname); } catch { /* opened as a file */ }
    load();
  }

  main.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const { open, tab, sort, filterTo } = button.dataset;
    if (open) openPanel(open);
    else if (tab) { state.tab = tab; renderAndFocus(`[data-tab="${tab}"]`); }
    else if (sort) {
      state.sort = { key: sort, dir: state.sort.key === sort ? -state.sort.dir : 1 };
      renderAndFocus(`[data-sort="${sort}"]`);
    }
    else if (filterTo) { state.filter = filterTo; state.tab = "all"; state.query = ""; renderAndFocus("#filter"); }
    else if ("clear" in button.dataset) { Object.assign(state, { tab: "all", query: "", filter: "any" }); renderAndFocus("#query"); }
    else if ("retry" in button.dataset) setMode("");
  });
  main.addEventListener("input", (event) => {
    if (event.target.id === "query") { state.query = event.target.value; renderRows(); }
  });
  main.addEventListener("change", (event) => {
    if (event.target.id === "filter") { state.filter = event.target.value; renderAndFocus("#filter"); }
  });

  /* ---------- Detail panel ---------- */

  const current = () => state.apps.find((a) => a.id === state.openId);

  function showPanel(html) {
    panel.innerHTML = html;
    panel.scrollTop = 0;
    $("#panel-title").focus();
  }

  function openPanel(id) {
    state.openId = id;
    panel.innerHTML = Views.panel(current(), state.today);
    panel.showModal(); // the browser handles Escape, the backdrop and keeping focus inside
    $("#panel-title").focus();
  }

  function act(change, confirmation) {
    Store.act(state.openId, change);
    state.apps = Store.list();
    render();
    showPanel(Views.panel(current(), state.today));
    $(".confirm").textContent = confirmation; // set after render so screen readers announce it
  }

  panel.addEventListener("click", (event) => {
    if (event.target === panel) { panel.close(); return; } // backdrop
    const button = event.target.closest("[data-act]");
    if (!button) return;
    const app = current();
    ({
      close: () => panel.close(),
      back: () => showPanel(Views.panel(app, state.today)),
      compose: () => showPanel(Views.compose(app, state.today)),
      remind: () => act({ reminder: true }, "Reminder set."),
      unremind: () => act({ reminder: false }, "Reminder cancelled."),
      moveOn: () => act({ movedOn: true, reminder: false }, "You’ve stopped waiting on this one."),
      resume: () => act({ movedOn: false }, "You’re waiting on this one again."),
    })[button.dataset.act]();
  });

  panel.addEventListener("input", (event) => {
    if (event.target.id === "message") {
      const n = 600 - event.target.value.length;
      $("#left").textContent = `${n} character${n === 1 ? "" : "s"} left`;
      event.target.setCustomValidity(event.target.value.trim() ? "" : "Write a message first.");
    }
  });
  panel.addEventListener("submit", (event) => {
    event.preventDefault();
    act({ followUp: $("#message").value.trim(), reminder: false }, `Follow-up sent to ${current().recruiter}.`);
  });
  panel.addEventListener("close", () => {
    const row = $(`[data-open="${state.openId}"]`);
    (row || main).focus();
    state.openId = null;
  });

  /* ---------- Around the page ---------- */

  let toastTimer;
  document.addEventListener("click", (event) => {
    const outside = event.target.closest("[data-outside]");
    if (!outside) return;
    $("#toast").textContent = `${outside.dataset.outside} isn’t part of this prototype. Try My jobs.`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { $("#toast").textContent = ""; }, 3500);
  });
  $("#demo-state").addEventListener("change", (event) => setMode(event.target.value));
  $("#reset").addEventListener("click", () => {
    Store.reset();
    Object.assign(state, { tab: "all", query: "", filter: "any", sort: { key: "updated", dir: -1 } });
    setMode("");
  });

  $("#side").innerHTML = Views.side();
  $("#demo-state").value = state.mode;
  load();
})();
