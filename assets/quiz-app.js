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

const LS = "quiz.v2";
const loadP = () => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch { return {}; } };
let P = Object.assign({ theme: "light", progress: {}, wrong: {} }, loadP());
const save = () => localStorage.setItem(LS, JSON.stringify(P));
Q.P = () => P;

const S = (Q.state = { screen: "home", topic: null, qs: [], i: 0, answered: {},
  streak: 0, best: 0, mode: "test", pending: [], openShown: false, reviewing: false });
Q.cur = () => S.qs[S.i];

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
    } else cache[key] = (await (await fetch(TOPICS.find((t) => t.key === key).file)).json()).questions;
  }
  return cache[key];
}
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
Q.home = () => { S.screen = "home"; document.documentElement.removeAttribute("data-topic"); R.home(); };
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
  try { all = await fetchTopic(key); } catch (e) { return R.loadError(); }
  R.closeSheet();
  let qs = all;
  if (opts.reviewOnly) { const w = key === "all" ? unionWrong() : new Set(P.wrong[key] || []); qs = all.filter((q) => w.has(q.id)); }
  if (opts.shuffle) qs = shuffle(qs);
  if (opts.count && opts.count < qs.length) qs = qs.slice(0, opts.count);
  Object.assign(S, { screen: "quiz", topic: key, qs, i: 0, answered: {}, streak: 0,
    best: 0, mode: opts.mode || "test", pending: [], openShown: false, reviewing: false });
  document.documentElement.dataset.topic = key;
  R.quiz();
};

/* ---------- answering ---------- */
function markWrong(id, add) {
  const t = topicOf(id); // route to the question's own topic, even in aggregate mode
  const set = new Set(P.wrong[t] || []);
  add ? set.add(id) : set.delete(id);
  P.wrong[t] = [...set]; save();
}
Q.pick = (key) => {
  const q = Q.cur();
  if (S.reviewing) return;
  if (S.mode === "exam") { // record/toggle selection, no grading, freely changeable
    const cur = new Set((S.answered[q.id] && S.answered[q.id].picked) || []);
    if (q.type === "multiple-answer") { cur.has(key) ? cur.delete(key) : cur.add(key); }
    else { cur.clear(); cur.add(key); }
    S.answered[q.id] = { picked: [...cur], graded: false };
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
  S.streak = correct ? S.streak + 1 : 0; S.best = Math.max(S.best, S.streak);
  markWrong(q.id, !correct);
  S.pending = []; R.quiz();
};
Q.next = () => {
  if (S.i >= S.qs.length - 1) {
    if (S.reviewing) return Q.toResults();
    if (S.mode === "exam") return Q.submitExam();
    return Q.finish();
  }
  S.i++; S.pending = []; S.openShown = false; R.quiz();
};
Q.prev = () => { if (S.i <= 0) return; S.i--; S.pending = []; S.openShown = false; R.quiz(); };
Q.jump = (i) => { R.closeSheet(); S.i = i; S.pending = []; S.openShown = false; R.quiz(); };
Q.navOpen = () => R.navigator();

/* ---------- mock-exam flow (grade at the end) ---------- */
// Every submit asks first in a sheet (R.confirmSubmit), which calls back with confirmed = true.
Q.submitExam = (confirmed) => {
  const left = S.qs.filter((q) => !(S.answered[q.id] && S.answered[q.id].picked.length)).length;
  if (confirmed !== true) return R.confirmSubmit(left);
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
  P.progress[S.topic] = { done, correct, total: S.qs.length, best: Math.max(prevBest, pct) };
  save();
  R.results({ done, correct, total: S.qs.length, best: S.best });
};

/* ---------- chrome ---------- */
Q.toggleTheme = () => { P.theme = P.theme === "dark" ? "light" : "dark"; save(); applyTheme(); R.refreshTheme(); };
function applyTheme() { document.documentElement.dataset.theme = P.theme; }

Q.init = () => {
  applyTheme();
  document.addEventListener("keydown", (e) => {
    if (S.screen !== "quiz") return;
    const q = Q.cur(); if (!q) return;
    const k = e.key.toLowerCase();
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
