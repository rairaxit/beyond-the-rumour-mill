/* Beyond the Rumour Mill – prototype logic.
   ALL DATA BELOW IS SAMPLE. Replace with real, consented, anonymised data from your interviews. */

const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
};
const $ = (s) => document.querySelector(s);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------- Sample data ---------- */
const rumours = [
  { text: "“You need 9+ CGPA or you won't even get shortlisted.”", verdict: "Sample: 3 of 4 reports mention cut-offs, but selected students also had lower CGPAs. Replace with your own evidence." },
  { text: "“Only the people who solve 500 coding problems get in.”", verdict: "Sample: reports mention 100–150 well-understood problems plus basics. Replace with your own evidence." },
  { text: "“Service companies don't test anything technical.”", verdict: "Sample: 2 reports describe a technical interview after the aptitude test. Replace with your own evidence." }
];

const experiences = [
  { id: 1, alias: "Senior S1", type: "Product company", branch: "CSE", outcome: "Selected", weeks: 14,
    rounds: ["Online aptitude + coding, 90 min", "Technical interview 1, 45 min", "Technical interview 2 with project discussion", "HR chat, 20 min"],
    tip: "Know every line of your own project. Both interviewers went straight into it.", votes: 12 },
  { id: 2, alias: "Senior S2", type: "Service company", branch: "CSE", outcome: "Selected", weeks: 6,
    rounds: ["Aptitude: quant, verbal, logic", "Basic coding test", "Interview: fundamentals + HR together"],
    tip: "Aptitude speed decided it. I practised timed sets, not just topics.", votes: 9 },
  { id: 3, alias: "Senior S3", type: "Startup", branch: "ECE", outcome: "Not selected", weeks: 3,
    rounds: ["Take-home task, 48 hrs", "Founder interview"],
    tip: "I submitted the task without a README. Explaining my thinking mattered more than I expected.", votes: 7 },
  { id: 4, alias: "Senior S4", type: "Product company", branch: "CSE", outcome: "Not selected", weeks: 8,
    rounds: ["Online coding, 2 problems", "Technical interview 1"],
    tip: "I practised alone and never spoke while solving. Interviews need you to think aloud.", votes: 11 },
  { id: 5, alias: "Senior S5", type: "Core / other", branch: "Mechanical", outcome: "Selected", weeks: 5,
    rounds: ["Written technical test", "Panel interview on subjects and workshop work"],
    tip: "Revise core subject basics from semester 3–4 first. Panel asked fundamentals only.", votes: 5 }
];

const roadmap = {
  12: [
    ["Weeks 1–4: Foundations", ["Pick one language and revise its basics", "Start 3 aptitude practice sets per week", "List your projects and what you did in each"]],
    ["Weeks 5–8: Depth", ["Cover arrays, strings, hashing, sorting", "Take one timed mock test each week", "Read 3 drive experiences for your target type"]],
    ["Weeks 9–12: Rehearsal", ["Do 2 mock interviews with a senior or peer", "Polish your resume to one page", "Prepare a 2-minute intro and project walkthrough"]]
  ],
  6: [
    ["Weeks 1–2: Core", ["Revise one language and core subject basics", "Daily 30-minute aptitude set", "Write your project summaries"]],
    ["Weeks 3–4: Practise", ["Solve 40 well-chosen coding problems", "Two timed mock tests", "Read experiences for your target drive type"]],
    ["Weeks 5–6: Rehearse", ["Two mock interviews", "Final resume check", "Prepare HR answers"]]
  ],
  2: [
    ["Days 1–5: Essentials", ["Aptitude: practise your weakest area daily", "Revise basics of one language", "Read two recent drive experiences"]],
    ["Days 6–14: Polish", ["One mock interview", "Know every line of your projects", "Prepare a 2-minute intro"]]
  ]
};

