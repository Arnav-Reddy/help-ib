{
const H = window.HYE;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const K = { me: "hib-me", dates: "hib-dates", ck: id => "hib-ck-" + id, pp: id => "hib-pp-" + id, el: id => "hib-el-" + id };
const ist = s => s ? new Date(s) : null;
const DAY = 86400000;
const fmtDay = d => d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
const fmtTime = d => d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false });
const isHL = t => /\bA?HL\b/.test(t || "");

/* the viewer's subjects and levels: { bm: "SL", math: "HL", ... } */
const me = () => H.personal || load(K.me, null);
if (H.personal) Object.keys(H.personal).forEach(id => {
  ["ck", "el"].forEach(t => { try { const n = "hib-" + t + "-" + id, o = localStorage.getItem("hye-a-" + t + "-" + id); if (o && !localStorage.getItem(n)) localStorage.setItem(n, o); } catch (e) {} });
});
const levelOf = id => { const m = me(); const s = byId[id]; return (m && m[id]) || s.levels[s.levels.length - 1]; };

/* date overrides */
const over = load(K.dates, {});
H.subjects.forEach(s => {
  if (over[s.id] && over[s.id].length) { s.sessions = over[s.id]; s.tbc = false; s.edited = true; }
  s.sessions.forEach(x => { x.S = ist(x.s); x.E = ist(x.e); });
});
const byId = Object.fromEntries(H.subjects.map(s => [s.id, s]));
const mySubs = () => { const m = me(); return m ? H.subjects.filter(s => m[s.id]) : H.subjects; };
const sessFor = s => s.sessions.filter(x => x.S && (!x.lvl || x.lvl === levelOf(s.id)));
const allSessions = subs => subs.flatMap(s => sessFor(s).map(x => ({ ...x, sub: s }))).sort((a, b) => a.S - b.S);
const firstStart = s => sessFor(s)[0]?.S || null;
const lastEnd = s => sessFor(s).map(x => x.E).sort((a, b) => b - a)[0] || null;

function untilText(d, now) {
  const ms = d - now;
  if (ms <= 0) return "now";
  const days = Math.floor(ms / DAY), h = Math.floor(ms % DAY / 3600000), m = Math.floor(ms % 3600000 / 60000);
  if (days >= 1) return days + "d " + h + "h";
  return h + "h " + String(m).padStart(2, "0") + "m";
}
/* item ids that count at a level */
function itemsAt(units, lvl) {
  return units.flatMap(u => u.topics.filter(t => lvl === "HL" || !isHL(t.tag)).flatMap(t => t.items.filter(i => lvl === "HL" || !/\((?:A?HL)\)|HL only/.test(i[1])).map(i => i[0])));
}
function progress(id, ids) {
  const st = load(K.ck(id), {});
  ids = ids || (H.items && H.items[id] && H.items[id][levelOf(id)]) || [];
  let s = 0, h = 0;
  ids.forEach(i => { if (st[i] === 2) s++; else if (st[i] === 1) h++; });
  return { s, h, n: ids.length - s - h, total: ids.length };
}
function meter(p) {
  const t = p.total || 1;
  return `<div class="meter" role="img" aria-label="${p.s} solid, ${p.h} shaky of ${p.total}"><i class="s" style="width:${p.s / t * 100}%"></i><i class="h" style="width:${p.h / t * 100}%"></i></div>`;
}
const dueErrors = id => load(K.el(id), []).filter(e => !e.fixed && e.redo <= Date.now()).length;

