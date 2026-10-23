/* Quiz logic + state + persistence. Pairs with quiz-render.js (R namespace),
   which calls Q.init() once both scripts are loaded. */
"use strict";
const Q = (window.Q = {});

const TOPICS = [
  { key: "5s", label: "5S", file: "data/questions-5s.json", icon: "🧹", count: 20,
    desc: "Sàng lọc · Sắp xếp · Sạch sẽ · Săn sóc · Sẵn sàng" },
  { key: "esd", label: "ESD", file: "data/questions-esd.json", icon: "⚡", count: 45,
    desc: "Phòng chống tĩnh điện & kiểm soát chất lượng" },
  { key: "phan-i", label: "Quy tắc ứng xử", file: "data/questions-phan-i.json", icon: "📘", count: 45,
    desc: "Sổ tay nhân viên / Quy tắc ứng xử" },
];
Q.TOPICS = TOPICS;

// "All" is a virtual topic that interleaves every question (no file of its own).
const ALL = { key: "all", label: "Tất cả", icon: "🎯", count: 120, aggregate: true,
  desc: "Ôn tổng hợp cả 3 chủ đề — xen kẽ giúp nhớ lâu" };
Q.ALL = ALL;
const topicOf = (id) => (id.startsWith("esd-") ? "esd" : id.startsWith("phan-i-") ? "phan-i" : "5s");
Q.topicOf = topicOf;
Q.topicMeta = (key) => (key === "all" ? ALL : TOPICS.find((t) => t.key === key));
const unionWrong = () => new Set(TOPICS.flatMap((t) => P.wrong[t.key] || []));
// Mock exam "like the real thing": fixed size, time limit, pass mark (%). Change here when the official numbers are known.
const EXAM = { topic: { count: 20, minutes: 20 }, all: { count: 40, minutes: 40 }, pass: 80 };
Q.EXAM = EXAM;
Q.examSpec = (key, total) => { const c = key === "all" ? EXAM.all : EXAM.topic; return { count: Math.min(c.count, total), minutes: c.minutes }; };

const LS = "quiz.v2";
const loadP = () => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch { return {}; } };
// theme: "light" | "dark" | "auto" (follow the device). settings.size: "s" | "m" | "l";
// settings.motion: "auto" (follow the device) | "reduce". settings.haptics: vibrate on answers.
// run: the unfinished run, if any. hints: one-time tips already shown (e.g. swipe).
let P = Object.assign({ theme: "light", progress: {}, wrong: {} }, loadP());
P.settings = Object.assign({ size: "m", motion: "auto", haptics: true }, P.settings);
P.wrongAt = P.wrongAt || {}; // question id -> when it last went into the wrong-answer book
P.hints = P.hints || {};
const save = () => { try { localStorage.setItem(LS, JSON.stringify(P)); } catch (e) { /* private mode / full: keep going */ } };
Q.P = () => P;
Q.setHint = (k) => { P.hints[k] = true; save(); };
Q.setPref = (k, v) => { P[k] = v; save(); }; // small UI memories: fbFolded (feedback panel), dealDay (home deal-in)

// mode: "test" (instant grading) | "exam" (graded on submit) | "cards" (flashcards, self-rated)
// Exams also carry timeTotal / timeLeft (seconds), timeUsed once submitted, timeUp when the clock ran out.
const S = (Q.state = { screen: "home", topic: null, qs: [], i: 0, answered: {},
  streak: 0, best: 0, mode: "test", pending: [], openShown: false, reviewing: false, flipped: false,
  timeTotal: 0, timeLeft: 0, timeUsed: 0, timeUp: false });
Q.cur = () => S.qs[S.i];

// The run in progress is saved after every step so a reload or closed tab can pick it up again.
function persistRun() {
  if (S.reviewing || !S.qs.length) return;
  P.run = { topic: S.topic, ids: S.qs.map((q) => q.id), i: S.i, answered: S.answered,
    streak: S.streak, best: S.best, mode: S.mode, at: Date.now() };
  if (S.timeTotal) Object.assign(P.run, { timeTotal: S.timeTotal, timeLeft: S.timeLeft });
  save();
}

