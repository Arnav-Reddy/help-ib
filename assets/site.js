{
const H = window.HYE;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const K = { me: "hib-me", dates: "hib-dates", ck: id => "hib-ck-" + id, pp: id => "hib-pp-" + id, el: id => "hib-el-" + id };
const ist = s => s ? new Date(s + ":00+05:30") : null;
const DAY = 86400000;
const fmtDay = d => d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
const fmtTime = d => d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" });
const isHL = t => /\bA?HL\b/.test(t || "");

/* the viewer's subjects and levels: { bm: "SL", math: "HL", ... } */
const me = () => load(K.me, null);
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

/* ---------- top bar + search palette ---------- */
const LOGO = `<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><rect x="1" y="10" width="24" height="6" rx="3" fill="var(--math)"/><circle cx="13" cy="13" r="7" fill="var(--bg)" stroke="var(--ink)" stroke-width="3.5"/></svg>`;
function topbar(cur, page) {
  const el = $("#topbar"); if (!el) return;
  const mac = /Mac|iPhone|iPad/.test(navigator.platform || "");
  el.innerHTML = `<a class="brand" href="index.html">${LOGO}<b>help-ib</b></a>
    <nav class="navlinks" aria-label="Main"><a href="index.html"${page === "home" ? ' aria-current="page"' : ""}>My line</a><a href="formulas.html"${page === "formulas" ? ' aria-current="page"' : ""}>Formulas</a>
    <button class="sbtn" type="button" id="sopen"><span>Search every subject</span><kbd>${mac ? "⌘" : "Ctrl"} K</kbd></button></nav>
    <nav class="lines" aria-label="Subjects">` + mySubs().map(s => `<a href="${s.id}.html" style="--lc:var(--${s.id})"${s.id === cur ? ' aria-current="page"' : ""}>${esc(s.short)}</a>`).join("") + `</nav>`;
  $("#sopen").onclick = openPal;
}
let palSel = 0, palRes = [];
function openPal() {
  let p = $("#pal");
  if (!p) {
    document.body.insertAdjacentHTML("beforeend", `<div class="pal" id="pal" role="dialog" aria-modal="true" aria-label="Search"><div class="box">
      <input id="palq" type="search" placeholder="Search topics and notes in every subject" autocomplete="off" aria-label="Search">
      <ul id="pall" role="listbox"></ul><div class="hint"><span><kbd>↑</kbd> <kbd>↓</kbd> move</span><span><kbd>Enter</kbd> open</span><span><kbd>Esc</kbd> close</span></div></div></div>`);
    p = $("#pal");
    p.addEventListener("click", e => { if (e.target === p) closePal(); });
    $("#palq").addEventListener("input", palSearch);
    $("#palq").addEventListener("keydown", e => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); palSel = Math.max(0, Math.min(palRes.length - 1, palSel + (e.key === "ArrowDown" ? 1 : -1))); palDraw(); }
      if (e.key === "Enter" && palRes[palSel]) location.href = palRes[palSel].u;
      if (e.key === "Escape") closePal();
    });
  }
  p.classList.add("on"); $("#palq").value = ""; $("#palq").focus(); palSearch();
}
function closePal() { $("#pal")?.classList.remove("on"); }
function palSearch() {
  const q = $("#palq").value.trim().toLowerCase(), terms = q.split(/\s+/).filter(Boolean);
  const pool = window.SEARCH || [];
  const mine = new Set(mySubs().map(s => s.id));
  const score = r => (terms.every(t => r.n.toLowerCase().includes(t)) ? 4 : 0) + (mine.has(r.s) ? 2 : 0) + (r.t === "t" ? 1 : 0);
  palRes = (terms.length ? pool.filter(r => terms.every(t => r.k.includes(t))) : pool.filter(r => r.t === "s"))
    .sort((a, b) => score(b) - score(a)).slice(0, 40);
  palSel = 0; palDraw();
}
function palDraw() {
  $("#pall").innerHTML = palRes.length ? palRes.map((r, i) => `<li><a href="${esc(r.u)}" role="option" aria-selected="${i === palSel}" style="--lc:var(--${r.s})"><i></i><span>${esc(r.n)}</span><small>${esc(byId[r.s].short)} · ${r.t === "s" ? "subject" : r.t === "t" ? "checklist" : r.t === "f" ? "formulas" : "notes"}</small></a></li>`).join("")
    : `<li class="empty" style="padding:16px">No matches. Try a shorter word.</li>`;
  $("#pall [aria-selected=true]")?.scrollIntoView({ block: "nearest" });
}
document.addEventListener("keydown", e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openPal(); }
});

