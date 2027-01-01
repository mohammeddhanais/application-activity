// Turns data into HTML. Nothing here changes state.

const Views = (() => {
  const esc = (value) =>
    String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const fmt = (date) => date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
  const first = (name) => name.split(" ")[0];

  const ICONS = {
    home: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',
    jobs: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V4h8v3M3 12h18"/>',
    events: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.500-6s6.500 2.400 6.500 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2.200.800 3.500 2.800 3.500 5.500"/>',
    employers: '<path d="M4 21V4h10v17M14 9h6v12M2 21h20M8 8h2M8 12h2M8 16h2M17 13h.01M17 17h.01"/>',
    inbox: '<path d="M4 5h16v11H9l-5 4z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    filter: '<path d="M4 7h16M7 12h10M10 17h4"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    chevron: '<path d="m9 6 6 6-6 6"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
  };
  const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;

  const STAGES = { saved: "Saved", applied: "Applied", interviewing: "Interviewing", hired: "Hired", declined: "Declined" };

  const FILTERS = {
    any: "Any activity",
    act: "Needs a decision from you",
    unopened: "Not opened yet",
    opened: "Opened by the hiring team",
  };

  function side() {
    const items = [["home", "Home"], ["jobs", "Jobs"], ["events", "Events"], ["people", "People"], ["employers", "Employers"], ["inbox", "Inbox"]];
    return `<span class="mark" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 13h4l2-6 4 11 2-5h4"/></svg></span>` +
      items.map(([key, label]) => key === "jobs"
        ? `<a href="#main" aria-current="page">${icon(key)}<span>${label}</span></a>`
        : `<button type="button" data-outside="${label}">${icon(key)}<span>${label}</span></button>`).join("");
  }

  const logo = (app) => {
    const hue = [...app.id].reduce((sum, c) => sum + c.charCodeAt(0), 0) * 47 % 360;
    return `<span class="logo" style="--h:${hue}" aria-hidden="true">${esc(app.company[0])}</span>`;
  };

  // Second line of the Activity cell: how the wait compares with this employer's usual.
  function pace(app, info) {
    switch (info.step.kind) {
      case "apply": return `Closes ${fmt(app.closesOn)}`;
      case "external": return "Handshake can’t see updates there";
      case "interview": return `Since ${fmt(Status.eventOf(app, "interview").on)}`;
      case "waitAfterFollowUp": return `Give them until ${fmt(info.step.date)}`;
      case "movedOn": return `After ${plural(info.day, "day")}`;
      case "none": return `After ${plural(Status.daysBetween(Status.eventOf(app, "applied").on, Status.lastUpdated(app)), "day")}`;
      default:
        return info.usual
          ? `Day ${info.day}. Replies usually come by day ${info.usual.to}`
          : `Day ${info.day}. Too few past replies to compare`;
    }
  }

  function row(app, today) {
    const info = Status.describe(app, today);
    const updated = Status.lastUpdated(app);
    return `<tr>
      <td class="c-company"><span class="company">${logo(app)}<span>${esc(app.company)}</span></span></td>
      <td class="c-role"><button type="button" class="open" data-open="${app.id}" aria-haspopup="dialog">${esc(app.role)}</button></td>
      <td class="c-date"><time datetime="${updated.toISOString().slice(0, 10)}">${fmt(updated)}</time></td>
      <td class="c-place">${esc(app.location)}</td>
      <td class="c-status"><span class="pill ${app.stage}">${STAGES[app.stage]}</span></td>
      <td class="c-activity"><div class="activity ${info.tone}"><strong>${info.fact}</strong><span>${pace(app, info)}</span></div></td>
      <td class="c-go">${icon("chevron")}</td>
    </tr>`;
  }

  function page(state) {
    const { apps, tab, query, filter, sort, today } = state;
    const count = (stage) => apps.filter((a) => stage === "all" || a.stage === stage).length;
    const tabs = [["all", "All"], ...Object.entries(STAGES)];
    const acts = apps.filter((a) => Status.describe(a, today).tone === "act").length;
    const head = (key, label) => {
      const on = sort.key === key;
      return `<th scope="col" aria-sort="${on ? (sort.dir === 1 ? "ascending" : "descending") : "none"}">
        <button type="button" class="sort" data-sort="${key}">${label}<span aria-hidden="true">${on ? (sort.dir === 1 ? "↑" : "↓") : "↕"}</span></button></th>`;
    };

    return `
      <h1>My jobs <span class="total">${apps.length}</span></h1>
      ${acts && filter !== "act" ? `<div class="notice">
        <p><strong>${plural(acts, "application")} ${acts === 1 ? "has" : "have"} gone quiet for longer than usual.</strong> See what happened and choose what to do.</p>
        <button type="button" class="btn" data-filter-to="act">Show ${acts === 1 ? "it" : "them"}</button></div>` : ""}
      <div class="tabs" role="group" aria-label="Filter by stage">
        ${tabs.map(([key, label]) => `<button type="button" data-tab="${key}" aria-pressed="${tab === key}">${label} <span>${count(key)}</span></button>`).join("")}
      </div>
      <div class="tools">
        <label class="search">${icon("search")}<span class="sr">Search by company or role</span>
          <input type="search" id="query" placeholder="Search by company or role" value="${esc(query)}" autocomplete="off"></label>
        <label class="filter">${icon("filter")}<span class="sr">Filter by activity</span>
          <select id="filter">${Object.entries(FILTERS).map(([k, v]) => `<option value="${k}"${filter === k ? " selected" : ""}>${v}</option>`).join("")}</select></label>
      </div>
      <div class="tablewrap"><table>
        <caption class="sr">Your saved jobs and applications</caption>
        <thead><tr><th scope="col">Company</th><th scope="col">Role</th>${head("updated", "Date updated")}<th scope="col">Location</th>${head("status", "Status")}<th scope="col">Activity</th><th><span class="sr">Open</span></th></tr></thead>
        <tbody id="rows"></tbody>
      </table></div>
      <p class="results" id="results" aria-live="polite"></p>`;
  }

  const noMatches = () => `<tr class="blank"><td colspan="7"><strong>No jobs match</strong>
    <span>Try another stage, or clear your search and filter.</span>
    <button type="button" class="btn" data-clear>Clear all</button></td></tr>`;

  const loading = () => `<h1>My jobs</h1><div class="skeleton" role="status"><span class="sr">Loading your jobs</span>${"<i></i>".repeat(7)}</div>`;

  const empty = () => `<h1>My jobs <span class="total">0</span></h1><div class="state"><h2>No jobs here yet</h2>
    <p>Save a job or apply to one. You’ll see when the hiring team opens your application, and how long they usually take to reply.</p>
    <button type="button" class="btn dark" data-outside="Job search">Search jobs</button></div>`;

  const error = () => `<h1>My jobs</h1><div class="state" role="alert"><h2>Your jobs didn’t load</h2>
    <p>Your applications are safe. Check your connection, then try again.</p>
    <button type="button" class="btn dark" data-retry>Try again</button></div>`;

  /* ---------- Detail panel ---------- */

  const EVENT_LABELS = {
    saved: "You saved this job",
    applied: "You applied",
    opened: "The hiring team opened your application",
    jobClosed: "The job closed to new applicants",
    followUp: "You sent a follow-up",
    interview: "The employer moved you to interviews",
    declined: "The employer declined",
  };

  function timeline(app, info) {
    const order = Object.keys(EVENT_LABELS);
    const events = [...app.events].sort((a, b) => a.on - b.on || order.indexOf(a.type) - order.indexOf(b.type));
    const live = app.stage === "applied" && !app.external && !app.movedOn;
    const pending = [];
    if (live && !Status.eventOf(app, "opened")) pending.push("The hiring team hasn’t opened your application");
    if (live) pending.push("No decision yet");
    return `<ol class="timeline">
      ${events.map((e) => `<li class="done ${e.type}"><span class="dot">${icon("check")}</span><div><strong>${EVENT_LABELS[e.type]}</strong>
        <span>${fmt(e.on)}</span>${e.text ? `<blockquote>${esc(e.text)}</blockquote>` : ""}</div></li>`).join("")}
      ${pending.map((text) => `<li class="pending"><span class="dot"></span><div><strong>${text}</strong></div></li>`).join("")}
    </ol>${app.external ? `<p class="quiet">You finished this application on the company’s own site, so later steps don’t appear here.</p>` : ""}`;
  }

  function replyChart(app, info) {
    if (app.stage !== "applied" || app.external) return "";
    if (!info.usual) {
      return `<section><h3>How long they usually take</h3><p class="quiet">${esc(app.company)} has only replied to ${plural(app.replyDays.length, "past applicant")} on Handshake. That’s too few to estimate from, so we use a general wait of ${Status.DEFAULT_WAIT} days.</p></section>`;
    }
    const { from, to } = info.usual;
    const end = Math.ceil(Math.max(to * 1.35, info.day * 1.12));
    const at = (d) => `${Math.min(100, (d / end) * 100).toFixed(1)}%`;
    const late = info.day > to;
    return `<section><h3>How long they usually take</h3>
      <div class="chart" role="img" aria-label="You are on day ${info.day}. Most replies arrive between day ${from} and day ${to}.">
        <span class="you ${late ? "late" : ""}" style="left:${at(info.day)}">Day ${info.day}</span>
        <div class="bar"><i class="usual" style="left:${at(from)};right:calc(100% - ${at(to)})"></i><i class="now ${late ? "late" : ""}" style="left:${at(info.day)}"></i></div>
        <span class="range" style="left:calc((${at(from)} + ${at(to)}) / 2)">Most replies: day ${from} to ${to}</span>
      </div>
      <p class="quiet">${esc(app.company)} replied to ${app.replyDays.length} of its last ${app.pastApplicants} applicants.</p></section>`;
  }

  function nextStep(app, info) {
    const { step } = info;
    const name = app.recruiter ? esc(app.recruiter) : "";
    const opened = Status.eventOf(app, "opened");
    const card = (title, body, buttons = "") => `<section class="next ${info.tone}"><h3>${title}</h3><p>${body}</p>${buttons ? `<div class="buttons">${buttons}</div>` : ""}</section>`;
    const btn = (act, label, kind = "") => `<button type="button" class="btn ${kind}" data-act="${act}">${label}</button>`;
    const remind = app.reminder
      ? `<span class="set">${icon("check")} Reminder set for ${step.date ? fmt(step.date) : ""}</span>${btn("unremind", "Cancel")}`
      : btn("remind", `Remind me on ${step.date ? fmt(step.date) : ""}`, "dark");

    switch (step.kind) {
      case "apply":
        return card("Apply when you’re ready", `This job closes on ${fmt(step.date)}. Activity shows up here after you apply.`);
      case "wait":
        return card(`Nothing to do until ${fmt(step.date)}`,
          opened ? "They’ve opened your application and are still within their usual time." : "It hasn’t been opened yet, and that’s normal at this point.", remind);
      case "followUp":
        return card("Send a short follow-up",
          opened ? `They’ve seen your application but are taking longer than usual. ${name} is the contact for this job.` : `It’s been ${info.day} days and no one has opened it. ${name} is the contact for this job.`,
          btn("compose", `Write to ${first(name)}`, "dark") + btn("moveOn", "Stop waiting"));
      case "waitAfterFollowUp":
        return card(`Give ${first(name)} until ${fmt(step.date)}`, "Your follow-up is sent. One is enough, so you don’t need to write again.", remind);
      case "moveOn":
        return card("You can probably move on",
          step.reason === "jobClosed" ? "The job closed and no decision was recorded. That often means the role was filled, though it isn’t certain." : "You followed up and a week has passed with no reply.",
          btn("moveOn", "Stop waiting", "dark") + (step.reason === "jobClosed" ? btn("compose", `Ask ${first(name)}`) : ""));
      case "movedOn":
        return card("You’ve stopped waiting on this one", "It stays in your list. If the employer replies, you’ll still be notified.", btn("resume", "Start waiting again"));
      case "external":
        return card(`Check the company’s own site`, "Look for the confirmation email from when you applied. It usually links to their status page.");
      case "interview":
        return card("Get ready for your interview", `${name} is your contact. Look in your Inbox for times and details.`);
      default:
        return app.stage === "declined"
          ? card("This one is finished", "The employer made a decision, so there’s nothing left to wait for.") : "";
    }
  }

  function panel(app, today, confirmation = "") {
    const info = Status.describe(app, today);
    return `<div class="panel-head"><div class="company">${logo(app)}<div><h2 id="panel-title" tabindex="-1">${esc(app.role)}</h2><p>${esc(app.company)} · ${esc(app.location)}</p></div></div>
        <button type="button" class="iconbtn" data-act="close" aria-label="Close">${icon("close")}</button></div>
      <div class="panel-body">
        <p class="confirm" role="status">${confirmation}</p>
        ${nextStep(app, info)}
        ${replyChart(app, info)}
        <section><h3>What’s happened so far</h3>${timeline(app, info)}</section>
      </div>`;
  }

  function draft(app, today) {
    const applied = Status.eventOf(app, "applied").on;
    return `Hi ${first(app.recruiter)},\n\nI applied for the ${app.role} role on ${fmt(applied)} and I’m still very interested. Is there an update on the timeline, or anything else I can send you?\n\nThank you,\nJordan Ellis`;
  }

  function compose(app, today) {
    const text = draft(app, today);
    return `<div class="panel-head"><div><h2 id="panel-title" tabindex="-1">Write to ${esc(app.recruiter)}</h2><p>${esc(app.company)} · ${esc(app.role)}</p></div>
        <button type="button" class="iconbtn" data-act="close" aria-label="Close">${icon("close")}</button></div>
      <form class="panel-body compose" id="compose">
        <label for="message">Message</label>
        <textarea id="message" rows="11" maxlength="600" required aria-describedby="left">${esc(text)}</textarea>
        <p class="quiet" id="left">${600 - text.length} characters left</p>
        <div class="buttons"><button type="submit" class="btn dark">Send follow-up</button><button type="button" class="btn" data-act="back">Back</button></div>
        <p class="quiet">This is a prototype. Nothing is sent to anyone.</p>
      </form>`;
  }

  return { side, page, row, noMatches, loading, empty, error, panel, compose, STAGES, fmt };
})();
