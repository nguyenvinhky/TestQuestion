/* Quiz engine: one-at-a-time focus, instant feedback, streak, review queue.
   Data: data/questions-{topic}.json. State persisted in localStorage. */
"use strict";

const TOPICS = [
  { key: "5s", label: "5S", file: "data/questions-5s.json" },
  { key: "esd", label: "ESD", file: "data/questions-esd.json" },
  { key: "phan-i", label: "PHẦN I", file: "data/questions-phan-i.json" },
];
const LS = "quiz.v1";
const $ = (s) => document.querySelector(s);
const el = (t, c) => Object.assign(document.createElement(t), c ? { className: c } : {});
const esc = (s) => (s || "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

const store = {
  load: () => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch { return {}; } },
  save: (d) => localStorage.setItem(LS, JSON.stringify(d)),
};
let persist = Object.assign({ theme: "light", mode: "test", topic: "5s", wrong: {} }, store.load());

const state = { topic: null, all: [], questions: [], i: 0, answered: {}, streak: 0, best: 0, review: false };

/* ---------- data ---------- */
async function loadTopic(key, review = false) {
  const t = TOPICS.find((x) => x.key === key);
  state.topic = key; state.review = review;
  state.all = (await (await fetch(t.file)).json()).questions;
  const wrongIds = new Set(persist.wrong[key] || []);
  state.questions = review ? state.all.filter((q) => wrongIds.has(q.id)) : state.all;
  state.i = 0; state.answered = {}; state.streak = 0; state.best = 0;
  persist.topic = key; store.save(persist);
  document.documentElement.dataset.topic = key;
  $("#src").textContent = t.label + (review ? " · Ôn câu sai" : "");
  renderTabs(); render();
}

/* ---------- helpers ---------- */
const cur = () => state.questions[state.i];
const correctKeys = (q) => (q.type === "multiple-answer" ? q.correctKeys || [] : q.correctKey ? [q.correctKey] : []);
function memoryText(q) {
  if (q.explanation) return q.explanation;
  if (q.type === "open") return q.answer || "(chưa có đáp án)";
  const map = Object.fromEntries((q.options || []).map((o) => [o.key, o.text]));
  return correctKeys(q).map((k) => `${k}. ${map[k] || ""}`).join("  ·  ");
}
function markWrong(id, add) {
  const list = new Set(persist.wrong[state.topic] || []);
  add ? list.add(id) : list.delete(id);
  persist.wrong[state.topic] = [...list]; store.save(persist);
}

/* ---------- render ---------- */
function renderTabs() {
  const box = $("#tabs"); box.innerHTML = "";
  TOPICS.forEach((t) => {
    const n = (persist.wrong[t.key] || []).length;
    const b = el("button", "tab" + (t.key === state.topic ? " on" : ""));
    b.innerHTML = `<span class="dot"></span>${t.label}` + (n ? ` <small>(${n} sai)</small>` : "");
    b.onclick = () => loadTopic(t.key);
    box.appendChild(b);
  });
}

function render() {
  const q = cur();
  if (!q) return renderEmpty();
  const a = state.answered[q.id];
  const stage = $("#stage"); stage.innerHTML = "";
  const card = el("article", "card");

  const head = el("div", "card-head");
  head.innerHTML = `<span class="qnum">Câu ${state.i + 1}/${state.questions.length}</span>`;
  const chips = el("div", "chips");
  if (q.type === "multiple-answer") chips.appendChild(Object.assign(el("span", "chip ma"), { textContent: "Chọn nhiều" }));
  if (q.needsReview) chips.appendChild(Object.assign(el("span", "chip rev"), { textContent: "cần rà soát" }));
  head.appendChild(chips); card.appendChild(head);

  card.appendChild(Object.assign(el("h2", "stem"), { textContent: q.question }));
  (q.images || []).forEach((src) => card.appendChild(Object.assign(el("img", "figure"), { src: "data/" + src, alt: "hình minh hoạ" })));

  if (q.type === "open") card.appendChild(renderOpen(q, a));
  else card.appendChild(renderOpts(q, a));

  card.appendChild(renderActions(q, a));
  if (a || (a === undefined && q.type === "open" && state.openShown)) { /* feedback added in actions */ }
  stage.appendChild(card);
  updateStatus(); renderDots();
}