const mentors = [
  { name: "Senior S1", info: "Placed in a product company, CSE", skills: ["dsa", "interview", "resume"], free: ["weekday", "weekend"] },
  { name: "Senior S2", info: "Placed in a service company, CSE", skills: ["aptitude", "hr"], free: ["weekend"] },
  { name: "Senior S6", info: "Placed in a startup, ECE", skills: ["resume", "interview", "hr"], free: ["weekday"] },
  { name: "Senior S7", info: "Placed in a product company, CSE", skills: ["dsa", "aptitude"], free: ["weekday", "weekend"] }
];
const needLabel = { aptitude: "aptitude", dsa: "coding and DSA", interview: "technical interviews", hr: "HR round", resume: "resumes and projects" };

/* ---------- Rumour check ---------- */
const rList = $("#rumourList");
rumours.forEach((r) => {
  const li = document.createElement("li");
  li.innerHTML = `<button class="rumour" aria-expanded="false"><span class="tag">Rumour</span>${esc(r.text)}<span class="verdict">${esc(r.verdict)}</span></button>`;
  const b = li.firstChild;
  b.addEventListener("click", () => {
    const open = b.getAttribute("aria-expanded") === "true";
    b.setAttribute("aria-expanded", String(!open));
    b.querySelector(".tag").textContent = open ? "Rumour" : "Checked against experiences";
  });
  rList.appendChild(li);
});

/* ---------- Drive board ---------- */
let all = store.get("userExperiences", []).concat(experiences);
let voted = store.get("voted", []);

function fillSelect(sel, key) {
  const el = $(sel);
  [...new Set(all.map((e) => e[key]))].forEach((v) => {
    if (![...el.options].some((o) => o.value === v || o.text === v)) el.add(new Option(v, v));
  });
}
fillSelect("#fType", "type");
fillSelect("#fBranch", "branch");

function renderBoard() {
  const t = $("#fType").value, b = $("#fBranch").value, o = $("#fOutcome").value;
  const q = $("#fSearch").value.trim().toLowerCase();
  const list = all.filter((e) =>
    (!t || e.type === t) && (!b || e.branch === b) && (!o || e.outcome === o) &&
    (!q || (e.rounds.join(" ") + " " + e.tip).toLowerCase().includes(q)));
  $("#boardCount").textContent = `${list.length} experience${list.length === 1 ? "" : "s"} shown`;
  const box = $("#cards");
  if (!list.length) { box.innerHTML = '<p class="empty">No experiences match these filters yet. Clear a filter, or share yours below.</p>'; return; }
  box.innerHTML = list.map((e) => {
    const on = voted.includes(e.id);
    return `<article class="card">
      <header><h3>${esc(e.type)} · ${esc(e.branch)}</h3><span class="pill ${e.outcome === "Selected" ? "ok" : "no"}">${esc(e.outcome)}</span></header>
      <p class="meta">${esc(e.alias)} · prepared ${esc(e.weeks)} weeks${e.sample === false ? "" : ""}</p>
      <ol>${e.rounds.map((r) => `<li>${esc(r)}</li>`).join("")}</ol>
      <p class="tip">${esc(e.tip)}</p>
      <footer><span class="sample-flag">${e.mine ? "Posted by you" : "Sample"}</span>
      <button class="vote" data-id="${e.id}" aria-pressed="${on}">Helpful · ${e.votes + (on ? 1 : 0)}</button></footer>
    </article>`;
  }).join("");
}
$("#cards").addEventListener("click", (ev) => {
  const btn = ev.target.closest(".vote");
  if (!btn) return;
  const id = Number(btn.dataset.id);
  voted = voted.includes(id) ? voted.filter((x) => x !== id) : voted.concat(id);
  store.set("voted", voted);
  renderBoard();
});
["#fType", "#fBranch", "#fOutcome"].forEach((s) => $(s).addEventListener("change", renderBoard));
$("#fSearch").addEventListener("input", renderBoard);

