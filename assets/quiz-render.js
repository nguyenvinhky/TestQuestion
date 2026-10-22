/* DOM rendering for the quiz. Reads Q.state and calls Q.* handlers.
   Loaded after quiz-app.js; boots the app at the bottom via Q.init().
   Visual design: "Bộ thẻ học" (see docs/design-guidelines.md). */
"use strict";
const R = (window.R = {});
const app = () => document.getElementById("app");
const sheetRoot = () => document.getElementById("sheet-root");
const esc = (s) => (s || "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
const HICON = { "5s": "layers", esd: "bolt", "phan-i": "shield", all: "target" };
const SHORT = { "5s": "5S", esd: "ESD", "phan-i": "QT" };
const SVG_P = {
  layers: '<path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="m3 13 9 5 9-5"/><path d="m3 17 9 5 9-5"/>',
  bolt: '<path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z"/>',
  shield: '<path d="M12 3 5 6v6c0 4 3 7 7 9 4-2 7-5 7-9V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4"/>',
  deck: '<rect x="7" y="3" width="13" height="15" rx="2"/><path d="M4 7v12a2 2 0 0 0 2 2h10"/>',
  arrow: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  left: '<path d="m15 6-6 6 6 6"/>', right: '<path d="m9 6 6 6-6 6"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>', check: '<path d="m5 12 5 5 9-10"/>',
  grid: '<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/>',
  flame: '<path d="M12 22c4 0 7-2.7 7-6.8 0-4.2-3.3-6.7-4.6-10.2-.3 2.4-1.7 3.8-3 4.6C11 7.4 10 5 8.3 3.2 8.6 7.6 5 10.2 5 15.2 5 19.3 8 22 12 22Z"/>',
  redo: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  up: '<path d="m6 15 6-6 6 6"/>',
  bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.6 1 2.5h6c0-.9.3-1.7 1-2.5A6 6 0 0 0 12 3Z"/>',
  moon: '<path d="M21 12.8A8 8 0 1 1 11.2 3 6.5 6.5 0 0 0 21 12.8Z"/>',
  sun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19"/>',
};
const svg = (n, w = 20) => `<svg class="ic" width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${SVG_P[n]}</svg>`;
// Q.ALL.count is a hard-coded label; show the real number of questions instead.
const totalCount = () => Q.TOPICS.reduce((a, t) => a + t.count, 0);
const topicName = (t) => (t.aggregate ? "Thi tổng hợp" : t.label);

// opt.still: no slide-in (swapping one sheet for the next); opt.locked: tapping outside does not close it.
function mountSheet(html, opt = {}) {
  sheetRoot().innerHTML =
    `<div class="overlay ${opt.still ? "still" : ""}" ${opt.locked ? "" : `onclick="if(event.target===this)R.closeSheet()"`}><div class="sheet" role="dialog" aria-modal="true">${html}</div></div>`;
}
R.closeSheet = () => (sheetRoot().innerHTML = "");
// Called right after the theme flips: colours cross-fade while "theming" is on, the icon spins in.
R.refreshTheme = () => {
  const root = document.documentElement;
  root.classList.add("theming");
  clearTimeout(R._themeT); R._themeT = setTimeout(() => root.classList.remove("theming"), 450);
  const b = document.getElementById("theme-btn");
  if (b) b.innerHTML = svg(Q.P().theme === "dark" ? "sun" : "moon").replace('class="ic"', 'class="ic spin"');
};
// Average of the best scores of the topics tried so far (null before any run).
const overallBest = () => {
  const P = Q.P(), tried = Q.TOPICS.filter((t) => P.progress[t.key]);
  return tried.length ? Math.round(tried.reduce((a, t) => a + (P.progress[t.key].best || 0), 0) / tried.length) : null;
};
const iconBtn = (icon, onclick, label, cls = "") => `<button class="ibtn ${cls}" onclick="${onclick}" aria-label="${label}">${svg(icon, 18)}</button>`;

/* ---------------- HOME ---------------- */
R.home = () => {
  const P = Q.P();
  const prog = (k) => P.progress[k];
  const best = (k) => (prog(k) && prog(k).best) || 0;
  const attempted = Q.TOPICS.filter((t) => prog(t.key));
  const overall = overallBest() || 0;
  const wrongTotal = new Set(Q.TOPICS.flatMap((t) => P.wrong[t.key] || [])).size;
  const h = new Date().getHours();
  const hello = h < 11 ? "Chào buổi sáng" : h < 18 ? "Chào buổi chiều" : "Chào buổi tối";
  // Back from a run that raised a best score: that topic's bars grow from the old value, once.
  const hfx = R._homeFx; R._homeFx = null;
  const gained = (k) => (hfx && hfx.topic === k ? hfx : null);
  const barI = (k) => { const g = gained(k);
    return `<i class="${g ? "grow" : ""}" style="width:${best(k)}%${g ? `;--from:${g.from}%` : ""}"></i>`; };
  const delta = (k) => { const g = gained(k); return g ? `<span class="delta">+${g.to - g.from}%</span>` : ""; };
  const bigNow = attempted.length ? `${overall}<span>%</span>` : "–";
  const big = hfx && hfx.overallFrom !== overall && attempted.length
    ? `<div class="big swap"><span class="old" aria-hidden="true">${hfx.overallFrom == null ? "–" : `${hfx.overallFrom}<span>%</span>`}</span><span class="new">${bigNow}</span></div>`
    : `<div class="big">${bigNow}</div>`;

  const minibars = Q.TOPICS.map((t) => `<div class="minibar" data-topic="${t.key}"><span>${SHORT[t.key]}</span>
    <span class="bar">${barI(t.key)}</span>${prog(t.key) ? `<b>${best(t.key)}%</b>` : '<b class="none">–</b>'}</div>`).join("");
  const cta = wrongTotal
    ? `<button class="btn btn-ink btn-block" onclick="Q.start('all',{reviewOnly:true,mode:'test'})">${svg("redo", 18)} Ôn lại ${wrongTotal} câu sai</button>`
    : attempted.length ? "" : `<p class="empty-note">Chưa có lượt ôn nào. Chọn một bộ câu hỏi bên dưới để bắt đầu.</p>`;

  const deck = (t) => {
    const pr = prog(t.key);
    const right = pr ? `<span class="r">${delta(t.key)}<span class="pct">${best(t.key)}%</span></span>` : `<span class="new">Mới</span>`;
    return `<div class="deck" data-topic="${t.key}">
      <button class="dcard ${gained(t.key) ? "just" : ""}" onclick="Q.openSetup('${t.key}')">
        <span class="tile">${svg(HICON[t.key], 22)}</span>
        <span class="body">
          <span class="row1"><span>${t.label}</span>${right}</span>
          <small>${t.count} câu · ${esc(t.desc)}</small>
          <span class="bar">${barI(t.key)}</span>
        </span>
      </button></div>`;
  };
  const allBest = prog("all") ? ` · cao nhất ${best("all")}%` : "";

  app().innerHTML = `<div class="home">
    <header class="top">
      <div class="brand"><span class="mark">${svg("deck")}</span>Ôn tập trắc nghiệm</div>
      <button class="ibtn" id="theme-btn" onclick="Q.toggleTheme()" aria-label="Chế độ sáng/tối">${svg(P.theme === "dark" ? "sun" : "moon")}</button>
    </header>
    <section class="greet"><p>${hello}</p><h1>Hôm nay ôn<br>chủ đề nào?</h1></section>
    <section class="card summary">
      <div class="sum-top">
        <div><div class="lbl">Điểm cao nhất trung bình</div>
          ${big}</div>
        <div class="minibars">${minibars}</div>
      </div>
      ${cta}
    </section>
    <div class="sec-h"><h2>Bộ câu hỏi</h2><span>${totalCount()} câu</span></div>
    <div class="decks">
      <div class="deck feat" data-topic="all">
        <button class="dcard feat ${gained("all") ? "just" : ""}" onclick="Q.openSetup('all')">
          <span class="tile">${svg(HICON.all, 22)}</span>
          <span class="body"><span class="row1"><span>Thi tổng hợp</span>${delta("all")}</span>
            <small>${totalCount()} câu xen kẽ cả 3 chủ đề${allBest}</small></span>
          ${svg("arrow")}
        </button></div>
      ${Q.TOPICS.map(deck).join("")}
    </div>
  </div>`;
  R._shown = null;
  window.scrollTo(0, 0);
};

/* ---------------- SETUP SHEET ---------------- */
R._setup = {};
const startLabel = () => `Bắt đầu · ${R._setup.count} câu ${svg("arrow", 18)}`;
R.setup = (t, total, wrongCount) => {
  if (t.aggregate) total = Math.min(total, totalCount());
  R._setup = { topic: t.key, count: Math.min(20, total), shuffle: true, mode: "test" };
  const counts = [10, 20, 50, total].filter((v, i, a) => v <= total && a.indexOf(v) === i);
  const countBtns = counts.map((c) =>
    `<button class="${c === R._setup.count ? "on" : ""}" onclick="R.setPick('count',${c},this)">${c === total ? "Tất cả" : c}</button>`).join("");
  const review = wrongCount
    ? `<div class="notice">${svg("redo", 18)}<span>Bạn có ${wrongCount} câu sai lần trước</span>
        <button class="btn" onclick="Q.start('${t.key}',{reviewOnly:true,mode:'test'})">Ôn ngay</button></div>`
    : "";
  mountSheet(`<div class="grab"></div>
    <div class="s-head">
      <span class="tile">${svg(HICON[t.key], 24)}</span>
      <div><h2>${topicName(t)}</h2><p>${total} câu · ${esc(t.desc)}</p></div>
      ${iconBtn("x", "R.closeSheet()", "Đóng")}
    </div>
    ${review}
    <div class="field"><span class="lbl">Số câu</span><div class="counts">${countBtns}</div></div>
    <div class="field"><span class="lbl">Chế độ</span>
      <div class="modes">
        <button class="mode on" onclick="R.setPick('mode','test',this)"><b>${svg("check", 16)}Luyện tập</b><span>Biết đúng sai ngay sau mỗi câu</span></button>
        <button class="mode" onclick="R.setPick('mode','exam',this)"><b>${svg("clock", 16)}Thi thử</b><span>Chỉ chấm điểm khi nộp bài</span></button>
      </div></div>
    <div class="sw-row">
      <label for="shuffle-sw">Trộn thứ tự câu hỏi</label>
      <button class="switch on" id="shuffle-sw" role="switch" aria-checked="true" onclick="R.toggleSwitch(this)"></button>
    </div>
    <button class="btn btn-accent btn-lg btn-block start" id="start-btn" onclick="Q.start(R._setup.topic,R._setup)">${startLabel()}</button>`);
};
R.setPick = (f, v, btn) => {
  R._setup[f] = v;
  [...btn.parentElement.children].forEach((b) => b.classList.toggle("on", b === btn));
  if (f === "count") document.getElementById("start-btn").innerHTML = startLabel();
};
R.toggleSwitch = (sw) => { R._setup.shuffle = sw.classList.toggle("on"); sw.setAttribute("aria-checked", R._setup.shuffle); };

/* ---------------- QUIZ ---------------- */
// The feedback panel slides up once, on the render right after a question is graded.
// R._fx remembers which questions already played; it resets whenever Q.start builds a new question list.
R._fx = {};
R.quiz = () => {
  const S = Q.state, q = Q.cur(); if (!q) return;
  S.screen = "quiz"; // results screen flips this off so keyboard shortcuts stop there
  if (R._qs !== S.qs) {
    R._qs = S.qs; R._fx = {};
    // Q.finish overwrites the best score before results render, so remember the old one now.
    const pr = Q.P().progress[S.topic];
    R._prevBest = pr ? pr.best || 0 : null;
    R._prevOverall = overallBest(); // for the home screen's "score went up" animation
  }
  const t = Q.topicMeta(S.topic);
  const done = Object.keys(S.answered).length;
  const correct = Object.values(S.answered).filter((a) => a.correct).length;
  const a = S.answered[q.id];
  const graded = !!a && a.correct !== undefined;
  const practice = S.mode === "test" && !S.reviewing;
  const panel = practice && (graded || (q.type === "open" && S.openShown));
  const fx = panel && !R._fx[q.id];
  if (fx) R._fx[q.id] = true;
  const answerFx = fx && graded; // tick / shake / segment fill / streak bump play on this render only
  // Only scroll + animate the card when the question changes, not when re-rendering after a pick.
  // Stepping forward by one, the current card is kept so it can slide off the deck.
  const fresh = R._shown !== q.id;
  const outgoing = fresh && R._shown != null && S.i === R._lastI + 1 ? document.querySelector(".qmain .qcard") : null;
  R._shown = q.id; R._lastI = S.i;
  const mode = S.reviewing ? "Xem lại" : S.mode === "exam" ? "Thi thử" : "Luyện tập";
  app().innerHTML = `<div class="quiz-screen ${panel ? "has-fb" : ""}">
    <header class="qtop">
      ${iconBtn("x", "Q.home()", "Về trang chủ")}
      <div class="qtitle"><small>${topicName(t)} · ${mode}</small><b>Câu ${S.i + 1} / ${S.qs.length}</b></div>
      ${iconBtn("grid", "Q.navOpen()", "Danh sách câu", "nav-btn")}
    </header>
    ${progressHTML(answerFx)}
    <div class="qlayout">
      <main class="qmain">
        <div class="qstats">${statsInner(done, correct, answerFx && a.correct)}</div>
        <div class="deck"><article class="qcard ${fresh ? (outgoing ? "rise" : "in") : ""}">${cardInner(q, answerFx)}</article></div>
        ${panel ? feedbackPanel(q, a, fx) : `<footer class="abar">${actionInner(q)}</footer>`}
      </main>
      <aside class="side">${sideInner(done, correct)}</aside>
    </div>
  </div>`;
  if (outgoing) {
    // Re-attaching a node replays its animations, so strip the one-shot ones first.
    outgoing.classList.remove("in", "rise");
    outgoing.querySelectorAll(".fx, .shake, .pulse").forEach((e) => e.classList.remove("fx", "shake", "pulse"));
    outgoing.classList.add("out");
    outgoing.setAttribute("aria-hidden", "true");
    outgoing.querySelectorAll("button").forEach((b) => b.setAttribute("tabindex", "-1"));
    document.querySelector(".qmain .deck").appendChild(outgoing);
    outgoing.addEventListener("animationend", () => outgoing.remove());
    setTimeout(() => outgoing.remove(), 800); // fallback, e.g. reduced motion (hidden by CSS)
  }
  if (answerFx && a.correct && isMilestone(S.streak)) R.toast(S.streak);
  if (fresh) window.scrollTo(0, 0);
};
// Streak milestones: 3, 5, 10 and every 5 after that.
const isMilestone = (k) => k === 3 || k === 5 || (k >= 10 && k % 5 === 0);
const CHEER = { 3: "Khởi động tốt rồi", 5: "Đang vào guồng, giữ nhịp nhé", 10: "Phong độ đỉnh cao!" };
// The toast lives outside #app so moving to the next question does not cut it short.
R.toast = (k) => {
  let root = document.getElementById("toast-root");
  if (!root) { root = document.createElement("div"); root.id = "toast-root"; document.body.appendChild(root); }
  root.innerHTML = `<div class="toast" role="status"><span class="flame">${svg("flame", 20)}</span>
    <span><b>Chuỗi ${k} câu đúng!</b><small>${CHEER[k] || "Tiếp tục phát huy nhé"}</small></span></div>`;
  const el = root.firstElementChild;
  el.addEventListener("animationend", (e) => { if (e.target === el) el.remove(); });
  setTimeout(() => el.remove(), 3200); // fallback if animationend never fires
};
// ok / no once graded, pk once picked (exam, not graded yet), "" otherwise.
function cellState(q) {
  const a = Q.state.answered[q.id];
  if (a && a.correct !== undefined) return a.correct ? "ok" : "no";
  return a && a.picked && a.picked.length ? "pk" : "";
}
function progressHTML(fillFx) {
  const S = Q.state, n = S.qs.length;
  if (n > 40) return `<div class="qprog" aria-hidden="true"><i style="width:${((S.i + 1) / n) * 100}%"></i></div>`;
  return `<div class="segs" aria-hidden="true">${S.qs.map((q, i) => {
    const st = cellState(q);
    // the current segment takes its ok/no colour once graded, filling in left to right that moment
    if (i === S.i) return `<i class="${st === "ok" || st === "no" ? `${st} here${fillFx ? " fill" : ""}` : "cur"}"></i>`;
    return `<i class="${st}"></i>`;
  }).join("")}</div>`;
}
function statsInner(done, correct, bump) {
  const S = Q.state;
  if (S.mode === "exam" && !S.reviewing) return `<span class="chip">${svg("clock", 14)}Đã trả lời ${done}/${S.qs.length}</span>`;
  const score = `<span class="sp"></span><b class="okc">Đúng ${correct}</b><b class="noc">Sai ${done - correct}</b>`;
  if (S.reviewing) return `<span class="chip">Xem lại bài làm</span>` + score;
  return `<span class="chip streak ${S.streak >= 3 ? "hot" : ""} ${bump ? "bump" : ""}">${svg("flame", 14)}Chuỗi ${S.streak}</span>` + score;
}
function cardInner(q, fx) {
  const S = Q.state, a = S.answered[q.id];
  const reveal = !!a && a.correct !== undefined; // graded: test answer, or exam after submit
  let chips = "";
  if (S.topic === "all") { const k = Q.topicOf(q.id); chips += `<span class="chip acc" data-topic="${k}">${svg(HICON[k], 12)}${Q.topicMeta(k).label}</span>`; }
  if (q.type === "multiple-answer") chips += '<span class="chip">Chọn nhiều đáp án</span>';
  let h = `<div class="qhead"><span class="qnum">CÂU HỎI ${S.i + 1}</span>${chips}</div><h1 class="stem">${esc(q.question)}</h1>`;
  (q.images || []).forEach((src) => (h += `<img class="figure" src="data/${src}" alt="hình minh hoạ">`));
  if (q.type !== "open") h += `<div class="opts">${(q.options || []).map((o) => optHTML(q, o, a, reveal, fx)).join("")}</div>`;
  // Review mode shows feedback statically inside the card (no panel, no motion).
  if (S.reviewing && reveal) h += `<div class="fb-inline ${a.correct ? "ok" : "no"}">
      <b>${a.correct ? "Chính xác!" : `Chưa đúng · đáp án là ${Q.cKeys(q).join(", ")}`}</b>
      <div class="note"><b>Ghi nhớ:</b> ${esc(Q.memory(q))}</div></div>`;
  return h;
}
// A tick whose stroke can be drawn in (pathLength matches the CSS dash length).
const tick = '<svg class="ic draw" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m5 12 5 5 9-10" pathLength="24"/></svg>';
function optHTML(q, o, a, reveal, fx) {
  const keys = Q.cKeys(q); let cls = "opt", mark = "";
  if (reveal) {
    if (keys.includes(o.key)) { cls += " correct" + (fx ? " fx" + (a.correct ? " pulse" : "") : ""); mark = tick; }
    else if (a && a.picked.includes(o.key)) { cls += " wrong" + (fx ? " shake" : ""); mark = svg("x", 18); }
    else cls += " dim";
  } else if (((a && a.picked) || Q.state.pending).includes(o.key)) cls += " sel";
  return `<button class="${cls}" ${reveal ? "disabled" : ""} onclick="Q.pick('${o.key}')">
    <span class="k">${o.key}</span><span class="t">${esc(o.text)}</span><span class="m">${mark}</span><kbd>${o.key}</kbd></button>`;
}
function feedbackPanel(q, a, fx) {
  const S = Q.state, last = S.i === S.qs.length - 1;
  const next = `<button class="btn btn-ink btn-lg" onclick="Q.next()">${last ? "Xem kết quả" : "Câu tiếp"} ${svg("arrow", 18)}</button>`;
  if (q.type === "open") // shown answer for a free-text question (never graded)
    return `<section class="fbs info ${fx ? "up" : ""}" aria-live="polite"><div class="note"><b>Đáp án:</b> ${esc(q.answer || "")}</div>${next}</section>`;
  return `<section class="fbs ${a.correct ? "ok" : "no"} ${fx ? "up" : ""}" aria-live="polite">
    <div class="fh"><span class="badge">${svg(a.correct ? "check" : "x", 18)}</span>
      <b>${a.correct ? "Chính xác!" : `Chưa đúng · đáp án là ${Q.cKeys(q).join(", ")}`}</b></div>
    <div class="note"><b>Ghi nhớ:</b> ${esc(Q.memory(q))}</div>
    ${next}</section>`;
}
function actionInner(q) {
  const S = Q.state, last = S.i === S.qs.length - 1;
  const next = `Câu tiếp ${svg("arrow", 18)}`;
  const prev = `<button class="ibtn" onclick="Q.prev()" ${S.i === 0 ? "disabled" : ""} aria-label="Câu trước">${svg("left")}</button>`;
  if (S.reviewing)
    return prev + `<button class="btn btn-ink" onclick="${last ? "Q.toResults()" : "Q.next()"}">${last ? `Về kết quả ${svg("check", 18)}` : next}</button>`;
  if (S.mode === "exam")
    return prev + (last
      ? `<button class="btn btn-accent" onclick="Q.submitExam()">Nộp bài ${svg("check", 18)}</button>`
      : `<button class="btn btn-ink" onclick="Q.next()">${next}</button>`);
  // practice mode, not graded yet (graded questions show the feedback panel instead)
  let main;
  if (q.type === "open") main = `<button class="btn btn-ink" onclick="Q.submit()">Hiện đáp án</button>`;
  else if (q.type === "multiple-answer") main = `<button class="btn btn-accent" onclick="Q.submit()" ${S.pending.length ? "" : "disabled"}>Kiểm tra (${S.pending.length})</button>`;
  else main = `<button class="btn btn-ghost" onclick="Q.next()">Bỏ qua câu này</button>`;
  return prev + main;
}

/* ---------------- NAVIGATOR (sheet on mobile, side panel on desktop) ---------------- */
const examOpen = () => Q.state.mode === "exam" && !Q.state.reviewing;
const navGrid = () => `<div class="navgrid">${Q.state.qs.map((q, idx) =>
  `<button class="${cellState(q)} ${idx === Q.state.i ? "cur" : ""}" onclick="Q.jump(${idx})" aria-label="Câu ${idx + 1}">${idx + 1}</button>`).join("")}</div>`;
const legend = () => examOpen()
  ? `<div class="legend"><span><i class="pk"></i>Đã chọn</span><span><i></i>Chưa làm</span></div>`
  : `<div class="legend"><span><i class="ok"></i>Đúng</span><span><i class="no"></i>Sai</span><span><i></i>Chưa làm</span></div>`;
const submitBtn = () => `<button class="btn btn-accent btn-block" onclick="Q.submitExam()">Nộp bài ${svg("check", 18)}</button>`;
function sideInner(done, correct) {
  const n = Q.state.qs.length, exam = examOpen();
  const summary = exam
    ? `<div class="side-row"><span>Đã trả lời</span><b>${done}/${n}</b></div><span class="bar"><i style="width:${(done / n) * 100}%"></i></span>`
    : `<div class="side-row"><span>Đúng / Sai</span><b><span class="okc">${correct}</span> / <span class="noc">${done - correct}</span></b></div>`;
  const pickKeys = Q.state.reviewing ? "" : `<div><kbd>A</kbd>–<kbd>D</kbd> hoặc <kbd>1</kbd>–<kbd>4</kbd><span>chọn đáp án</span></div>`;
  return `<h3>Bảng câu hỏi</h3>${navGrid()}${legend()}${summary}${exam ? submitBtn() : ""}
    <div class="keys">${pickKeys}<div><kbd>←</kbd><kbd>→</kbd><span>chuyển câu</span></div><div><kbd>Enter</kbd><span>câu tiếp</span></div></div>`;
}
R.navigator = () => {
  mountSheet(`<div class="grab"></div>
    <div class="s-head"><div><h2>Danh sách câu</h2><p>Chạm để chuyển tới câu bất kỳ</p></div>${iconBtn("x", "R.closeSheet()", "Đóng")}</div>
    ${legend()}${navGrid()}${examOpen() ? submitBtn() : ""}`);
};

/* ---------------- EXAM SUBMIT (confirm sheet, then the grading reveal) ---------------- */
// Cells flip one after another; long exams compress the stagger so the reveal stays under ~1s.
const stagger = (i, n) => Math.round(i * Math.min(45, 900 / n));
R.confirmSubmit = (left) => {
  const S = Q.state, n = S.qs.length;
  const open = (q) => !(S.answered[q.id] && S.answered[q.id].picked.length);
  const first = S.qs.findIndex(open);
  const cells = S.qs.map((q, i) => open(q)
    ? `<span class="left" style="--d:${400 + i * 20}ms" role="img" aria-label="Câu ${i + 1}: chưa làm">${i + 1}</span>`
    : `<span role="img" aria-label="Câu ${i + 1}: đã trả lời">${i + 1}</span>`).join("");
  mountSheet(`<div class="grab"></div>
    <div class="s-head"><div><h2>Nộp bài?</h2>
      <p>${left ? `Bạn đã trả lời ${n - left}/${n} câu. ${left} câu chưa làm sẽ tính là sai.` : `Bạn đã trả lời đủ ${n}/${n} câu.`}</p></div></div>
    <div class="subgrid">${cells}</div>
    <div class="legend"><span><i class="pk"></i>Đã trả lời</span>${left ? '<span><i class="left"></i>Chưa làm</span>' : ""}</div>
    <div class="row-btns">
      ${left ? `<button class="btn btn-ghost" onclick="Q.jump(${first})">Làm câu ${first + 1}</button>`
        : `<button class="btn btn-ghost" onclick="R.closeSheet()">Kiểm tra lại</button>`}
      <button class="btn btn-accent" onclick="R.submitConfirmed()">Nộp bài</button>
    </div>`);
};
R.submitConfirmed = () => { R._revealing = true; Q.submitExam(true); };
function gradeSheet({ correct, total }) {
  const S = Q.state, pct = total ? Math.round((correct / total) * 100) : 0;
  const cells = S.qs.map((q, i) => {
    const ok = S.answered[q.id] && S.answered[q.id].correct;
    return `<span class="${ok ? "ok" : "no"}" style="--d:${stagger(i, total)}ms" role="img" aria-label="Câu ${i + 1}: ${ok ? "đúng" : "sai"}">${i + 1}</span>`;
  }).join("");
  // swaps in for the confirm sheet without sliding, and cannot be dismissed half-way
  mountSheet(`<div class="grab"></div>
    <div class="s-head"><div><h2>Đã chấm xong</h2><p>Đúng ${correct}/${total} câu · ${pct}%</p></div></div>
    <div class="subgrid">${cells}</div>
    <div class="legend"><span><i class="ok"></i>Đúng ${correct}</span><span><i class="no"></i>Sai ${total - correct}</span></div>
    <button class="btn btn-ink btn-lg btn-block reveal-next" style="--d:${stagger(total, total) + 300}ms" onclick="R.showResults()">Xem kết quả ${svg("arrow", 18)}</button>`,
    { still: true, locked: true });
}
R.showResults = () => R.results(R._pending);

/* ---------------- LOAD ERROR ---------------- */
R.loadError = () => {
  const local = location.protocol === "file:";
  mountSheet(`<div class="grab"></div>
    <div class="s-head"><div><h2>Không tải được câu hỏi</h2>
      <p>${local ? "Không tìm thấy file dữ liệu data/questions-bundle.js." : "Kiểm tra kết nối mạng rồi thử lại."}</p></div>
      ${iconBtn("x", "R.closeSheet()", "Đóng")}</div>
    ${local ? `<div class="notice"><span>Chạy <kbd>py scripts/build-data-bundle.py</kbd> trong thư mục dự án để tạo lại file, hoặc mở app qua máy chủ web (<kbd>py -m http.server 8000</kbd>).</span></div>` : ""}
    <button class="btn btn-ghost btn-block" style="margin-top:16px" onclick="R.closeSheet()">Đóng</button>`);
};

/* ---------------- RESULTS ---------------- */
// A new best: beats the best score saved before this run started (or the first ever run).
const isRecord = (pct) => pct > 0 && (R._prevBest == null || pct > R._prevBest);
R.results = (r) => {
  const S = Q.state;
  S.screen = "results";
  // Remember a raised best score so the home screen can animate it once.
  const now = (Q.P().progress[S.topic] || {}).best || 0;
  if (!S.reviewing && now > (R._prevBest || 0)) R._homeFx = { topic: S.topic, from: R._prevBest || 0, to: now, overallFrom: R._prevOverall };
  // A submitted mock exam first shows its cells flipping to their grade (R.showResults continues here).
  if (R._revealing) { R._revealing = false; R._pending = r; return gradeSheet(r); }
  R.closeSheet(); R._shown = null; R._last = r;
  // A freshly finished run celebrates first; coming back from review goes straight to the details.
  if (S.reviewing) resultsDetail(r); else celebrate(r);
};
R.showDetail = () => resultsDetail(R._last);
function resultsDetail({ correct, total, best }) {
  const S = Q.state, pct = total ? Math.round((correct / total) * 100) : 0;
  const t = Q.topicMeta(S.topic);
  const miss = S.qs.map((q, i) => ({ q, i })).filter(({ q }) => S.answered[q.id] && !S.answered[q.id].correct);
  const title = pct >= 90 ? "Xuất sắc!" : pct >= 70 ? "Làm tốt lắm!" : pct >= 50 ? "Khá ổn, cố thêm chút nữa!" : "Cùng ôn thêm một chút nhé";
  const record = isRecord(pct) ? `<span class="chip acc">${svg("up", 14)}Điểm cao nhất mới</span>` : "";
  const bar = total <= 40
    ? `<div class="segs" role="img" aria-label="${correct} câu đúng, ${total - correct} câu chưa đúng">${S.qs.map((q) =>
        `<i class="${S.answered[q.id] && S.answered[q.id].correct ? "ok" : "no"}"></i>`).join("")}</div>`
    : `<div class="split" role="img" aria-label="${correct} câu đúng, ${total - correct} câu chưa đúng">
        <i style="flex:${correct};background:var(--ok-mark)"></i><i style="flex:${total - correct};background:var(--no-mark)"></i></div>`;
  const missHtml = miss.length
    ? `<div class="sec-h"><h2>Câu cần ôn lại</h2><span>Chạm để xem lại</span></div>
       <div class="card missed">${miss.map(({ q, i }) =>
         `<button class="miss-row" onclick="Q.review();Q.jump(${i})"><span class="n">${i + 1}</span><p>${esc(q.question)}</p>${svg("right", 16)}</button>`).join("")}</div>`
    : "";
  const reviewBtn = miss.length
    ? `<button class="btn btn-accent btn-lg" onclick="Q.start('${S.topic}',{reviewOnly:true,mode:'test'})">${svg("redo", 18)} Ôn lại ${miss.length} câu sai</button>` : "";
  app().innerHTML = `<div class="res wrap">
    <header class="qtop">
      ${iconBtn("x", "Q.home()", "Về trang chủ")}
      <div class="qtitle"><b>Kết quả · ${topicName(t)}</b></div>
      <span style="width:44px;flex:none"></span>
    </header>
    <div class="deck"><section class="card score">
      <div class="score-top">
        <div><div class="lbl">Điểm lượt này</div><div class="big">${pct}<span>%</span></div></div>
        ${record}
      </div>
      <h1>${title}</h1>
      <p>Đúng ${correct}/${total} câu${best > 0 ? ` · chuỗi dài nhất ${best} câu` : ""}</p>
      ${bar}
      <div class="legend"><span><i class="ok"></i>Đúng ${correct}</span><span><i class="no"></i>Chưa đúng ${total - correct}</span></div>
    </section></div>
    ${missHtml}
    <div class="res-actions">${reviewBtn}
      <div class="two">
        <button class="btn btn-ghost" onclick="Q.review()">Xem lại bài</button>
        <button class="btn btn-ghost" onclick="Q.start('${S.topic}',{count:${total},shuffle:true,mode:'${S.mode}'})">Làm lại</button>
      </div>
      <button class="linkbtn" onclick="Q.home()">Về trang chủ</button>
    </div>
  </div>`;
  window.scrollTo(0, 0);
}

/* ---------------- CELEBRATION (3 tiers by score, shown before the details) ---------------- */
const CONFETTI = ["#1d4ed8", "#0f766e", "#6d28d9", "#bfd0fb", "#a9e3da", "#d6c6fa", "#fdb022"];
// "Confetti" made of tiny study cards in the topic colours.
function confettiCards() {
  return `<div class="confetti" aria-hidden="true">${Array.from({ length: 28 }, (_, i) => {
    const w = i % 3 === 0 ? 12 : 9;
    return `<i style="left:${(i * 37) % 100}%;width:${w}px;height:${Math.round(w * 1.4)}px;background:${CONFETTI[i % CONFETTI.length]};` +
      `--spin:${(i % 2 ? 1 : -1) * (220 + (i * 29) % 300)}deg;--dur:${(2.2 + ((i * 13) % 10) / 10).toFixed(2)}s;--d:${(0.5 + ((i * 7) % 10) / 12).toFixed(2)}s"></i>`;
  }).join("")}</div>`;
}
function celebrate({ correct, total, best }) {
  const S = Q.state, pct = total ? Math.round((correct / total) * 100) : 0;
  const t = Q.topicMeta(S.topic), name = topicName(t), prev = R._prevBest;
  const miss = S.qs.filter((q) => S.answered[q.id] && !S.answered[q.id].correct).length;
  const reviewBtn = (label) => `<button class="btn btn-accent btn-lg" onclick="Q.start('${S.topic}',{reviewOnly:true,mode:'test'})">${svg("redo", 18)} ${label}</button>`;
  const detailBtn = (primary) => primary
    ? `<button class="btn btn-accent btn-lg" onclick="R.showDetail()">Xem kết quả chi tiết ${svg("arrow", 18)}</button>`
    : `<button class="btn btn-ghost" onclick="R.showDetail()">Xem kết quả chi tiết</button>`;
  const home = `<button class="linkbtn" onclick="Q.home()">Về trang chủ</button>`;
  let body;
  if (pct >= 90) {
    // full celebration: the deck fans out, card confetti falls
    const second = S.mode === "test" ? [`${svg("flame", 16)}${best}`, "chuỗi dài nhất"] : [`${total - correct}`, "chưa đúng"];
    const third = prev == null ? ["Lần đầu", "hoàn thành"] : pct > prev ? [`+${pct - prev}%`, "so với kỷ lục cũ"] : [`${prev}%`, "điểm cao nhất"];
    const fan = [[-30, "t1", 150], [-15, "t2", 190], [15, "t2", 230], [30, "t1", 270]]
      .map(([r, c, d]) => `<i class="${c}" style="--r:${r}deg;--d:${d}ms"></i>`).join("");
    body = `<div class="fan" role="img" aria-label="Điểm ${pct}%">${fan}
        <div class="top"><span class="check-badge">${svg("check", 24)}</span><b>${pct}%</b><small>${correct} / ${total} câu đúng</small></div></div>
      <div class="rise">
        ${isRecord(pct) ? `<div class="center"><span class="chip acc">${svg("up", 14)}Điểm cao nhất mới</span></div>` : ""}
        <h1>${t.aggregate ? "Hoàn thành bài tổng hợp!" : `Hoàn thành bộ ${name}!`}</h1>
        <p class="lead">${isRecord(pct) ? "Bạn vừa lập kỷ lục mới cho chủ đề này." : "Một lượt ôn thật xuất sắc."}</p>
        <div class="card cstats">
          <div><b class="okc">${correct}</b><span>câu đúng</span></div>
          <div><b>${second[0]}</b><span>${second[1]}</span></div>
          <div><b>${third[0]}</b><span>${third[1]}</span></div>
        </div>
        <div class="cele-acts">${detailBtn(true)}<button class="btn btn-ghost" onclick="Q.home()">Về trang chủ</button></div>
      </div>${confettiCards()}`;
  } else if (pct >= 70) {
    // light celebration: the score card lifts off the deck, plus the gap to 90%
    const need = Math.max(0, Math.ceil(total * 0.9) - correct);
    body = `<div class="deck lift"><section class="card liftcard"><span class="check-badge">${svg("check", 24)}</span>
        <b>${pct}<span>%</span></b><small>${correct} / ${total} câu đúng</small></section></div>
      <h1>Làm tốt lắm!</h1>
      <p class="lead">Bạn đã vượt mức 70%. Ôn thêm chút nữa là chạm mốc xuất sắc.</p>
      <section class="card goal">
        <div class="goal-h"><b>Mốc xuất sắc 90%</b><span>còn ${need} câu đúng</span></div>
        <div class="goal-bar" role="img" aria-label="Hiện tại ${pct}%, mốc 90%"><i style="width:${pct}%"></i><em></em></div>
        <div class="goal-legend"><span>Hiện tại ${pct}%</span><span>90%</span></div>
      </section>
      <div class="cele-acts">${miss ? reviewBtn(`Ôn lại ${miss} câu sai`) : ""}${detailBtn(!miss)}${home}</div>`;
  } else {
    // encouragement: no celebration, wrong answers gathered into their own deck
    const pr = Q.P().progress[S.topic];
    body = `<section class="card settle-card">
        <div class="row"><div><div class="lbl">Điểm lượt này</div><div class="big">${pct}<span>%</span></div></div>
          <div class="side-note">Đúng ${correct} / ${total} câu<br>Cao nhất ${pr ? pr.best : pct}%</div></div>
        <h1>Cùng ôn thêm một chút nhé</h1>
        <p class="lead">Mỗi lần ôn lại là một bước tiến.${miss ? " Những câu sai đã được gom thành một xấp riêng cho bạn." : ""}</p>
      </section>
      ${miss ? `<div class="deck warn"><section class="card redeck"><span class="count"><b>${miss}</b><small>thẻ</small></span>
        <div><h3>Xấp câu cần ôn lại</h3><p>${miss} câu sai trong lượt này, ôn ngay khi còn nhớ đáp án đúng</p></div></section></div>` : ""}
      <div class="tip">${svg("bulb", 18)}<span>Gợi ý: ôn xấp câu sai bằng chế độ Luyện tập để xem phần ghi nhớ sau từng câu.</span></div>
      <div class="cele-acts">${miss ? reviewBtn(`Ôn lại ${miss} câu sai ngay`)
        : `<button class="btn btn-accent btn-lg" onclick="Q.start('${S.topic}',{count:${total},shuffle:true,mode:'${S.mode}'})">${svg("redo", 18)} Làm lại</button>`}
        ${detailBtn(false)}${home}</div>`;
  }
  app().innerHTML = `<div class="cele wrap" aria-live="polite">
    <header class="ctop">${iconBtn("x", "Q.home()", "Về trang chủ")}<span>${name} · ${S.mode === "exam" ? "Thi thử" : "Luyện tập"}</span><span class="sp"></span></header>
    ${body}</div>`;
  window.scrollTo(0, 0);
}

Q.init();
