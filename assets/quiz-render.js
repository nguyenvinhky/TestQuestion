/* DOM rendering for the quiz. Reads Q.state and calls Q.* handlers.
   Loaded after quiz-app.js; boots the app at the bottom via Q.init(). */
"use strict";
const R = (window.R = {});
const app = () => document.getElementById("app");
const sheetRoot = () => document.getElementById("sheet-root");
const esc = (s) => (s || "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
const themeIcon = () => (Q.P().theme === "dark" ? "☀️" : "🌙");
// Home (redesign) uses inline SVG icons. Topic emoji (t.icon) stays for other screens.
const HICON = { "5s": "layers", esd: "bolt", "phan-i": "shield", all: "target" };
const SVG_P = {
  layers: '<path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="m3 13 9 5 9-5"/><path d="m3 17 9 5 9-5"/>',
  bolt: '<path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z"/>',
  shield: '<path d="M12 3 5 6v6c0 4 3 7 7 9 4-2 7-5 7-9V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4"/>',
  arrow: '<path d="m9 6 6 6-6 6"/>', spark: '<path d="M12 3v6M12 15v6M3 12h6M15 12h6"/>',
  moon: '<path d="M21 12.8A8 8 0 1 1 11.2 3 6.5 6.5 0 0 0 21 12.8Z"/>',
  sun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19"/>',
};
const svg = (n, w = 22) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${SVG_P[n]}</svg>`;

function mountSheet(html, center) {
  sheetRoot().innerHTML =
    `<div class="overlay ${center ? "center" : ""}" onclick="if(event.target===this)R.closeSheet()"><div class="sheet">${html}</div></div>`;
}
R.closeSheet = () => (sheetRoot().innerHTML = "");
R.refreshTheme = () => { const b = document.getElementById("theme-btn"); if (b) b.innerHTML = svg(Q.P().theme === "dark" ? "sun" : "moon", 20); };

/* ---------------- HOME ---------------- */
R.home = () => {
  const P = Q.P();
  const cards = [Q.ALL, ...Q.TOPICS].map((t) => {
    const pr = P.progress[t.key];
    const pct = pr && pr.total ? Math.round((pr.done / pr.total) * 100) : 0;
    const ring = t.aggregate ? "" : `<span class="miniring" style="--p:${pct}"><span>${pct}%</span></span>`;
    const foot = pr && pr.done ? "Tiếp tục ôn" : t.aggregate ? "Vào thi tổng hợp" : "Bắt đầu";
    return `<button class="tcard2 glass ${t.aggregate ? "feat" : ""}" data-topic="${t.key}" onclick="Q.openSetup('${t.key}')">
      <span class="glow"></span>
      <div class="head"><span class="ticon">${svg(HICON[t.key], 24)}</span>${ring}</div>
      <h3>${t.label}</h3>
      <p>${t.count} câu • ${esc(t.desc)}</p>
      <div class="foot">${foot} ${svg("arrow", 16)}</div>
    </button>`;
  }).join("");
  const attempted = Q.TOPICS.map((t) => P.progress[t.key]).filter(Boolean);
  const overall = attempted.length
    ? Math.round(attempted.reduce((a, p) => a + (p.total ? (p.done / p.total) * 100 : 0), 0) / attempted.length) : 0;
  const wrongTotal = new Set(Q.TOPICS.flatMap((t) => P.wrong[t.key] || [])).size;
  const pills = (wrongTotal ? `<span class="pill fire">${svg("spark", 13)} ${wrongTotal} câu cần ôn</span>` : "") +
    `<span class="pill">120 câu</span><span class="pill">3 chủ đề</span>`;
  app().innerHTML = `<div class="home-screen">
    <div class="aurora"></div>
    <header class="bar2 wrap">
      <div class="brand2"><span class="logo2">${svg("spark", 22)}</span>
        <div><h1>Ôn tập trắc nghiệm</h1><p>Học thông minh · nhớ lâu</p></div></div>
      <button class="iconbtn2 glass" id="theme-btn" onclick="Q.toggleTheme()" aria-label="Sáng/Tối">${svg(Q.P().theme === "dark" ? "sun" : "moon", 20)}</button>
    </header>
    <main class="wrap">
      <div class="hero glass">
        <div class="ring2" style="--p:${overall}"><b>${overall}%</b></div>
        <div class="meta"><h2>Chào bạn 👋</h2>
          <p>${attempted.length ? "Tiến độ của bạn đang tiến triển — tiếp tục nhé!" : "Bắt đầu ôn tập để chinh phục kỳ thi!"}</p>
          <div class="pills">${pills}</div></div>
      </div>
      <div class="section-h">Chủ đề</div>
      <div class="grid2">${cards}</div>
    </main>
  </div>`;
};

/* ---------------- SETUP SHEET ---------------- */
R._setup = {};
R.setup = (t, total, wrongCount) => {
  R._setup = { topic: t.key, count: Math.min(20, total), shuffle: true, mode: "test" };
  const counts = [10, 20, 50, total].filter((v, i, a) => v <= total && a.indexOf(v) === i);
  const countBtns = counts.map((c) =>
    `<button class="${c === R._setup.count ? "on" : ""}" onclick="R.setPick('count',${c},this)">${c === total ? "Tất cả" : c}</button>`).join("");
  const review = wrongCount
    ? `<button class="btn-ghost" style="width:100%;margin-bottom:1rem" onclick="Q.start('${t.key}',{reviewOnly:true,mode:'test'})">🔁 Ôn ${wrongCount} câu sai trước đó</button>`
    : "";
  mountSheet(`<div class="grab"></div>
    <h2>${t.icon} ${t.label}</h2><div class="sub">${total} câu • ${esc(t.desc)}</div>
    ${review}
    <div class="field"><label>Số câu</label><div class="seg">${countBtns}</div></div>
    <div class="field"><div class="row"><label style="margin:0">Trộn ngẫu nhiên</label>
      <div class="switch on" onclick="R.toggleSwitch(this)"><i></i></div></div></div>
    <div class="field"><label>Chế độ</label><div class="seg">
      <button class="on" onclick="R.setPick('mode','test',this)">Kiểm tra</button>
      <button onclick="R.setPick('mode','exam',this)">Thi thử</button></div>
      <div class="hint">Kiểm tra: chấm ngay từng câu. Thi thử: chỉ chấm điểm khi nộp bài.</div></div>
    <button class="btn-primary" onclick="Q.start(R._setup.topic,R._setup)">Bắt đầu →</button>`);
};
R.setPick = (f, v, btn) => { R._setup[f] = v; [...btn.parentElement.children].forEach((b) => b.classList.toggle("on", b === btn)); };
R.toggleSwitch = (sw) => { R._setup.shuffle = sw.classList.toggle("on"); };

/* ---------------- QUIZ ---------------- */
R.quiz = () => {
  const S = Q.state, q = Q.cur(); if (!q) return;
  const t = Q.topicMeta(S.topic);
  const done = Object.keys(S.answered).length;
  const correct = Object.values(S.answered).filter((a) => a.correct).length;
  app().innerHTML = `
    <header class="qbar">
      <button class="icon-btn" onclick="Q.home()" aria-label="Về trang chủ">←</button>
      <div class="qbar-mid"><b>${t.icon} ${t.label}</b><span>${S.reviewing ? "Xem lại · " : ""}Câu ${S.i + 1}/${S.qs.length}</span></div>
      <button class="icon-btn" onclick="Q.navOpen()" aria-label="Danh sách câu">▦</button>
    </header>
    <div class="qprog"><i style="width:${((S.i + 1) / S.qs.length) * 100}%"></i></div>
    <div class="qstats">${statsInner(done, correct)}</div>
    <main class="qstage wrap"><article class="qcard in">${cardInner(q)}</article></main>
    <footer class="actionbar"><div class="wrap">${actionInner(q)}</div></footer>`;
};
function statsInner(done, correct) {
  const S = Q.state;
  if (S.mode === "exam" && !S.reviewing) return `<span>📝 Đã trả lời <b>${done}</b>/${S.qs.length}</span>`;
  const score = `<span>✓ <b>${correct}</b></span><span>✗ <b>${done - correct}</b></span>`;
  if (S.reviewing) return score;
  return `<span class="streak ${S.streak >= 3 ? "hot" : ""}">🔥 <b>${S.streak}</b></span>` + score;
}
function cardInner(q) {
  const S = Q.state, a = S.answered[q.id];
  const reveal = !!a && a.correct !== undefined; // graded: test answer, or exam after submit
  let chips = "";
  if (S.topic === "all") { const tm = Q.topicMeta(Q.topicOf(q.id)); chips += `<span class="chip topic">${tm.icon} ${tm.label}</span>`; }
  if (q.type === "multiple-answer") chips += '<span class="chip ma">Chọn nhiều đáp án</span>';
  let h = `<div class="qchips">${chips}</div>`;
  h += `<h2 class="stem">${esc(q.question)}</h2>`;
  (q.images || []).forEach((src) => (h += `<img class="figure" src="data/${src}" alt="hình minh hoạ">`));
  if (q.type === "open") {
    if (reveal || S.openShown) h += `<div class="feedback ok"><div class="memory"><b>💡 Đáp án:</b> ${esc(q.answer || "")}</div></div>`;
  } else {
    h += `<div class="opts">${(q.options || []).map((o) => optHTML(q, o, a, reveal)).join("")}</div>`;
    if (reveal) h += feedbackHTML(q, a);
  }
  return h;
}
function optHTML(q, o, a, reveal) {
  const keys = Q.cKeys(q); let cls = "opt", mark = "";
  if (reveal) {
    if (keys.includes(o.key)) { cls += " correct"; mark = "✓"; }
    else if (a && a.picked.includes(o.key)) { cls += " wrong"; mark = "✗"; }
  } else if (((a && a.picked) || Q.state.pending).includes(o.key)) cls += " sel";
  return `<button class="${cls}" ${reveal ? "disabled" : ""} onclick="Q.pick('${o.key}')">
    <span class="k">${o.key}</span><span class="t">${esc(o.text)}</span><span class="m">${mark}</span></button>`;
}
function feedbackHTML(q, a) {
  return `<div class="feedback ${a.correct ? "ok" : "no"}">
    <div class="fb-title">${a.correct ? "✓ Chính xác!" : "✗ Chưa đúng"}</div>
    <div class="fb-ans">Đáp án đúng: <b>${Q.cKeys(q).join(", ")}</b></div>
    <div class="memory"><b>💡 Ghi nhớ:</b> ${esc(Q.memory(q))}</div></div>`;
}
function actionInner(q) {
  const S = Q.state, a = S.answered[q.id];
  const last = S.i === S.qs.length - 1;
  const prev = `<button class="icon-btn" onclick="Q.prev()" ${S.i === 0 ? "disabled" : ""} aria-label="Câu trước">←</button>`;
  if (S.reviewing)
    return prev + `<button class="btn-primary" onclick="${last ? "Q.toResults()" : "Q.next()"}">${last ? "Về kết quả ✓" : "Câu tiếp →"}</button>`;
  if (S.mode === "exam")
    return prev + (last
      ? `<button class="btn-primary" onclick="Q.submitExam()">Nộp bài ✓</button>`
      : `<button class="btn-ghost" style="flex:1" onclick="Q.next()">Câu tiếp →</button>`);
  // test mode (instant grading)
  const reveal = !!a && a.correct !== undefined;
  const nextLabel = last ? "Kết thúc ✓" : "Câu tiếp →";
  let main;
  if (reveal) main = `<button class="btn-primary" onclick="Q.next()">${nextLabel}</button>`;
  else if (q.type === "open") main = `<button class="btn-primary" onclick="Q.submit()">Hiện đáp án</button>`;
  else if (q.type === "multiple-answer") main = `<button class="btn-primary" onclick="Q.submit()" ${S.pending.length ? "" : "disabled"}>Kiểm tra (${S.pending.length})</button>`;
  else main = `<button class="btn-ghost" style="flex:1" onclick="Q.next()">${nextLabel}</button>`;
  return prev + main;
}

/* ---------------- NAVIGATOR ---------------- */
R.navigator = () => {
  const S = Q.state;
  const cells = S.qs.map((q, idx) => {
    const a = S.answered[q.id]; let cls = idx === S.i ? "cur" : "";
    if (a) cls += a.correct !== undefined ? (a.correct ? " ok" : " no") : " picked";
    return `<button class="${cls}" onclick="Q.jump(${idx})">${idx + 1}</button>`;
  }).join("");
  const exam = S.mode === "exam" && !S.reviewing;
  const submit = exam ? `<button class="btn-primary" style="width:100%;margin-bottom:1rem" onclick="Q.submitExam()">Nộp bài ✓</button>` : "";
  mountSheet(`<div class="grab"></div><h2>Danh sách câu</h2>
    <div class="sub">Chạm để nhảy tới câu bất kỳ • ${exam ? "xanh nhạt = đã chọn" : "xanh = đúng, đỏ = sai"}</div>
    ${submit}
    <div class="navgrid">${cells}</div>`);
};

/* ---------------- RESULTS ---------------- */
R.results = ({ correct, total, best }) => {
  const S = Q.state, pct = total ? Math.round((correct / total) * 100) : 0;
  const miss = S.qs.filter((q) => S.answered[q.id] && !S.answered[q.id].correct);
  const missHtml = miss.length
    ? miss.map((q) => `<div>${esc(q.question.slice(0, 72))}…</div>`).join("")
    : `<div>Tuyệt vời, không có câu sai! 🎉</div>`;
  const reviewBtn = miss.length
    ? `<button class="btn-primary" onclick="Q.start('${S.topic}',{reviewOnly:true,mode:'test'})">Ôn ${miss.length} câu sai</button>` : "";
  const streakTxt = best > 0 ? ` • chuỗi dài nhất 🔥 ${best}` : "";
  mountSheet(`<div class="grab"></div>
    <h2 style="text-align:center">Hoàn thành! 🎯</h2>
    <div class="ring" style="--p:${pct}%"><b>${pct}%</b></div>
    <p class="sub" style="text-align:center">Đúng <b>${correct}</b>/${total}${streakTxt}</p>
    <div class="miss">${missHtml}</div>
    <div class="res-actions">${reviewBtn}
      <button class="btn-ghost" onclick="Q.review()">Xem lại bài làm</button>
      <button class="btn-ghost" onclick="Q.start('${S.topic}',{count:${total},shuffle:true,mode:'${S.mode}'})">Làm lại</button>
      <button class="btn-ghost" onclick="R.closeSheet();Q.home()">Về trang chủ</button>
    </div>`, true);
};

Q.init();