/* ---------- top bar ---------- */
const ICON = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`;
const LOGO = `<svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><rect width="28" height="28" rx="8" fill="var(--brand)"/><path d="M14 9.5c-2-1.4-4.6-1.8-7-1.2v10.4c2.4-.6 5-.2 7 1.2 2-1.4 4.6-1.8 7-1.2V8.3c-2.4-.6-5-.2-7 1.2Zm0 0v10.4" stroke="#fff" stroke-width="1.9" stroke-linejoin="round" fill="none"/></svg>`;
function topbar(cur, page) {
  const el = $("#topbar"); if (!el) return;
  const mac = /Mac|iPhone|iPad/.test(navigator.platform || "");
  el.innerHTML = `<a class="brand" href="index.html">${LOGO}<b>${esc(H.brand || "help-ib")}</b></a>
    <nav class="navlinks" aria-label="Main"><a href="index.html"${page === "home" ? ' aria-current="page"' : ""}>Home</a><a href="formulas.html"${page === "formulas" ? ' aria-current="page"' : ""}>Formulas</a>
    <button class="sbtn" type="button" id="sopen"><span>Search every subject</span><kbd>${mac ? "⌘" : "Ctrl"} K</kbd></button></nav>
    ${page === "subject" ? `<nav class="lines" aria-label="Subjects">` + mySubs().map(s => `<a href="${s.id}.html" style="--lc:var(--${s.id})"${s.id === cur ? ' aria-current="page"' : ""}>${esc(s.short)}</a>`).join("") + `</nav>` : ""}`;
  $("#sopen").onclick = () => openPal();
  const setTb = () => document.documentElement.style.setProperty("--tb", el.offsetHeight + "px");
  setTb(); new ResizeObserver(setTb).observe(el);
}

/* ---------- search engine ----------
   Index rows: { s: subject, t: s|t|i|n|f, n: title, p: parent, x: text, u: url }.
   Matching is word-prefix on stemmed words; a subject name in the query narrows to that subject. */
const ALIAS = { bm: ["bm", "business", "busman", "management"], econ: ["econ", "economics", "eco", "econs"], math: ["math", "maths", "mathematics", "aa"],
  phys: ["phys", "physics"], chem: ["chem", "chemistry"], cs: ["cs", "compsci", "computer", "comp"], eng: ["english", "eng", "lang", "lit"], de: ["german", "deutsch"], es: ["spanish", "espanol", "español"] };
const SYN = [[/\bp\s*(?:&|and|n)\s*l\b|\bpnl\b|income statement/g, "profit loss"], [/balance sheet|\bsofp\b/g, "financial position"], [/\bsuvat\b/g, "uniform acceleration kinematics"],
  [/\bbreak ?even\b|\bbep\b/g, "break even"], [/\bped\b/g, "price elasticity demand"], [/\byed\b/g, "income elasticity demand"], [/\bpes\b/g, "price elasticity supply"], [/\bimf\b/g, "intermolecular"], [/\bgdc\b/g, "calculator"], [/\bbig o\b/g, "complexity"]];
const norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss").replace(/\\[a-z]+/g, " ").replace(/[^a-z0-9]+/g, " ").trim();
const stem = w => w.length > 4 ? w.replace(/(ies)$/, "y").replace(/(ing|ed|es|s)$/, "") : w;
const stems = s => " " + norm(s).split(" ").filter(Boolean).map(stem).join(" ") + " ";
let IDX = null, idxWait = [];
function needIndex(cb) {
  if (IDX) return cb();
  idxWait.push(cb);
  if (idxWait.length > 1) return;
  const sc = document.createElement("script"); sc.src = "assets/search.js";
  sc.onload = () => { IDX = (window.SEARCH || []).map(r => ({ ...r, _n: stems(r.n), _x: stems(r.p + " " + r.x) })); idxWait.forEach(f => f()); idxWait = []; };
  document.head.appendChild(sc);
}
function search(q, only) {
  let raw = String(q || "").toLowerCase();
  SYN.forEach(([re, r]) => { raw = raw.replace(re, " " + r + " "); });
  let words = norm(raw).split(" ").filter(Boolean), subj = only || null;
  if (!subj && words.length > 1) {
    for (const [id, al] of Object.entries(ALIAS)) {
      const i = words.findIndex(w => al.includes(w));
      if (i >= 0 && byId[id]) { subj = id; words.splice(i, 1); break; }
    }
  }
  const qs = [...new Set(words.map(stem))];
  const mine = new Set(mySubs().map(s => s.id));
  if (!qs.length) return { subj, rows: subj ? IDX.filter(r => r.s === subj && r.t === "t").slice(0, 30) : [] };
  const out = [];
  for (const r of IDX) {
    if (subj && r.s !== subj) continue;
    let sc = 0, ok = true;
    for (const w of qs) {
      const inT = r._n.includes(" " + w), inX = r._x.includes(" " + w);
      if (!inT && !inX) { ok = false; break; }
      sc += inT ? (r._n.includes(" " + w + " ") ? 12 : 9) : 3;
      if (!inT) { let n = 0, i = 0; while ((i = r._x.indexOf(" " + w, i + 1)) > 0 && n < 3) n++; sc += n; }
    }
    if (!ok) continue;
    sc += { s: 6, t: 4, n: 3, f: 2, i: 1 }[r.t] + (mine.has(r.s) ? 2 : 0);
    out.push([sc, r]);
  }
  out.sort((a, b) => b[0] - a[0]);
  return { subj, words, rows: out.slice(0, 40).map(x => x[1]) };
}
function snippet(text, words) {
  const t = String(text || "");
  if (!words || !words.length) return esc(t.slice(0, 150));
  const low = t.toLowerCase();
  let at = -1;
  for (const w of words) { const i = low.search(new RegExp("\\b" + w.replace(/[^a-z0-9]/g, ""))); if (i >= 0 && (at < 0 || i < at)) at = i; }
  const start = Math.max(0, at - 60), part = (start ? "…" : "") + t.slice(start, start + 170) + (t.length > start + 170 ? "…" : "");
  let h = esc(part);
  words.forEach(w => { const c = w.replace(/[^a-z0-9]/g, ""); if (c.length > 1) h = h.replace(new RegExp("\\b(" + c + "[a-z]*)", "gi"), "<mark>$1</mark>"); });
  return h;
}
const KIND = { s: "Subject", t: "Checklist topic", i: "Checklist", n: "Notes", f: "Formula" };
function drawResults(box, res, sel) {
  if (!res) { box.innerHTML = ""; return; }
  const sub = res.subj ? byId[res.subj] : null;
  box.innerHTML = `<div class="rhead"><span>${res.rows.length ? res.rows.length + (res.rows.length === 40 ? "+" : "") + " results" : "No matches"}${sub ? " in " + esc(sub.name) : ""}</span><span>Enter opens the top result</span></div>` +
    (res.rows.length ? `<ul class="rlist">${res.rows.map((r, i) => `<li><a href="${esc(r.u)}" aria-selected="${i === sel}" style="--lc:var(--${r.s})"><span class="rc tag">${esc(byId[r.s].short)}</span><span class="rt">${esc(r.n)}<span class="rk">${KIND[r.t]}${r.p && r.t !== "t" ? " · " + esc(r.p) : ""}</span></span><span class="rs">${snippet(r.t === "i" ? r.n : r.x, res.words)}</span></a></li>`).join("")}</ul>`
      : `<div class="rempty">Try fewer or shorter words, or a subject name plus a topic, like <b>bm profit</b>.</div>`);
  box.querySelector("[aria-selected=true]")?.scrollIntoView({ block: "nearest" });
}
function wireSearch(input, box, getOnly) {
  let sel = 0, res = null;
  const run = () => needIndex(() => { const v = input.value.trim(); if (!v && !(getOnly && getOnly())) { res = null; drawResults(box, null); return; } res = search(v, getOnly && getOnly()); sel = 0; drawResults(box, res, sel); });
  input.addEventListener("input", run);
  input.addEventListener("focus", () => needIndex(() => {}));
  input.addEventListener("keydown", e => {
    if (!res || !res.rows.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(0, Math.min(res.rows.length - 1, sel + (e.key === "ArrowDown" ? 1 : -1))); drawResults(box, res, sel); }
    if (e.key === "Enter") { e.preventDefault(); goTo(res.rows[sel].u); }
  });
  return run;
}
function goTo(u) {
  const [page, hash] = u.split("#");
  if (location.pathname.endsWith("/" + page) && hash) { closePal(); location.hash = hash; window.dispatchEvent(new HashChangeEvent("hashchange")); }
  else location.href = u;
}
function openPal() {
  let p = $("#pal");
  if (!p) {
    document.body.insertAdjacentHTML("beforeend", `<div class="pal" id="pal" role="dialog" aria-modal="true" aria-label="Search"><div class="box">
      <div class="pin">${ICON}<input id="palq" type="search" placeholder="Search topics, notes and formulas" autocomplete="off" aria-label="Search"></div>
      <div class="results" id="palr"></div><div class="hint"><span><kbd>↑</kbd> <kbd>↓</kbd> move</span><span><kbd>Enter</kbd> open</span><span><kbd>Esc</kbd> close</span><span>Add a subject name to narrow, e.g. <b>bm profit</b></span></div></div></div>`);
    p = $("#pal");
    p.addEventListener("click", e => { if (e.target === p) closePal(); if (e.target.closest("#palr a")) closePal(); });
    wireSearch($("#palq"), $("#palr"));
    $("#palq").addEventListener("keydown", e => { if (e.key === "Escape") closePal(); });
  }
  p.classList.add("on"); $("#palq").value = ""; $("#palr").innerHTML = ""; $("#palq").focus(); needIndex(() => {});
}
function closePal() { $("#pal")?.classList.remove("on"); }
document.addEventListener("keydown", e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openPal(); }
  else if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); ($("#hq") || null) ? $("#hq").focus() : openPal(); }
});

/* ---------- home ---------- */
const abbr = s => s.ab || (s.short.length <= 3 ? s.short : s.short.slice(0, 2));
function home() {
  topbar("", "home");
  const m = me();
  if (!m || !Object.keys(m).length) return picker();
  $("#picker").classList.add("hide"); $("#dash").classList.remove("hide");
  const subs = mySubs();
  const hr = new Date().getHours();
  $("#hi").textContent = (hr < 12 ? "Good morning" : hr < 17 ? "Good afternoon" : "Good evening") + (H.name ? ", " + H.name : "");
  const nextEl = $("#next");
  function tick() {
    const now = new Date(), all = allSessions(subs), i = all.findIndex(x => x.E > now);
    const left = all.filter(x => x.E > now).length;
    $("#dsub").textContent = left ? `${left} ${left === 1 ? "paper" : "papers"} to go. Search anything below, or open a subject.` : "Search anything below, or open a subject to practise.";
    if (i < 0) { practiceCard(); return; }
    const up = all[i], live = up.S <= now;
    nextEl.style.setProperty("--c", `var(--${up.sub.id})`);
    nextEl.innerHTML = `<div class="lab">${live ? "Happening now" : "Next paper in"}</div><div class="big">${live ? "Live" : untilText(up.S, now)}</div>
      <div class="what"><b>${esc(up.sub.short)} ${esc(levelOf(up.sub.id))}</b> ${esc(up.l)} · ${fmtDay(up.S)} ${fmtTime(up.S)}</div>
      ${all.slice(i + 1, i + 4).length ? `<ul class="then">${all.slice(i + 1, i + 4).map(x => `<li><span><b>${esc(x.sub.short)}</b> ${esc(x.l)}</span><span>${fmtDay(x.S)}</span></li>`).join("")}</ul>` : ""}`;
  }
  /* no upcoming exam dates: suggest what to practise instead */
  function practiceCard() {
    const rank = subs.map(s => { const p = progress(s.id); return { s, p, due: dueErrors(s.id), solid: p.total ? p.s / p.total : 1 }; })
      .sort((a, b) => (b.due > 0) - (a.due > 0) || a.solid - b.solid);
    const top = rank[0]; if (!top) return;
    nextEl.style.setProperty("--c", `var(--${top.s.id})`);
    const why = top.due ? `${top.due} error-log ${top.due === 1 ? "redo" : "redos"} due` : top.p.n ? `${top.p.n} ${top.p.n === 1 ? "topic" : "topics"} still to test` : "Everything ticked: keep it fresh with a past paper";
    nextEl.innerHTML = `<div class="lab">Practise next</div><div class="big">${esc(top.s.short)}</div>
      <div class="what"><b>${esc(top.s.name)} ${esc(levelOf(top.s.id))}</b> · ${why}</div>
      <div class="acts" style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><a class="btn sm solid" href="${top.s.id}.html#${top.due ? "errors" : "checklist"}">${top.due ? "Redo errors" : "Test a topic"}</a><a class="btn sm" href="${top.s.id}.html#papers">Past paper</a></div>
      ${rank.slice(1, 4).length ? `<ul class="then">${rank.slice(1, 4).map(x => `<li><span><b>${esc(x.s.short)}</b> ${Math.round(x.solid * 100)}% solid</span><span>${x.due ? x.due + " due" : x.p.n + " to test"}</span></li>`).join("")}</ul>` : ""}
      <p class="soft" style="font-size:13px;margin-top:10px">Got an exam coming? Add its date on the subject page for a countdown.</p>`;
  }
  tick(); setInterval(tick, 30000);
  let only = null;
  const run = wireSearch($("#hq"), $("#hres"), () => only);
  $("#hchips").innerHTML = `<button type="button" data-s="" aria-pressed="true">All subjects</button>` + subs.map(s => `<button type="button" data-s="${s.id}" aria-pressed="false">${esc(s.short)}</button>`).join("");
  $("#hchips").onclick = e => {
    let b = e.target.closest("button"); if (!b) return;
    if (b.dataset.s && b.getAttribute("aria-pressed") === "true") b = $("#hchips button[data-s='']");
    only = b.dataset.s || null;
    $$("#hchips button").forEach(x => x.setAttribute("aria-pressed", x === b));
    $("#hq").focus(); run();
  };
  const now = new Date();
  const order = [...subs].sort((a, b) => ((firstStart(a) && lastEnd(a) > now ? firstStart(a) : 9e15) - (firstStart(b) && lastEnd(b) > now ? firstStart(b) : 9e15)));
  $("#cards").innerHTML = order.map(s => {
    const lv = levelOf(s.id), p = progress(s.id), f = sessFor(s).find(x => x.E > now), le = lastEnd(s);
    const days = f ? Math.ceil((new Date(f.S.toDateString()) - new Date(now.toDateString())) / DAY) : null;
    const dtxt = !sessFor(s).length ? "" : !f ? "Done" : days <= 0 ? "Today" : days === 1 ? "Tomorrow" : "In " + days + " days";
    const due = dueErrors(s.id);
    return `<article class="card${le && le < now ? " past" : ""}" style="--lc:var(--${s.id})">
      <div class="top"><span class="ico">${esc(abbr(s))}</span>${dtxt ? `<span class="days${f && days <= 1 ? " soon" : ""}">${dtxt}</span>` : ""}</div>
      <h3>${esc(s.name)}<small>${esc(lv)}</small></h3>
      ${meter(p)}
      <div class="mstat"><span><span class="dot s"></span> <b>${p.s}</b> solid</span><span><span class="dot h"></span> <b>${p.h}</b> shaky</span><span><span class="dot n"></span> <b>${p.n}</b> to test</span></div>
      ${due ? `<div style="font-size:13px;color:var(--bad);font-weight:600">${due} error-log ${due === 1 ? "redo" : "redos"} due</div>` : ""}
      <div class="acts"><a class="btn sm solid" href="${s.id}.html#checklist">Checklist</a><a class="btn sm" href="${s.id}.html#notes">Notes</a><a class="btn sm" href="${s.id}.html#papers">Papers</a></div></article>`;
  }).join("");
  if (H.personal) $("#edit").remove(); else $("#edit").onclick = () => { $("#dash").classList.add("hide"); picker(true); };
}

function picker(editing) {
  const box = $("#picker"); box.classList.remove("hide");
  const sel = Object.assign({}, me() || {});
  if (editing) { $("#ptitle").textContent = "Change your subjects"; setTimeout(() => $("#choose").scrollIntoView(), 30); }
  const groups = [...new Set(H.subjects.map(s => s.group))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const tile = s => `<div class="tile" role="button" tabindex="0" aria-pressed="${!!sel[s.id]}" data-id="${s.id}" style="--lc:var(--${s.id})">
      <div class="row1"><span class="glyph">${esc(abbr(s))}</span><span class="tick"></span></div>
      <div><h3>${esc(s.name)}</h3><p>${s.levels.length > 1 ? "SL or HL" : s.levels[0] + " only"}</p></div>
      <div class="lvl2" role="group" aria-label="Level">${s.levels.map(l => `<button type="button" data-l="${l}" aria-pressed="${(sel[s.id] || s.levels[0]) === l}"${s.levels.length < 2 ? " disabled" : ""}>${l}</button>`).join("")}</div></div>`;
  $("#pick").innerHTML = groups.map(g => `<div class="pgroup"><h3>${esc(g)}</h3><div class="pick">${H.subjects.filter(s => s.group === g).map(tile).join("")}</div></div>`).join("");
  const count = () => {
    const ids = Object.keys(sel), hl = ids.filter(i => sel[i] === "HL").length;
    $("#pcount").textContent = ids.length ? `${ids.length} ${ids.length === 1 ? "subject" : "subjects"} · ${hl} HL · ${ids.length - hl} SL` : "Choose at least one subject";
    $("#pgo").disabled = !ids.length;
  };
  $("#pick").onclick = e => {
    const t = e.target.closest(".tile"); if (!t) return;
    const id = t.dataset.id, s = byId[id], b = e.target.closest(".lvl2 button");
    if (b && !b.disabled) { $$(".lvl2 button", t).forEach(x => x.setAttribute("aria-pressed", x === b)); sel[id] = b.dataset.l; t.setAttribute("aria-pressed", "true"); }
    else if (!b || b.disabled) { if (sel[id]) delete sel[id]; else sel[id] = $(".lvl2 button[aria-pressed=true]", t)?.dataset.l || s.levels[0]; t.setAttribute("aria-pressed", !!sel[id]); }
    count();
  };
  $("#pick").onkeydown = e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches(".tile")) { e.preventDefault(); e.target.click(); } };
  $("#pgo").onclick = () => { save(K.me, sel); location.reload(); };
  $("#pclear").onclick = () => { Object.keys(sel).forEach(k => delete sel[k]); $$(".tile").forEach(t => t.setAttribute("aria-pressed", "false")); count(); };
  count();
}

/* ---------- formulas hub ---------- */
function formulas() {
  topbar("", "formulas");
  const mine = new Set(mySubs().map(s => s.id));
  const subs = [...H.subjects].sort((a, b) => mine.has(b.id) - mine.has(a.id));
  $("#fgrid").innerHTML = subs.map(s => {
    const has = (window.FSHEETS || []).includes(s.id);
    const bl = s.booklets.map(b => `<a class="btn sm solid" href="${esc(b.u)}" target="_blank" rel="noopener">${esc(b.l.replace(/ formula booklet| data booklet.*| formulae booklet/i, "") || b.l)} booklet</a>`).join("");
    const txt = s.booklets.length ? "Official IB booklet" + (s.booklets.length > 1 ? "s" : "") + " you get in the exam." : /de|es|eng/.test(s.id) ? "No formula booklet in language subjects." : "No official booklet: learn the formulas.";
    return `<article class="fcard" style="--lc:var(--${s.id})"><h3>${esc(s.name)}</h3><p>${txt}</p><div class="acts">${bl}${has ? `<a class="btn sm" href="${s.id}.html#formulas">Typed sheet</a>` : ""}</div></article>`;
  }).join("");
}

/* ---------- subject page ---------- */
function subject() {
  const P = window.PAGE, S = byId[P.id];
  document.documentElement.style.setProperty("--c", `var(--${S.id})`);
  let state = load(K.ck(S.id), {});
  let lvl = levelOf(S.id);
  topbar(S.id, "subject");

  function header() {
    const now = new Date(), ss = sessFor(S);
    $("#slvl").textContent = lvl;
    $("#sess").innerHTML = ss.map(x => `<span class="${x.E < now ? "done" : ""}"><b>${esc(x.l)} · ${fmtDay(x.S)} ${fmtTime(x.S)}</b>${esc(x.d)}</span>`).join("") +
      (!ss.length ? `<span><b>No exam date</b>Optional: add one for a countdown</span>` : "") +
      `<button class="btn sm" id="editd" type="button">${ss.length ? "Edit dates" : "Set exam date"}</button>`;
    const f = ss.find(x => x.E > now);
    $("#cd").textContent = !ss.length ? "practise any time" : f ? (f.S <= now ? "live now" : "in " + untilText(f.S, now)) : "done";
    const p = progress(S.id, itemsAt(P.units, lvl)), t = p.total || 1;
    $("#ring").style.setProperty("--p", p.s / t * 100); $("#ring").style.setProperty("--q", p.h / t * 100);
    $("#ringv").textContent = Math.round(p.s / t * 100) + "%";
    $("#tabck").textContent = p.s + "/" + p.total;
    $("#editd").onclick = editDates;
  }
  function levelUI() {
    const box = $("#lvlbox");
    if (S.levels.length < 2 || H.personal) { box.innerHTML = ""; return; }
    box.innerHTML = `<span>Your level</span><div class="lvl2" role="group" aria-label="Level">${S.levels.map(l => `<button type="button" data-l="${l}" aria-pressed="${l === lvl}">${l}</button>`).join("")}</div>` +
      (S.note && S.note[lvl] ? `<p class="lvlnote">${esc(S.note[lvl])}</p>` : "");
    $$("button", box).forEach(b => b.onclick = () => {
      lvl = b.dataset.l; const m = me() || {}; m[S.id] = lvl; save(K.me, m);
      levelUI(); header(); renderChecklist(); renderPapers();
    });
  }
  function editDates() {
    const rows = sessFor(S).length ? sessFor(S) : [{ l: "Paper 1", s: "", e: "", d: "" }];
    $("#datebox").innerHTML = `<div class="panel" style="margin-top:14px"><h2 style="font-size:18px">Your exam times for ${esc(S.short)}</h2>
      <p class="soft" style="font-size:14px;margin:4px 0 10px">Saved in this browser only, in your local time.</p><div id="drows">${rows.map(dateRow).join("")}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn sm" id="dadd" type="button">Add paper</button><button class="btn sm solid" id="dsave" type="button">Save</button><button class="btn sm" id="dreset" type="button">${H.personal ? "Reset to default" : "Clear dates"}</button></div></div>`;
    $("#dadd").onclick = () => $("#drows").insertAdjacentHTML("beforeend", dateRow({ l: "Paper", s: "", e: "", d: "" }));
    $("#dsave").onclick = () => {
      const v = $$(".drow").map(r => ({ l: $(".dl", r).value.trim() || "Paper", s: $(".ds", r).value, e: $(".de", r).value, d: $(".dd", r).value.trim() })).filter(x => x.s && x.e);
      const o = load(K.dates, {}); o[S.id] = v; save(K.dates, o); location.reload();
    };
    $("#dreset").onclick = () => { const o = load(K.dates, {}); delete o[S.id]; save(K.dates, o); location.reload(); };
  }
  const dateRow = x => `<div class="drow" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-top:8px">
     <input class="dl" type="text" aria-label="Paper name" value="${esc(x.l)}"><input class="ds" type="datetime-local" aria-label="Start" value="${esc(x.s)}">
     <input class="de" type="datetime-local" aria-label="End" value="${esc(x.e)}"><input class="dd" type="text" aria-label="Details" placeholder="e.g. 2 h · 60 marks" value="${esc(x.d)}"></div>`;

  /* tabs */
  const views = ["checklist", "notes", "formulas", "papers", "errors"].filter(v => $("#v-" + v));
  function route() {
    const h = location.hash.slice(1), el = h && document.getElementById(h);
    let v = views.includes(h) ? h : null;
    if (!v && el) v = h.startsWith("ck-") || h.startsWith("it-") ? "checklist" : $("#fsheet")?.contains(el) ? "formulas" : $("#notes").contains(el) ? "notes" : null;
    v = v || "checklist";
    views.forEach(n => { $("#v-" + n).classList.toggle("on", n === v); $("#t-" + n).setAttribute("aria-selected", n === v); });
    if (v === "notes" || v === "formulas") renderMath();
    if (!el || views.includes(h)) return;
    let p = el; while (p) { if (p.tagName === "DETAILS") p.open = true; if (p.classList?.contains("topic") && p.tagName === "DIV") p.classList.add("open"); p = p.parentElement; }
    if (h.startsWith("it-") || el.tagName === "TR" || el.tagName === "H3" || el.tagName === "P") { el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); }
    setTimeout(() => el.scrollIntoView({ block: "center" }), 40);
  }
  window.addEventListener("hashchange", route);

  /* checklist */
  let filter = "all", q = "";
  function renderChecklist() {
    const tips = P.tips || {};
    $("#cklist").innerHTML = P.units.map(u => {
      const tops = u.topics.filter(t => lvl === "HL" || !isHL(t.tag));
      if (!tops.length) return "";
      const ids = itemsAt([{ topics: tops }], lvl);
      return `<section class="unit"><h2>${esc(u.name.replace(/^.*?\/\/\s*/, ""))}<small>${ids.filter(i => state[i] === 2).length}/${ids.length} solid</small></h2>` + tops.map(t => {
        const its = t.items.filter(i => lvl === "HL" || !/\((?:A?HL)\)|HL only/.test(i[1]));
        const tids = its.map(i => i[0]), p = { s: tids.filter(i => state[i] === 2).length, h: tids.filter(i => state[i] === 1).length, total: tids.length };
        const note = P.notes && P.notes[t.num], tp = tips[t.num];
        return `<div class="topic" id="ck-${esc(t.num.replace(/[^\w]/g, "-"))}" data-k="${esc((t.num + " " + t.name + " " + its.map(i => i[1]).join(" ")).toLowerCase())}">
          <header role="button" tabindex="0" aria-expanded="false"><span class="num">${esc(t.num)}</span><span class="nm">${esc(t.name)}${t.tag ? ` <span class="tag">${esc(t.tag.replace(/[{}]/g, ""))}</span>` : ""}</span><span class="mini">${p.s}/${p.total}${meter(p)}</span></header>
          <ul>${its.map(([id, tx]) => `<li class="v${state[id] || 0}" data-id="${esc(id)}" id="it-${esc(id.replace(/[^\w-]/g, "-"))}"><button class="st3" type="button" data-v="${state[id] || 0}" aria-label="Status: ${["not yet", "shaky", "solid"][state[id] || 0]}. Tap to change"></button><span class="tx">${esc(tx)}</span></li>`).join("")}</ul>
          ${tp ? `<div class="watch"><b>Where marks are lost</b><ul>${tp.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}
          ${note ? `<div class="links"><a class="btn sm" href="#${esc(note)}">Open the notes</a></div>` : ""}</div>`;
      }).join("") + `</section>`;
    }).join("");
    mathIn($("#cklist"));
    applyFilter();
  }
  function applyFilter() {
    let shown = 0;
    $$(".topic", $("#cklist")).forEach(t => {
      let any = false;
      $$("li", t).forEach(li => {
        const v = state[li.dataset.id] || 0;
        const ok = (filter === "all" || (filter === "n" && v === 0) || (filter === "h" && v === 1) || (filter === "s" && v === 2)) && (!q || t.dataset.k.includes(q));
        li.classList.toggle("hide", !ok); if (ok) any = true;
      });
      t.classList.toggle("hide", !any); if (any) shown++;
      if ((q || filter !== "all") && any) t.classList.add("open");
    });
    $$(".unit", $("#cklist")).forEach(u => u.classList.toggle("hide", !$$(".topic:not(.hide)", u).length));
    $("#ckempty").classList.toggle("hide", shown > 0);
  }
  function wireChecklist() {
    const box = $("#cklist");
    box.addEventListener("click", e => {
      const b = e.target.closest(".st3");
      if (b) {
        const li = b.closest("li"), id = li.dataset.id, v = ((state[id] || 0) + 1) % 3;
        if (v) state[id] = v; else delete state[id];
        save(K.ck(S.id), state);
        b.dataset.v = v; li.className = "v" + v; b.setAttribute("aria-label", "Status: " + ["not yet", "shaky", "solid"][v] + ". Tap to change");
        const t = li.closest(".topic"), tids = $$("li", t).map(l => l.dataset.id);
        $(".mini", t).innerHTML = tids.filter(i => state[i] === 2).length + "/" + tids.length + meter({ s: tids.filter(i => state[i] === 2).length, h: tids.filter(i => state[i] === 1).length, total: tids.length });
        const u = t.closest(".unit"), uids = $$("li", u).map(l => l.dataset.id);
        $("h2 small", u).textContent = uids.filter(i => state[i] === 2).length + "/" + uids.length + " solid";
        header(); return;
      }
      const hd = e.target.closest(".topic>header");
      if (hd) { const t = hd.parentElement; t.classList.toggle("open"); hd.setAttribute("aria-expanded", t.classList.contains("open")); }
    });
    box.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches(".topic>header")) { e.preventDefault(); e.target.click(); } });
    $("#ckq").addEventListener("input", e => { q = e.target.value.trim().toLowerCase(); applyFilter(); });
    $$("#ckf button").forEach(b => b.addEventListener("click", () => { filter = b.dataset.f; $$("#ckf button").forEach(x => x.setAttribute("aria-pressed", x === b)); applyFilter(); }));
    $("#ckopen").addEventListener("click", () => {
      const open = !$$(".topic.open", box).length;
      $$(".topic", box).forEach(t => t.classList.toggle("open", open));
      $("#ckopen").textContent = open ? "Collapse all" : "Expand all";
    });
  }

  /* notes + maths */
  let mathDone = false;
  function mathIn(el) { if (el && window.renderMathInElement) renderMathInElement(el, { delimiters: [{ left: "\\[", right: "\\]", display: true }, { left: "\\(", right: "\\)", display: false }], throwOnError: false }); }
  function renderMath() {
    if (mathDone || !window.renderMathInElement) return;
    mathDone = true;
    ["#notes", "#fsheet"].forEach(sel => mathIn($(sel)));
  }
  window.addEventListener("katexready", () => { mathIn($("#cklist")); if ($(".view.on #notes, .view.on #fsheet")) renderMath(); });
  function openNote(id) {
    const el = document.getElementById(id); let p = el;
    while (p) { if (p.tagName === "DETAILS") p.open = true; p = p.parentElement; }
    setTimeout(() => el.scrollIntoView({ block: "start" }), 30);
  }
  function wireNotes() {
    const root = $("#notes"), tops = $$("details.topic, details.fold", root);
    tops.forEach(t => t._k = ((t.dataset.title || "") + " " + (t.dataset.keywords || "") + " " + t.textContent).toLowerCase());
    root.addEventListener("click", e => {
      const a = e.target.closest("a[href^='#']"); if (!a) return;
      const id = a.getAttribute("href").slice(1);
      if (document.getElementById(id) && root.contains(document.getElementById(id))) { e.preventDefault(); location.hash = id; }
    });
    $("#nq").addEventListener("input", e => {
      const terms = e.target.value.trim().toLowerCase().split(/\s+/).filter(Boolean); let n = 0;
      tops.forEach(t => { const hit = !terms.length || terms.every(w => t._k.includes(w)); t.classList.toggle("hide", !hit); if (terms.length && hit) { t.open = true; n++; } });
      $$("section.block", root).forEach(s => { const ts = $$("details.topic, details.fold", s); s.classList.toggle("hide", terms.length > 0 && ts.length > 0 && ts.every(t => t.classList.contains("hide"))); });
      $(".index", root)?.classList.toggle("hide", terms.length > 0);
      $("#nmeta").textContent = terms.length ? n + (n === 1 ? " section matches" : " sections match") : "";
      if (!terms.length) tops.forEach(t => t.open = false);
    });
    $("#nopen").addEventListener("click", () => {
      const open = !tops.some(t => t.open); tops.forEach(t => t.open = open);
      $("#nopen").textContent = open ? "Collapse all" : "Expand all"; renderMath();
    });
  }

  /* formulas */
  function renderFormulas() {
    const box = $("#fblinks"); if (!box) return;
    const bl = S.booklets.filter(b => !b.lvl || b.lvl === lvl).concat(S.booklets.filter(b => b.lvl && b.lvl !== lvl));
    box.innerHTML = bl.length ? bl.map(b => `<a href="${esc(b.u)}" target="_blank" rel="noopener">${esc(b.l)}</a>`).join("") : `<p class="note">IB gives no official formula booklet for ${esc(S.name)}. The typed sheet below is what you need to learn.</p>`;
  }

  /* papers + resources */
  function renderPapers() {
    const done = load(K.pp(S.id), {}), rows = (P.papers && (P.papers[lvl.toLowerCase()] || P.papers.sl)) || [];
    const pid = r => [lvl, r.sess, r.tz, r.p].join("|");
    $("#plvl").textContent = lvl;
    $("#ptab").innerHTML = rows.length ? `<div class="scroll"><table class="ptable"><thead><tr><th>Session</th><th>Zone</th><th>Paper</th><th>Question paper</th><th>Markscheme</th><th>Done timed</th></tr></thead><tbody>` +
      rows.map(r => `<tr class="${done[pid(r)] ? "done" : ""}"><td class="nowrap">${esc(r.sess.replace("November", "Nov"))}</td><td>${esc(r.tz || "–")}</td><td class="nowrap">${esc(r.p)}</td>
        <td>${r.paper ? `<a href="${esc(r.paper)}" target="_blank" rel="noopener">Open</a>` : '<span class="soft">–</span>'}</td><td>${r.ms ? `<a href="${esc(r.ms)}" target="_blank" rel="noopener">Open</a>` : '<span class="soft">–</span>'}</td>
        <td><input type="checkbox" data-p="${esc(pid(r))}" ${done[pid(r)] ? "checked" : ""} aria-label="Done ${esc(r.sess)} ${esc(r.p)}"></td></tr>`).join("") + `</tbody></table></div>` : `<p class="empty">No papers listed for this level.</p>`;
    const ex = (P.extras && P.extras.extra) || [], ln = (P.extras && P.extras.links) || [];
    $("#res").innerHTML = (ex.length || ln.length) ? `<div class="reslist">` + ex.map(x => `<a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.l)}<small>IB documents archive</small></a>`).join("") +
      ln.map(x => `<a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.l)}<small>Community notes</small></a>`).join("") + `</div>` : `<p class="empty">Nothing extra in the index for this subject.</p>`;
  }
  function wirePapers() {
    $("#ptab").addEventListener("change", e => {
      const c = e.target.closest("input[data-p]"); if (!c) return;
      const d = load(K.pp(S.id), {}); if (c.checked) d[c.dataset.p] = Date.now(); else delete d[c.dataset.p];
      save(K.pp(S.id), d); c.closest("tr").classList.toggle("done", c.checked);
    });
  }

  /* error log */
  function renderErrors() {
    const list = load(K.el(S.id), []), now = Date.now();
    $("#elist").innerHTML = list.length ? list.slice().reverse().map(e => `<div class="ent${e.fixed ? " fixed" : ""}" data-t="${e.t}">
      <div class="top"><span><b>${esc(e.topic || "General")}</b> · ${new Date(e.t).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>
      <span>${e.fixed ? "Fixed on redo" : e.redo <= now ? '<span class="due">Redo it cold now</span>' : "Redo from " + new Date(e.redo).toLocaleString("en-GB", { weekday: "short", hour: "2-digit", minute: "2-digit" })}</span></div>
      <p><b>Wrong:</b> ${esc(e.what)}</p>${e.why ? `<p><b>Why:</b> ${esc(e.why)}</p>` : ""}${e.fix ? `<p><b>Fix:</b> ${esc(e.fix)}</p>` : ""}
      <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><button class="btn sm" data-act="fix" type="button">${e.fixed ? "Mark not fixed" : "Got it right on redo"}</button><button class="btn sm" data-act="del" type="button">Delete</button></div></div>`).join("")
      : `<p class="empty">Nothing logged yet. After every session, write one line: what you got wrong and why.</p>`;
    $("#tabel").textContent = list.filter(e => !e.fixed).length || "";
  }
  function wireErrors() {
    $("#etopic").innerHTML = `<option value="">General</option>` + P.units.flatMap(u => u.topics).map(t => `<option>${esc((t.num === "★" ? "" : t.num + " ") + t.name)}</option>`).join("");
    $("#eform").addEventListener("submit", e => {
      e.preventDefault();
      const what = $("#ewhat").value.trim(); if (!what) { $("#ewhat").focus(); return; }
      const list = load(K.el(S.id), []), t = Date.now();
      list.push({ t, topic: $("#etopic").value, what, why: $("#ewhy").value.trim(), fix: $("#efix").value.trim(), redo: t + DAY, fixed: false });
      save(K.el(S.id), list); e.target.reset(); renderErrors();
    });
    $("#elist").addEventListener("click", e => {
      const b = e.target.closest("button[data-act]"); if (!b) return;
      const t = +b.closest(".ent").dataset.t; let list = load(K.el(S.id), []);
      if (b.dataset.act === "del") list = list.filter(x => x.t !== t); else list.forEach(x => { if (x.t === t) x.fixed = !x.fixed; });
      save(K.el(S.id), list); renderErrors();
    });
  }

  levelUI(); header(); setInterval(header, 30000);
  renderChecklist(); wireChecklist(); wireNotes(); renderFormulas(); renderPapers(); wirePapers(); renderErrors(); wireErrors();
  route();
}

window.HYE_INIT = page => ({ home, subject, formulas })[page]();
}