function renderOpts(q, a) {
  const box = el("div", "opts");
  const keys = correctKeys(q);
  (q.options || []).forEach((o) => {
    const b = el("button", "opt");
    b.dataset.key = o.key;
    b.innerHTML = `<span class="k">${o.key}</span><span class="t">${esc(o.text)}</span><span class="m"></span>`;
    if (a) {
      b.disabled = true;
      if (keys.includes(o.key)) { b.classList.add("correct"); b.querySelector(".m").textContent = "✓"; }
      else if (a.picked.includes(o.key)) { b.classList.add("wrong"); b.querySelector(".m").textContent = "✗"; }
    } else {
      b.onclick = () => toggle(q, o.key);
      if ((state.pending || []).includes(o.key)) b.classList.add("sel");
    }
    box.appendChild(b);
  });
  return box;
}
function renderOpen(q, a) {
  const box = el("div", "opts");
  if (a || state.openShown) box.appendChild(buildFeedback(q, null, true));
  return box;
}

function renderActions(q, a) {
  const wrap = el("div");
  const acts = el("div", "actions");
  const studied = state.mode === "study";
  if (!a && q.type !== "open") {
    if (q.type === "multiple-answer" || studied) {
      const check = el("button", "btn primary");
      check.textContent = studied ? "Lật đáp án" : "Kiểm tra";
      check.disabled = !studied && !(state.pending || []).length;
      check.onclick = () => submit(q);
      acts.appendChild(check);
    }
  }
  if (!a && q.type === "open" && !state.openShown) {
    const s = el("button", "btn primary"); s.textContent = "Hiện đáp án mẫu";
    s.onclick = () => { state.openShown = true; render(); }; acts.appendChild(s);
  }
  const prev = el("button", "btn ghost"); prev.textContent = "←"; prev.disabled = state.i === 0;
  prev.onclick = () => go(-1);
  const next = el("button", "btn ghost"); next.textContent = state.i === state.questions.length - 1 ? "Kết thúc ✓" : "Câu tiếp →";
  next.onclick = () => go(1);
  acts.appendChild(prev); acts.appendChild(next);
  wrap.appendChild(acts);
  if (a) wrap.appendChild(buildFeedback(q, a, false));
  return wrap;
}

function buildFeedback(q, a, openLike) {
  const ok = a ? a.correct : true;
  const fb = el("div", "feedback " + (openLike ? "" : ok ? "ok" : "no"));
  if (!openLike) fb.innerHTML = `<div class="fb-title">${ok ? "✓ Chính xác!" : "✗ Chưa đúng"}</div>`;
  const keyStr = q.type === "open" ? "" : `<div>Đáp án đúng: <b>${correctKeys(q).join(", ")}</b></div>`;
  fb.insertAdjacentHTML("beforeend", keyStr);
  fb.insertAdjacentHTML("beforeend", `<div class="memory"><b>💡 Ghi nhớ:</b> ${esc(memoryText(q))}</div>`);
  return fb;
}

function renderEmpty() {
  $("#stage").innerHTML = `<div class="card"><h2 class="stem">🎉 Không còn câu sai nào để ôn!</h2>
    <p style="color:var(--muted)">Bạn đã trả lời đúng tất cả. Chọn chủ đề khác hoặc làm lại.</p></div>`;
  updateStatus(); renderDots();
}

function updateStatus() {
  const done = Object.keys(state.answered).length, total = state.questions.length;
  const correct = Object.values(state.answered).filter((a) => a.correct).length;
  $("#bar").style.width = (total ? (done / total) * 100 : 0) + "%";
  $("#pos").innerHTML = `<b>${Math.min(state.i + 1, total)}</b>/${total}`;
  $("#score").innerHTML = `✓ <b>${correct}</b> · ✗ <b>${done - correct}</b>`;
  const st = $("#streak"); st.innerHTML = `🔥 <b>${state.streak}</b>`;
  st.classList.toggle("live", state.streak >= 3);
}
function renderDots() {
  const box = $("#dots"); box.innerHTML = "";
  state.questions.forEach((q, idx) => {
    const d = el("i"); const a = state.answered[q.id];
    if (idx === state.i) d.classList.add("cur");
    if (a) d.classList.add(a.correct ? "ok" : "no");
    d.title = "Câu " + (idx + 1); d.onclick = () => { state.i = idx; state.pending = []; state.openShown = false; render(); };
    box.appendChild(d);
  });
}