/* ---------- home ---------- */
function home() {
  topbar("", "home");
  const m = me();
  if (!m || !Object.keys(m).length) return picker();
  $("#picker").classList.add("hide"); $("#dash").classList.remove("hide");
  const subs = mySubs();
  const nextEl = $("#next");
  function tick() {
    const now = new Date(), up = allSessions(subs).find(x => x.E > now);
    if (!up) { nextEl.innerHTML = `<div class="lab">No more papers on your line</div><div class="big">Done</div>`; return; }
    const live = up.S <= now;
    nextEl.style.setProperty("--c", `var(--${up.sub.id})`);
    nextEl.innerHTML = `<div class="lab">${live ? "Happening now" : "Next paper in"}</div><div class="big">${live ? "Live" : untilText(up.S, now)}</div><div class="what"><b>${esc(up.sub.short)} ${esc(levelOf(up.sub.id))}</b> ${esc(up.l)} · ${fmtDay(up.S)} ${fmtTime(up.S)}</div>`;
  }
  tick(); setInterval(tick, 30000);
  const n = allSessions(subs).length;
  $("#dsub").textContent = `${subs.length} subjects, ${n} papers on your line. Tap a station to open its checklist.`;
  const now = new Date();
  const order = [...subs].sort((a, b) => (firstStart(a) || 9e15) - (firstStart(b) || 9e15));
  $("#cards").innerHTML = order.map(s => {
    const lv = levelOf(s.id), p = progress(s.id), f = firstStart(s), le = lastEnd(s);
    const days = f ? Math.ceil((new Date(f.toDateString()) - new Date(now.toDateString())) / DAY) : null;
    const dtxt = !f ? "date not set" : le < now ? "done" : days <= 0 ? "today" : days === 1 ? "tomorrow" : "in " + days + " days";
    const when = f ? sessFor(s).map(x => `<b>${esc(x.l)}</b> ${fmtDay(x.S)} ${fmtTime(x.S)}`).join("<br>") : `<b>No date yet.</b> Set it on the subject page.`;
    const due = dueErrors(s.id);
    return `<article class="card${le && le < now ? " past" : ""}" style="--lc:var(--${s.id})">
      <h3>${esc(s.name)} <small>${esc(lv)}</small></h3>
      <div><span class="days">${dtxt}</span>${(s.assumed || s.guess) && !s.edited ? ' <span class="soft" style="font-size:13px">' + (s.guess ? "scope assumed" : "times assumed") + "</span>" : ""}</div>
      <div class="when">${when}</div>
      ${meter(p)}
      <div class="mstat"><span><span class="dot s"></span> <b>${p.s}</b> solid</span><span><span class="dot h"></span> <b>${p.h}</b> shaky</span><span><span class="dot n"></span> <b>${p.n}</b> not yet</span></div>
      ${due ? `<div class="soft" style="font-size:14px"><b style="color:var(--bad)">${due}</b> error-log ${due === 1 ? "item" : "items"} due for a cold redo</div>` : ""}
      <div class="acts"><a class="btn sm solid" href="${s.id}.html#checklist">Checklist</a><a class="btn sm" href="${s.id}.html#notes">Notes</a><a class="btn sm" href="${s.id}.html#papers">Papers</a></div></article>`;
  }).join("");
  $("#plist").innerHTML = allSessions(subs).map(x => `<li style="--lc:var(--${x.sub.id})" class="${x.E < now ? "soft" : ""}"><span class="t">${fmtDay(x.S)}</span><span><span class="tag">${esc(x.sub.short)}</span> ${esc(x.l)} <span class="soft">· ${esc(x.d)}</span></span><span class="t">${fmtTime(x.S)}</span></li>`).join("") +
    subs.filter(s => !firstStart(s)).map(s => `<li style="--lc:var(--${s.id})"><span class="t">TBC</span><span><span class="tag">${esc(s.short)}</span> no date yet</span><a href="${s.id}.html" class="t">Set</a></li>`).join("");
  $("#legend").innerHTML = subs.map(s => `<span style="--lc:var(--${s.id})"><i></i>${esc(s.short)} ${esc(levelOf(s.id))}${!firstStart(s) ? " (no date yet)" : ""}</span>`).join("");
  $("#edit").onclick = () => { $("#dash").classList.add("hide"); picker(true); };
  drawMap(subs);
}