$("#expForm").addEventListener("submit", (ev) => {
  ev.preventDefault();
  const f = ev.target, d = Object.fromEntries(new FormData(f));
  const msg = $("#formMsg");
  const rounds = (d.rounds || "").split("\n").map((s) => s.trim()).filter(Boolean);
  if (!d.type || !d.branch || !d.outcome || d.weeks === "" || !rounds.length || !(d.tip || "").trim()) {
    msg.textContent = "Fill in every field before posting. We need the drive type, branch, outcome, weeks, at least one round and your tip.";
    return;
  }
  const mineCount = store.get("userExperiences", []).length;
  const item = { id: Date.now(), alias: `Anonymous A${mineCount + 1}`, type: d.type, branch: d.branch, outcome: d.outcome,
    weeks: Number(d.weeks), rounds, tip: d.tip.trim(), votes: 0, mine: true };
  store.set("userExperiences", [item].concat(store.get("userExperiences", [])));
  all = [item].concat(all);
  f.reset();
  msg.textContent = "Posted. Your experience is now on the board.";
  renderBoard();
});

/* ---------- Roadmap ---------- */
function renderRoad() {
  const key = $("#roadSelect").value;
  const ticks = store.get("ticks", {});
  let total = 0, done = 0;
  $("#roadList").innerHTML = roadmap[key].map((p, pi) => {
    const items = p[1].map((t, ti) => {
      const id = `${key}-${pi}-${ti}`;
      total++; if (ticks[id]) done++;
      return `<label><input type="checkbox" data-id="${id}" ${ticks[id] ? "checked" : ""}><span>${esc(t)}</span></label>`;
    }).join("");
    return `<div class="phase"><h3>${esc(p[0])}</h3>${items}</div>`;
  }).join("");
  const pct = total ? Math.round((done / total) * 100) : 0;
  $("#barFill").style.width = pct + "%";
  $("#barText").textContent = `${done} of ${total} steps done (${pct}%)`;
}
$("#roadSelect").addEventListener("change", renderRoad);
$("#roadList").addEventListener("change", (ev) => {
  if (!ev.target.matches("input[type=checkbox]")) return;
  const ticks = store.get("ticks", {});
  ticks[ev.target.dataset.id] = ev.target.checked;
  store.set("ticks", ticks);
  renderRoad();
});

/* ---------- Mentor match ---------- */
$("#mentorForm").addEventListener("submit", (ev) => {
  ev.preventDefault();
  const need = $("#mNeed").value, time = $("#mTime").value;
  const hits = mentors.filter((m) => m.skills.includes(need) && m.free.includes(time));
  const out = $("#mentorOut");
  if (!hits.length) {
    out.innerHTML = `<p class="empty">No seniors are free then for ${esc(needLabel[need])}. Try the other time slot.</p>`;
    return;
  }
  out.innerHTML = hits.map((m) => `<div class="mentor"><h3>${esc(m.name)}</h3>
    <p>${esc(m.info)}</p><p>Can help with ${esc(m.skills.map((s) => needLabel[s]).join(", "))}.</p>
    <p class="small">Sample profile</p>
    <button class="btn" type="button" data-req="${esc(m.name)}">Request a 20-minute chat</button></div>`).join("");
});
$("#mentorOut").addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-req]");
  if (!b) return;
  b.textContent = "Requested (demo only)";
  b.disabled = true;
});

/* ---------- Feedback capture (maps to the Feedback Capture Matrix) ---------- */
$("#fbForm").addEventListener("submit", (ev) => {
  ev.preventDefault();
  const d = Object.fromEntries(new FormData(ev.target));
  if (!Object.values(d).some((v) => v.trim())) { $("#fbMsg").textContent = "Write at least one answer before saving."; return; }
  d.savedAt = new Date().toISOString();
  store.set("feedback", store.get("feedback", []).concat(d));
  ev.target.reset();
  $("#fbMsg").textContent = `Saved on this device. ${store.get("feedback", []).length} session(s) stored.`;
});
$("#fbExport").addEventListener("click", () => {
  const data = store.get("feedback", []);
  if (!data.length) { $("#fbMsg").textContent = "Nothing to download yet. Save some feedback first."; return; }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
  a.download = "feedback-capture.json";
  a.click();
  URL.revokeObjectURL(a.href);
});

renderBoard();
renderRoad();