/* ---------- actions ---------- */
function toggle(q, key) {
  if (state.mode === "study") return;
  if (q.type === "multiple-answer") {
    const set = new Set(state.pending || []);
    set.has(key) ? set.delete(key) : set.add(key);
    state.pending = [...set]; render();
  } else { state.pending = [key]; submit(q); }
}
function submit(q) {
  if (state.mode === "study") { state.answered[q.id] = { picked: [], correct: true, study: true }; state.pending = []; return render(); }
  const picked = state.pending || []; if (!picked.length) return;
  const keys = correctKeys(q);
  const correct = keys.length === picked.length && keys.every((k) => picked.includes(k));
  state.answered[q.id] = { picked, correct };
  state.streak = correct ? state.streak + 1 : 0;
  state.best = Math.max(state.best, state.streak);
  markWrong(q.id, !correct);
  state.pending = []; render();
  if (!correct) { const s = $("#stage .opt.wrong"); if (s) s.classList.add("shake"); }
}
function go(dir) {
  const ni = state.i + dir;
  if (ni >= state.questions.length) return finish();
  if (ni < 0) return;
  state.i = ni; state.pending = []; state.openShown = false; render();
}
function finish() {
  const total = state.questions.length, done = Object.keys(state.answered).length;
  const correct = Object.values(state.answered).filter((a) => a.correct).length;
  const pct = total ? Math.round((correct / total) * 100) : 0;
  $("#ring").style.setProperty("--p", pct + "%");
  $("#ring span").textContent = pct + "%";
  $("#res-sub").innerHTML = `Đúng <b>${correct}</b>/${total} · chuỗi dài nhất 🔥 <b>${state.best}</b>` +
    (done < total ? ` · <span style="color:var(--wrong)">${total - done} câu chưa làm</span>` : "");
  const miss = state.questions.filter((q) => state.answered[q.id] && !state.answered[q.id].correct);
  const ml = $("#miss"); ml.innerHTML = miss.length ? "" : `<div>Tuyệt vời, không có câu sai! 🎉</div>`;
  miss.forEach((q) => { const d = el("div"); d.textContent = `Câu (${q.id}): ${q.question.slice(0, 60)}…`; ml.appendChild(d); });
  $("#btn-review").style.display = miss.length ? "" : "none";
  $("#results").hidden = false;
}

/* ---------- chrome ---------- */
function setMode(m) {
  state.mode = persist.mode = m; store.save(persist);
  document.querySelectorAll("#mode button").forEach((b) => b.classList.toggle("on", b.dataset.m === m));
  state.pending = []; state.openShown = false; if (state.topic) render();
}
function setTheme(t) {
  persist.theme = t; store.save(persist);
  document.documentElement.dataset.theme = t;
  $("#theme").textContent = t === "dark" ? "☀️" : "🌙";
}
document.addEventListener("keydown", (e) => {
  if (!cur() || $("#results").hidden === false) return;
  const q = cur(); const k = e.key.toLowerCase();
  if (k === "arrowright" || k === "enter") { e.preventDefault(); go(1); }
  else if (k === "arrowleft") go(-1);
  else if (k === " ") { e.preventDefault(); if (!state.answered[q.id]) submit(q); }
  else if (q.options && !state.answered[q.id]) {
    let idx = /[1-9]/.test(k) ? +k - 1 : "abcdefgh".indexOf(k);
    if (idx >= 0 && idx < q.options.length) toggle(q, q.options[idx].key);
  }
});

/* ---------- init ---------- */
function init() {
  setTheme(persist.theme);
  $("#theme").onclick = () => setTheme(persist.theme === "dark" ? "light" : "dark");
  document.querySelectorAll("#mode button").forEach((b) => (b.onclick = () => setMode(b.dataset.m)));
  $("#res-close").onclick = () => ($("#results").hidden = true);
  $("#btn-restart").onclick = () => { $("#results").hidden = true; loadTopic(state.topic); };
  $("#btn-review").onclick = () => { $("#results").hidden = true; loadTopic(state.topic, true); };
  setMode(persist.mode);
  loadTopic(persist.topic || "5s");
}
init();