function picker(editing) {
  const box = $("#picker"); box.classList.remove("hide");
  const m = me() || {};
  const sel = Object.assign({}, m);
  $("#ptitle").textContent = editing ? "Change your subjects" : "Pick your subjects";
  const groups = [...new Set(H.subjects.map(s => s.group))];
  $("#pick").innerHTML = H.subjects.map(s => `<div class="tile" role="button" tabindex="0" aria-pressed="${!!sel[s.id]}" data-id="${s.id}" style="--lc:var(--${s.id})">
      <div class="row1"><span class="glyph"><i></i><b></b></span><span class="tick"></span></div>
      <div><h3>${esc(s.name)}</h3><p>${esc(s.group)}</p></div>
      ${s.levels.length > 1 ? `<div class="lvl2" role="group" aria-label="Level">${s.levels.map(l => `<button type="button" data-l="${l}" aria-pressed="${(sel[s.id] || s.levels[s.levels.length - 1]) === l}">${l}</button>`).join("")}</div>` : `<div class="lvl2"><button type="button" aria-pressed="true" disabled>${s.levels[0]}</button></div>`}
    </div>`).join("");
  const count = () => { const n = Object.keys(sel).length; $("#pcount").textContent = n ? `${n} selected` : "Choose at least one"; $("#pgo").disabled = !n; };
  $("#pick").onclick = e => {
    const t = e.target.closest(".tile"); if (!t) return;
    const id = t.dataset.id, s = byId[id], b = e.target.closest(".lvl2 button");
    if (b && !b.disabled) {
      $$(".lvl2 button", t).forEach(x => x.setAttribute("aria-pressed", x === b));
      sel[id] = b.dataset.l; t.setAttribute("aria-pressed", "true");
    } else if (!b) {
      if (sel[id]) delete sel[id]; else sel[id] = $(".lvl2 button[aria-pressed=true]", t)?.textContent || s.levels[0];
      t.setAttribute("aria-pressed", !!sel[id]);
    }
    count();
  };
  $("#pick").onkeydown = e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches(".tile")) { e.preventDefault(); e.target.click(); } };
  $("#pgo").onclick = () => { save(K.me, sel); location.reload(); };
  $("#pall2").onclick = () => { H.subjects.forEach(s => { if (!sel[s.id]) sel[s.id] = s.levels[s.levels.length - 1]; }); $$(".tile").forEach(t => t.setAttribute("aria-pressed", "true")); count(); };
  count();
}