/* ---------- haptics (Android; iPhone has no vibration from the web) ---------- */
// Desktop browsers expose the API without a motor, so only touch screens count.
Q.canBuzz = () => "vibrate" in navigator && !!(window.matchMedia && matchMedia("(pointer: coarse)").matches);
Q.buzz = (pattern) => {
  if (P.settings.haptics === false || !Q.canBuzz()) return;
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; // browsers block it before the first tap
  try { navigator.vibrate(pattern); } catch (e) { /* ignore */ }
};
const BUZZ = { ok: 15, no: [30, 40, 30], streak: [15, 30, 15, 30, 15] };
// Streak milestones: 3, 5, 10 and every 5 after that.
Q.isMilestone = (k) => k === 3 || k === 5 || (k >= 10 && k % 5 === 0);
const buzzAnswer = (ok) => Q.buzz(ok ? (Q.isMilestone(S.streak) ? BUZZ.streak : BUZZ.ok) : BUZZ.no);

/* ---------- exam clock: counts down from a deadline, so a throttled background tab stays accurate.
   It stops whenever the exam screen is left (home, closed app) and restarts from the saved seconds. ---------- */
let clockT = null;
function startClock() {
  stopClock();
  if (!S.timeTotal || S.reviewing) return;
  S.deadline = Date.now() + S.timeLeft * 1000;
  clockT = setInterval(tickClock, 250);
}
function stopClock() { clearInterval(clockT); clockT = null; }
function tickClock() {
  if (S.screen !== "quiz" || S.mode !== "exam" || S.reviewing) return stopClock();
  const left = Math.max(0, Math.ceil((S.deadline - Date.now()) / 1000));
  if (left === S.timeLeft) return;
  const was = S.timeLeft; S.timeLeft = left;
  if (was > 300 && left <= 300 && left > 60) R.timeMark(5);
  else if (was > 60 && left <= 60 && left > 0) R.timeMark(1);
  if (!left) S.timeUp = true;
  persistRun(); R.clock();
  if (!left) { // no confirm: time is up. The chip shakes for a beat, then the exam is submitted.
    stopClock();
    setTimeout(() => { if (S.screen === "quiz" && S.mode === "exam" && !S.reviewing) { R._revealing = true; Q.submitExam(true); } }, 500);
  }
}