function drawMap(subs) {
  const svg = $("#map");
  const days = Math.round((new Date(H.end) - new Date(H.start)) / DAY) + 1;
  const d0 = ist(H.start + "T00:00");
  const st = [];
  allSessions(subs).forEach(x => {
    const di = Math.floor((x.S - d0) / DAY);
    let g = st.find(t => t.di === di); if (!g) st.push(g = { di, subs: [] });
    let sg = g.subs.find(q => q.sub === x.sub); if (!sg) g.subs.push(sg = { sub: x.sub, papers: [] });
    sg.papers.push(x.l.replace("Paper ", "P").replace("Listening", "L").replace("Reading", "R").replace("Writing", "W"));
  });
  st.sort((a, b) => a.di - b.di);
  const draw = () => {
    const W = svg.clientWidth || 800, now = new Date();
    const frac = Math.max(0, Math.min(days, (now - d0) / DAY));
    let h = "";
    if (W >= 640) {
      const L = 36, R = W - 36, Y = 120, Hh = 250, step = (R - L) / (days - 1), X = d => L + d * step;
      svg.setAttribute("height", Hh); svg.style.height = Hh + "px";
      for (let d = 0; d < days; d++) {
        const dt = new Date(d0.getTime() + d * DAY), wk = [0, 6].includes(new Date(dt.getTime() + 5.5 * 3600000).getUTCDay());
        h += `<line x1="${X(d)}" y1="${Y - 6}" x2="${X(d)}" y2="${Y + 6}" stroke="var(--soft)" stroke-width="1.5"/>`;
        h += `<text x="${X(d)}" y="${Hh - 30}" text-anchor="middle" font-size="13" font-weight="700" fill="${wk ? "var(--soft)" : "var(--ink)"}">${dt.toLocaleDateString("en-GB", { day: "numeric", timeZone: "Asia/Kolkata" })}</text>`;
        h += `<text x="${X(d)}" y="${Hh - 13}" text-anchor="middle" font-size="12" fill="var(--soft)">${dt.toLocaleDateString("en-GB", { weekday: "narrow", timeZone: "Asia/Kolkata" })}</text>`;
      }
      h += `<line x1="${L}" y1="${Y}" x2="${R}" y2="${Y}" stroke="var(--ink)" stroke-width="9" stroke-linecap="round"/>`;
      h += `<line x1="${L}" y1="${Y}" x2="${X(Math.min(frac, days - 1))}" y2="${Y}" stroke="var(--soft)" stroke-width="9" stroke-linecap="round" opacity=".55"/>`;
      st.forEach((g, i) => {
        const x = X(g.di), n = g.subs.length, up = i % 2 === 0, w = 22 + (n - 1) * 22;
        h += `<rect x="${x - w / 2}" y="${Y - 11}" width="${w}" height="22" rx="11" fill="var(--bg)" stroke="var(--ink)" stroke-width="3"/>`;
        g.subs.forEach((q, j) => { h += `<a class="st" href="${q.sub.id}.html#checklist"><circle cx="${x - (n - 1) * 11 + j * 22}" cy="${Y}" r="7" fill="var(--${q.sub.id})" stroke="var(--bg)" stroke-width="2"><title>${esc(q.sub.name)}</title></circle></a>`; });
        const ly = up ? Y - 26 - (n - 1) * 17 : Y + 34;
        g.subs.forEach((q, j) => { h += `<text x="${x}" y="${ly + j * 17}" text-anchor="middle" font-size="13"><tspan font-weight="800" fill="var(--ink)">${esc(q.sub.short)}</tspan><tspan fill="var(--soft)"> ${esc(q.papers.join("+"))}</tspan></text>`; });
      });
      if (frac < days) {
        const yx = X(Math.min(frac, days - 1)), near = st.findIndex(g => Math.abs(g.di - frac) < 1.6), below = near >= 0 && near % 2 === 0;
        h += `<g class="you"><circle cx="${yx}" cy="${Y}" r="12" fill="none" stroke="var(--ink)" stroke-width="2.5"/></g>`;
        if (near < 0 || Math.abs(st[near].di - frac) > 0.45) h += `<text x="${Math.max(L + 34, yx)}" y="${below ? Y + 34 : Y - 26}" text-anchor="middle" font-size="13" font-weight="800" fill="var(--ink)">You are here</text>`;
      }
    } else {
      const T = 28, rowH = 46, Hh = T * 2 + (days - 1) * rowH, X0 = 70, Y = d => T + d * rowH;
      svg.setAttribute("height", Hh); svg.style.height = Hh + "px";
      h += `<line x1="${X0}" y1="${T}" x2="${X0}" y2="${Y(days - 1)}" stroke="var(--ink)" stroke-width="9" stroke-linecap="round"/>`;
      h += `<line x1="${X0}" y1="${T}" x2="${X0}" y2="${Y(Math.min(frac, days - 1))}" stroke="var(--soft)" stroke-width="9" stroke-linecap="round" opacity=".55"/>`;
      for (let d = 0; d < days; d++) h += `<text x="${X0 - 18}" y="${Y(d) + 5}" text-anchor="end" font-size="13" fill="var(--soft)">${fmtDay(new Date(d0.getTime() + d * DAY)).replace(/ \w+$/, "")}</text>`;
      st.forEach(g => {
        const y = Y(g.di), n = g.subs.length;
        h += `<rect x="${X0 - 11}" y="${y - 11}" width="22" height="${22 + (n - 1) * 22}" rx="11" fill="var(--bg)" stroke="var(--ink)" stroke-width="3"/>`;
        g.subs.forEach((q, j) => { h += `<a class="st" href="${q.sub.id}.html#checklist"><circle cx="${X0}" cy="${y + j * 22}" r="7" fill="var(--${q.sub.id})" stroke="var(--bg)" stroke-width="2"/><text x="${X0 + 22}" y="${y + j * 22 + 5}" font-size="14"><tspan font-weight="800" fill="var(--ink)">${esc(q.sub.short)}</tspan><tspan fill="var(--soft)"> ${esc(q.papers.join(" + "))}</tspan></text></a>`; });
      });
      if (frac < days) h += `<g class="you"><circle cx="${X0}" cy="${Y(Math.min(frac, days - 1))}" r="12" fill="none" stroke="var(--ink)" stroke-width="2.5"/></g>`;
    }
    svg.innerHTML = h;
  };
  const ro = new ResizeObserver(draw); ro.observe(svg);
  setInterval(draw, 300000);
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
      (!ss.length ? `<span><b>No exam date yet</b>Add yours so the countdown works</span>` : "") +
      `<button class="btn sm" id="editd" type="button">${ss.length ? "Edit dates" : "Set exam date"}</button>`;
    const f = ss.find(x => x.E > now);
    $("#cd").textContent = !ss.length ? "no date yet" : f ? (f.S <= now ? "live now" : "in " + untilText(f.S, now)) : "done";
    const p = progress(S.id, itemsAt(P.units, lvl)), t = p.total || 1;
    $("#ring").style.setProperty("--p", p.s / t * 100); $("#ring").style.setProperty("--q", p.h / t * 100);
    $("#ringv").textContent = Math.round(p.s / t * 100) + "%";
    $("#tabck").textContent = p.s + "/" + p.total;
    $("#editd").onclick = editDates;
  }
  function levelUI() {
    const box = $("#lvlbox");
    if (S.levels.length < 2) { box.innerHTML = ""; return; }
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
      <p class="soft" style="font-size:14px;margin:4px 0 10px">Saved in this browser only. Times are IST.</p><div id="drows">${rows.map(dateRow).join("")}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn sm" id="dadd" type="button">Add paper</button><button class="btn sm solid" id="dsave" type="button">Save</button><button class="btn sm" id="dreset" type="button">Reset to default</button></div></div>`;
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
    const h = location.hash.slice(1);
    let v = views.includes(h) ? h : null, target = null;
    if (!v && h) {
      if (h.startsWith("ck-") && document.getElementById(h)) { v = "checklist"; target = h; }
      else if (document.getElementById(h) && $("#notes").contains(document.getElementById(h))) { v = "notes"; target = h; }
    }
    v = v || "checklist";
    views.forEach(n => { $("#v-" + n).classList.toggle("on", n === v); $("#t-" + n).setAttribute("aria-selected", n === v); });
    if (v === "notes" || v === "formulas") renderMath();
    if (target && v === "notes") openNote(target);
    if (target && v === "checklist") { const t = document.getElementById(target); t.classList.add("open"); setTimeout(() => t.scrollIntoView({ block: "start" }), 30); }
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
          <ul>${its.map(([id, tx]) => `<li class="v${state[id] || 0}" data-id="${esc(id)}"><button class="st3" type="button" data-v="${state[id] || 0}" aria-label="Status: ${["not yet", "shaky", "solid"][state[id] || 0]}. Tap to change"></button><span class="tx">${esc(tx)}</span></li>`).join("")}</ul>
          ${tp ? `<div class="watch"><b>Where marks are lost</b><ul>${tp.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}
          ${note ? `<div class="links"><a class="btn sm" href="#${esc(note)}">Open notes</a></div>` : ""}</div>`;
      }).join("") + `</section>`;
    }).join("");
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
  function renderMath() {
    if (mathDone || !window.renderMathInElement) return;
    mathDone = true;
    ["#notes", "#fsheet"].forEach(sel => { const el = $(sel); if (el) renderMathInElement(el, { delimiters: [{ left: "\\[", right: "\\]", display: true }, { left: "\\(", right: "\\)", display: false }], throwOnError: false }); });
  }
  window.addEventListener("katexready", () => { if ($(".view.on #notes, .view.on #fsheet")) renderMath(); });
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
      if (document.getElementById(id) && root.contains(document.getElementById(id))) { e.preventDefault(); history.replaceState(null, "", "#" + id); openNote(id); }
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