const cache = {};
// Opened straight from disk (file://) the browser blocks fetch(), so load the
// script bundle built by scripts/build-data-bundle.py instead (once, memoised).
let bundleP = null;
const loadBundle = () => bundleP || (bundleP = new Promise((ok, fail) => {
  const s = document.createElement("script");
  s.src = "data/questions-bundle.js";
  s.onload = ok;
  s.onerror = () => { bundleP = null; s.remove(); fail(new Error("bundle missing")); };
  document.head.appendChild(s);
}));
async function fetchTopic(key) {
  if (key === "all") return (await Promise.all(TOPICS.map((t) => fetchTopic(t.key)))).flat();
  if (!cache[key]) {
    if (location.protocol === "file:") {
      await loadBundle();
      if (!window.QUIZ_DATA[key]) throw new Error(`no bundled data for ${key}`);
      cache[key] = window.QUIZ_DATA[key];
    } else cache[key] = (await (await fetch(TOPICS.find((t) => t.key === key).file, { cache: "no-cache" })).json()).questions;
  }
  return cache[key];
}
// Same, but a slow load (over 300 ms, e.g. a weak signal) shows a loading skeleton meanwhile;
// a fast one never flashes it.
async function loadTopic(key) {
  const slow = setTimeout(R.loading, 300);
  try { return await fetchTopic(key); } finally { clearTimeout(slow); }
}
// A failed load leaves no half-drawn skeleton behind the error sheet.
const loadFailed = () => { if (R.isLoading()) { S.screen = "home"; R.home(); } return R.loadError(); };
function shuffle(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

Q.cKeys = (q) => (q.type === "multiple-answer" ? q.correctKeys || [] : q.correctKey ? [q.correctKey] : []);
Q.memory = (q) => {
  if (q.explanation) return q.explanation;
  if (q.type === "open") return q.answer || "";
  const m = Object.fromEntries((q.options || []).map((o) => [o.key, o.text]));
  return Q.cKeys(q).map((k) => `${k}. ${m[k] || ""}`).join("  ·  ");
};

/* ---------- navigation between screens ---------- */
Q.home = () => {
  if (clockT) { stopClock(); persistRun(); } // leaving an exam pauses its clock
  // Leaving a run, the screen shrinks back into its deck (or the resume card when it is unfinished).
  const from = S.screen === "quiz" ? document.querySelector(".quiz-screen") : null;
  const to = P.run ? ".deck.resume" : `[data-deck="${S.topic}"]`;
  S.screen = "home";
  R.morph(from, () => { document.documentElement.removeAttribute("data-topic"); R.home(); }, to);
};
Q.openSetup = (key) => {
  const t = Q.topicMeta(key);
  document.documentElement.dataset.topic = key;
  const wrong = key === "all" ? unionWrong().size : (P.wrong[key] || []).length;
  R.setup(t, t.count, wrong);
};
Q.start = async (key, opts) => {
  let all;
  // Fails when index.html is opened straight from disk (file://) or the network drops;
  // surface it instead of silently closing the sheet.
  try { all = await loadTopic(key); } catch (e) { return loadFailed(); }
  let qs = all;
  if (opts.reviewOnly) { const w = key === "all" ? unionWrong() : new Set(P.wrong[key] || []); qs = all.filter((q) => w.has(q.id)); }
  const mode = opts.mode || "test";
  // A mock exam always has the fixed size and is always shuffled.
  const spec = mode === "exam" ? Q.examSpec(key, qs.length) : null;
  const count = spec ? spec.count : opts.count;
  if (opts.shuffle || spec) qs = shuffle(qs);
  if (count && count < qs.length) qs = qs.slice(0, count);
  const secs = spec ? spec.minutes * 60 : 0;
  Object.assign(S, { screen: "quiz", topic: key, qs, i: 0, answered: {}, streak: 0,
    best: 0, mode, pending: [], openShown: false, reviewing: false, flipped: false,
    timeTotal: secs, timeLeft: secs, timeUsed: 0, timeUp: false, lost: 0 });
  persistRun();
  // Started from a home deck: that deck grows into the quiz screen.
  await R.morph(document.querySelector(`#app [data-deck="${key}"]`), () => {
    R.closeSheet(); document.documentElement.dataset.topic = key; R.quiz();
  }, ".quiz-screen");
  startClock();
};
Q.resume = async () => {
  const r = P.run; if (!r) return;
  let all;
  try { all = await loadTopic(r.topic); } catch (e) { return loadFailed(); }
  const byId = Object.fromEntries(all.map((q) => [q.id, q]));
  const qs = r.ids.map((id) => byId[id]).filter(Boolean);
  if (!qs.length) return Q.discardRun(); // questions changed since it was saved
  Object.assign(S, { screen: "quiz", topic: r.topic, qs, i: Math.min(r.i, qs.length - 1), answered: r.answered || {},
    streak: r.streak || 0, best: r.best || 0, mode: r.mode || "test", pending: [], openShown: false, reviewing: false, flipped: false,
    timeTotal: r.timeTotal || 0, timeLeft: r.timeTotal ? Math.max(1, r.timeLeft || 0) : 0, timeUsed: 0, timeUp: false, lost: 0 });
  await R.morph(document.querySelector("#app .deck.resume"), () => { document.documentElement.dataset.topic = r.topic; R.quiz(); }, ".quiz-screen");
  startClock();
};
Q.discardRun = () => { delete P.run; save(); R.closeSheet(); Q.home(); };

/* ---------- answering ---------- */
function markWrong(id, add) {
  const t = topicOf(id); // route to the question's own topic, even in aggregate mode
  const set = new Set(P.wrong[t] || []);
  if (add) { set.add(id); P.wrongAt[id] = Date.now(); } else { set.delete(id); delete P.wrongAt[id]; }
  P.wrong[t] = [...set]; save();
}

/* ---------- wrong-answer book + search (both browse the whole question bank) ---------- */
async function openBank(screen, render) {
  let all;
  try { all = await loadTopic("all"); } catch (e) { return loadFailed(); }
  S.screen = screen; document.documentElement.removeAttribute("data-topic");
  render(all);
}
Q.wrongIds = () => unionWrong();
Q.openWrongBook = () => openBank("wrongbook", R.wrongBook);
Q.openSearch = () => openBank("search", R.search);
Q.understood = (id) => { markWrong(id, false); R.wrongBook(); }; // "Đã hiểu": take it out of the book
Q.pick = (key) => {
  const q = Q.cur();
  if (S.reviewing) return;
  if (S.mode === "exam") { // record/toggle selection, no grading, freely changeable
    const cur = new Set((S.answered[q.id] && S.answered[q.id].picked) || []);
    if (q.type === "multiple-answer") { cur.has(key) ? cur.delete(key) : cur.add(key); }
    else { cur.clear(); cur.add(key); }
    S.answered[q.id] = { picked: [...cur], graded: false };
    persistRun();
    return R.quiz();
  }
  if (S.answered[q.id]) return;
  if (q.type === "multiple-answer") {
    const s = new Set(S.pending); s.has(key) ? s.delete(key) : s.add(key); S.pending = [...s]; R.quiz();
  } else { S.pending = [key]; Q.submit(); }
};
Q.submit = () => { // test mode only (instant grading)
  const q = Q.cur();
  if (q.type === "open") { S.openShown = true; return R.quiz(); }
  if (!S.pending.length) return;
  const keys = Q.cKeys(q);
  const correct = keys.length === S.pending.length && keys.every((k) => S.pending.includes(k));
  S.answered[q.id] = { picked: S.pending, correct };
  S.lost = correct ? 0 : S.streak; // a streak that just went out (the chip puffs into smoke)
  S.streak = correct ? S.streak + 1 : 0; S.best = Math.max(S.best, S.streak);
  buzzAnswer(correct);
  markWrong(q.id, !correct);
  S.pending = []; persistRun(); R.quiz();
};
Q.next = () => {
  if (S.i >= S.qs.length - 1) {
    if (S.reviewing) return Q.toResults();
    if (S.mode === "exam") return Q.submitExam();
    return Q.finish();
  }
  S.i++; S.pending = []; S.openShown = false; S.flipped = false; persistRun(); R.quiz();
};
Q.prev = () => { if (S.i <= 0) return; S.i--; S.pending = []; S.openShown = false; S.flipped = false; persistRun(); R.quiz(); };
Q.jump = (i) => { R.closeSheet(); S.i = i; S.pending = []; S.openShown = false; S.flipped = false; persistRun(); R.quiz(); };

/* ---------- flashcards: flip to see the answer, then rate yourself ---------- */
Q.flip = () => { S.flipped = !S.flipped; R.flipCard(); };
Q.rate = (known) => {
  const q = Q.cur();
  S.answered[q.id] = { picked: [], correct: known, graded: true };
  S.streak = known ? S.streak + 1 : 0; S.best = Math.max(S.best, S.streak);
  Q.buzz(known ? BUZZ.ok : BUZZ.no);
  markWrong(q.id, !known); // "chưa nhớ" joins the wrong-answer review list
  Q.next();
};
Q.navOpen = () => R.navigator();

/* ---------- mock-exam flow (grade at the end) ---------- */
// Every submit asks first in a sheet (R.confirmSubmit), which calls back with confirmed = true.
Q.submitExam = (confirmed) => {
  const left = S.qs.filter((q) => !(S.answered[q.id] && S.answered[q.id].picked.length)).length;
  if (confirmed !== true) return R.confirmSubmit(left);
  stopClock();
  S.timeUsed = S.timeTotal - S.timeLeft;
  R.closeSheet();
  for (const q of S.qs) {
    const keys = Q.cKeys(q);
    const picked = (S.answered[q.id] && S.answered[q.id].picked) || [];
    const correct = picked.length > 0 && keys.length === picked.length && keys.every((k) => picked.includes(k));
    S.answered[q.id] = { picked, correct, graded: true };
    markWrong(q.id, !correct);
  }
  Q.finish();
};
Q.review = () => { R.closeSheet(); S.reviewing = true; S.i = 0; R.quiz(); };
Q.toResults = () => {
  const correct = S.qs.filter((q) => S.answered[q.id] && S.answered[q.id].correct).length;
  R.results({ done: S.qs.length, correct, total: S.qs.length, best: S.best });
};

Q.finish = () => {
  const done = Object.keys(S.answered).length;
  const correct = Object.values(S.answered).filter((a) => a.correct).length;
  const prevBest = (P.progress[S.topic] || {}).best || 0;
  const pct = S.qs.length ? Math.round((correct / S.qs.length) * 100) : 0;
  // Flashcards are self-rated, so they never count towards the best score.
  if (S.mode !== "cards") P.progress[S.topic] = { done, correct, total: S.qs.length, best: Math.max(prevBest, pct) };
  delete P.run;
  save();
  R.results({ done, correct, total: S.qs.length, best: S.best });
};

/* ---------- chrome ---------- */
const darkMQ = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
// The home button flips between light and dark explicitly (leaving "auto" if it was set).
// The new theme spreads out in a circle from the button that was pressed (R.themeSwap).
Q.toggleTheme = (el) => R.themeSwap(el, () => {
  P.theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  save(); applyTheme();
});
function applyTheme() {
  const root = document.documentElement;
  root.dataset.theme = P.theme === "auto" ? (darkMQ && darkMQ.matches ? "dark" : "light") : P.theme;
  root.dataset.size = P.settings.size;
  root.dataset.motion = P.settings.motion;
}
Q.openSettings = () => { S.screen = "settings"; R.settings(); };
Q.dismissInstall = () => { P.installDismissed = true; save(); R.home(); };
Q.setSetting = (k, v, el) => {
  if (k === "theme") return R.themeSwap(el, () => { P.theme = v; save(); applyTheme(); R.syncSettings(); });
  if (k === "size") { P.settings.size = v; save(); applyTheme(); return R.syncSettings(); }
  P.settings[k] = v;
  save(); applyTheme(); R.settings();
};

Q.init = () => {
  applyTheme();
  if (darkMQ && darkMQ.addEventListener) darkMQ.addEventListener("change", () => { if (P.theme === "auto") applyTheme(); });
  document.addEventListener("keydown", (e) => {
    if (S.screen !== "quiz" || R.sheetOpen()) return; // an open sheet owns the keyboard (focus trap, Esc)
    if (e.target.closest && e.target.closest("input, textarea")) return;
    const q = Q.cur(); if (!q) return;
    const k = e.key.toLowerCase();
    if (S.mode === "cards" && !S.reviewing) { // Space/Enter flips, then 1 = chưa nhớ, 2 = đã nhớ
      if (k === " " || k === "enter") { e.preventDefault(); if (!S.flipped) Q.flip(); }
      else if (S.flipped && k === "1") R.rateFly(false);
      else if (S.flipped && k === "2") R.rateFly(true);
      else if (k === "arrowleft") Q.prev();
      return;
    }
    // Enter on a focused button activates that button instead (e.g. "Câu tiếp" in the feedback panel).
    if (k === "enter" && e.target.closest && e.target.closest("button")) return;
    if (k === "arrowright" || k === "enter") { e.preventDefault(); Q.next(); }
    else if (k === "arrowleft") Q.prev();
    else if (S.reviewing) return;
    else if (k === " " && S.mode === "test") { e.preventDefault(); if (!S.answered[q.id]) Q.submit(); }
    else if (q.options) {
      const idx = /[1-9]/.test(k) ? +k - 1 : "abcdefgh".indexOf(k);
      if (idx >= 0 && idx < q.options.length) Q.pick(q.options[idx].key);
    }
  });
  Q.home();
};
