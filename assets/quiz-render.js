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
  flag: '<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>',
  flip: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
  back: '<path d="m15 6-6 6 6 6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  notebook: '<path d="M5 4a2 2 0 0 1 2-2h11v18H7a2 2 0 0 0-2 2V4Z"/><path d="M5 20a2 2 0 0 1 2-2h11"/><path d="m10 7 4 4M14 7l-4 4"/>',
  wifiOff: '<path d="M2 8.8a15 15 0 0 1 4.2-2.6M10.7 5a15 15 0 0 1 11.3 3.8M5 12.9a10 10 0 0 1 5.2-2.7M14.8 10.6A10 10 0 0 1 19 12.9M8.5 16.4a5 5 0 0 1 7 0M12 20h.01M3 3l18 18"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
  share: '<path d="M12 3v12M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
  moon: '<path d="M21 12.8A8 8 0 1 1 11.2 3 6.5 6.5 0 0 0 21 12.8Z"/>',
  sun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19"/>',
};
const svg = (n, w = 20) => `<svg class="ic" width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${SVG_P[n]}</svg>`;
// Q.ALL.count is a hard-coded label; show the real number of questions instead.
const totalCount = () => Q.TOPICS.reduce((a, t) => a + t.count, 0);
const topicName = (t) => (t.aggregate ? "Thi tổng hợp" : t.label);

// opt.still: no slide-in (swapping one sheet for the next); opt.locked: tapping outside or Esc does not close it.
// Focus moves into the sheet and stays there (Tab / Shift+Tab wrap around); closing returns it to the opener.
const FOCUSABLE = 'button:not([disabled]):not([tabindex="-1"]), [href], input, [tabindex]:not([tabindex="-1"])';
function mountSheet(html, opt = {}) {
  const was = sheetRoot().firstElementChild;
  if (!was) R._opener = document.activeElement; // swapping sheets keeps the original opener
  // A dismissable sheet's grab bar is a real handle: drag it (or the header) down, or tap it, to close.
  if (!opt.locked) html = html.replace('<div class="grab"></div>',
    '<button class="grab" tabindex="-1" aria-label="Kéo xuống hoặc bấm để đóng" onclick="R.grabTap()"></button>');
  sheetRoot().innerHTML =
    `<div class="overlay ${opt.still ? "still" : ""}" ${opt.locked ? 'data-locked="1"' : `onclick="if(event.target===this)R.closeSheet()"`}><div class="sheet" role="dialog" aria-modal="true">${html}</div></div>`;
  const sheet = sheetRoot().querySelector(".sheet"), h = sheet.querySelector("h2");
  if (h) { h.id = "sheet-title"; sheet.setAttribute("aria-labelledby", "sheet-title"); }
  if (!opt.locked) dragToClose(sheet);
  R._dragged = false;
  const first = sheet.querySelector(FOCUSABLE);
  if (first) first.focus({ preventScroll: true });
}
// The sheet follows the finger down and the dim behind it lightens. Past a third of its height,
// or a quick flick, it closes; otherwise it springs back. Buttons in the header keep their taps.
function dragToClose(sheet) {
  const ov = sheet.parentElement;
  let g = null;
  sheet.addEventListener("pointerdown", (e) => {
    const t = e.target;
    if (!t.closest(".grab, .s-head") || (t.closest("button") && !t.closest(".grab"))) return;
    g = { y: e.clientY, t: performance.now(), dy: 0, v: 0, id: e.pointerId, h: sheet.offsetHeight };
    try { sheet.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
    sheet.classList.add("dragging"); R._dragged = false;
  });
  sheet.addEventListener("pointermove", (e) => {
    if (!g || e.pointerId !== g.id) return;
    const now = performance.now(), d = e.clientY - g.y;
    g.v = (d - g.dy) / Math.max(1, now - g.t); g.t = now; g.dy = d;
    if (Math.abs(d) > 4) R._dragged = true;
    sheet.style.transform = `translateY(${d > 0 ? d : d / 4}px)`; // a little give upwards
    ov.style.setProperty("--dim", (1 - Math.max(0, d) / g.h).toFixed(3));
  });
  const end = (e) => {
    if (!g || e.pointerId !== g.id) return;
    const { dy, v, h } = g; g = null;
    sheet.classList.remove("dragging");
    if (dy > h / 3 || (v > 0.5 && dy > 30)) {
      sheet.style.transform = "translateY(110%)"; ov.style.setProperty("--dim", 0);
      setTimeout(() => { if (sheet.isConnected) R.closeSheet(); }, 240);
    } else { sheet.style.transform = ""; ov.style.removeProperty("--dim"); }
  };
  sheet.addEventListener("pointerup", end);
  sheet.addEventListener("pointercancel", end);
}
R.grabTap = () => { if (!R._dragged) R.closeSheet(); R._dragged = false; };
R.sheetOpen = () => !!sheetRoot().firstElementChild;
R.closeSheet = () => {
  const open = R.sheetOpen();
  sheetRoot().innerHTML = "";
  // Back to whatever opened it, if that is still on screen (a re-render may have replaced it).
  if (open && R._opener && document.contains(R._opener)) R._opener.focus({ preventScroll: true });
  R._opener = null;
};
document.addEventListener("keydown", (e) => {
  const ov = sheetRoot() && sheetRoot().firstElementChild; if (!ov) return;
  if (e.key === "Escape") { if (!ov.dataset.locked) { e.preventDefault(); R.closeSheet(); } return; }
  if (e.key !== "Tab") return;
  const items = [...ov.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
  if (!items.length) return e.preventDefault();
  const first = items[0], last = items[items.length - 1], inside = ov.contains(document.activeElement);
  if (e.shiftKey && (document.activeElement === first || !inside)) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && (document.activeElement === last || !inside)) { e.preventDefault(); first.focus(); }
});
// Each screen names itself in the browser tab and, when it is new, takes focus on its heading
// so keyboard and screen-reader users start at the top of what changed.
function screenTitle(title, focusSel) {
  document.title = title ? `${title} · Ôn tập` : "Ôn tập trắc nghiệm";
  const el = focusSel && app().querySelector(focusSel);
  if (el) { if (!el.matches(FOCUSABLE)) el.setAttribute("tabindex", "-1"); el.focus({ preventScroll: true }); }
}
// A polite live region for things that change without a new screen (exam clock marks).
R.announce = (text) => {
  let el = document.getElementById("live");
  if (!el) { el = document.createElement("div"); el.id = "live"; el.className = "sr"; el.setAttribute("aria-live", "polite"); document.body.appendChild(el); }
  el.textContent = ""; setTimeout(() => (el.textContent = text), 60);
};
const clockText = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
const clockSpoken = (s) => `${Math.floor(s / 60)} phút ${s % 60} giây`;
// Called right after the theme flips: colours cross-fade while "theming" is on, the icon spins in.
// noFade: the circular reveal (R.themeSwap) is already animating the change.
R.refreshTheme = (noFade) => {
  const root = document.documentElement;
  if (!noFade) {
    root.classList.add("theming");
    clearTimeout(R._themeT); R._themeT = setTimeout(() => root.classList.remove("theming"), 450);
  }
  const b = document.getElementById("theme-btn");
  if (b) { b.innerHTML = svg(isDark() ? "sun" : "moon").replace('class="ic"', 'class="ic spin"'); b.setAttribute("aria-pressed", isDark()); }
};

/* ---------------- SCREEN MORPH + THEME REVEAL (View Transitions API) ---------------- */
// Browsers without it (or with reduced motion) simply swap, exactly as before.
const canVT = () => !!document.startViewTransition && !reduceMotion();
// The element named "morph" before the swap grows or shrinks into the one named after it
// (a home deck into the quiz screen, and back). Resolves once the new screen is rendered.
// Safety net: a page that is not painting (backgrounded at the wrong moment) may never run the
// transition's callback, so after 600 ms the swap happens without it. `once` guards double runs.
const once = (fn) => { let ran = false; return () => { if (!ran) { ran = true; fn(); } }; };
R.morph = (fromEl, render, toSel) => {
  if (!canVT() || !fromEl) { render(); return Promise.resolve(); }
  fromEl.style.viewTransitionName = "morph";
  const swap = once(() => {
    fromEl.style.viewTransitionName = "";
    render();
    const to = toSel && document.querySelector(toSel);
    if (to) to.style.viewTransitionName = "morph";
  });
  const t = document.startViewTransition(swap);
  const late = setTimeout(() => { t.skipTransition(); swap(); }, 600);
  t.updateCallbackDone.finally(() => clearTimeout(late)).catch(() => {});
  t.ready.catch(() => {}); // rejects when skipped; nothing to do then
  t.finished.finally(() => document.querySelectorAll("#app [style*='view-transition-name']").forEach((el) => (el.style.viewTransitionName = ""))).catch(() => {});
  return Promise.race([t.updateCallbackDone.catch(() => {}), new Promise((r) => setTimeout(r, 620))]);
};
// Light/dark: the new theme spreads out in a circle from the button that was pressed.
R.themeSwap = (origin, apply) => {
  if (!canVT() || !origin) { apply(); return R.refreshTheme(); }
  const r = origin.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  const rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const root = document.documentElement;
  root.classList.add("vt-theme");
  const swap = once(() => { apply(); R.refreshTheme(true); });
  const t = document.startViewTransition(swap);
  const late = setTimeout(() => { t.skipTransition(); swap(); }, 600);
  t.updateCallbackDone.finally(() => clearTimeout(late)).catch(() => {});
  t.ready.then(() => root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${rad}px at ${x}px ${y}px)`] },
    { duration: 520, easing: "cubic-bezier(.4,0,.2,1)", pseudoElement: "::view-transition-new(root)" })).catch(() => {});
  t.finished.finally(() => root.classList.remove("vt-theme"));
};
const isDark = () => document.documentElement.dataset.theme === "dark"; // resolved, so "auto" works too
const MODE_NAME = { test: "Luyện tập", exam: "Thi thử", cards: "Lật thẻ" };
// "Hôm nay, 21:40" / "Hôm qua, 21:40" / "20/10"
function whenLabel(ts) {
  const d = new Date(ts), now = new Date(), hm = d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
  const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((day(now) - day(d)) / 864e5);
  return diff === 0 ? `Hôm nay, ${hm}` : diff === 1 ? `Hôm qua, ${hm}` : d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" });
}
// "Hôm nay" / "Hôm qua" / "20/10" ("" when unknown, e.g. wrong answers saved before timestamps existed)
function dayLabel(ts) {
  if (!ts) return "";
  const d = new Date(ts), now = new Date(), day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((day(now) - day(d)) / 864e5);
  return diff === 0 ? "Hôm nay" : diff === 1 ? "Hôm qua" : d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" });
}
// The correct answer text of a question (several lines for multiple-answer, the model answer for open ones).
const answerOf = (q) => {
  if (q.type === "open") return [{ k: "", t: q.answer || "" }];
  const byKey = Object.fromEntries((q.options || []).map((o) => [o.key, o.text]));
  return Q.cKeys(q).map((k) => ({ k, t: byKey[k] || "" }));
};
// Accent-insensitive search: "giay" finds "giày". Folding keeps one char per char, so match
// positions in the folded text are also positions in the original.
const fold = (s) => [...(s || "")].map((c) => (c.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase()[0] || " ")).join("");
function highlight(text, needle) {
  if (!needle) return esc(text);
  const chars = [...text], low = fold(text);
  let out = "", i = 0, j;
  while ((j = low.indexOf(needle, i)) !== -1) {
    out += esc(chars.slice(i, j).join("")) + `<mark>${esc(chars.slice(j, j + needle.length).join(""))}</mark>`;
    i = j + needle.length;
  }
  return out + esc(chars.slice(i).join(""));
}
// "Vì sao đúng" + optional "Mẹo nhớ". Questions without an explanation keep the old "Ghi nhớ" line.
// tag: "div" normally, "span" inside the flip card (a button). needle: search term to highlight.
function whyHTML(q, tag = "div", needle = "") {
  if (!q.explanation) return `<${tag} class="note"><b>Ghi nhớ:</b> ${esc(Q.memory(q))}</${tag}>`;
  const tip = q.tip ? `<span class="tipline">${svg("bulb", 16)}<span><b>Mẹo nhớ:</b> ${highlight(q.tip, needle)}</span></span>` : "";
  return `<${tag} class="note why"><b>Vì sao đúng:</b> ${highlight(q.explanation, needle)}${tip}</${tag}>`;
}
// The unfinished run, shown on top of the home screen.
function resumeCard(r) {
  const t = Q.topicMeta(r.topic); if (!t) return "";
  const states = r.ids.map((id) => { const a = r.answered[id];
    return a && a.correct !== undefined ? (a.correct ? "ok" : "no") : a && a.picked && a.picked.length ? "pk" : ""; });
  const done = states.filter(Boolean).length, ok = states.filter((s) => s === "ok").length, no = states.filter((s) => s === "no").length;
  const segs = r.ids.length <= 40
    ? `<div class="segs" aria-hidden="true">${states.map((s, i) => `<i class="${i === r.i ? "cur" : s}"></i>`).join("")}</div>`
    : `<div class="qprog" aria-hidden="true"><i style="width:${((r.i + 1) / r.ids.length) * 100}%"></i></div>`;
  const stats = r.mode === "exam" ? `<span>Đã trả lời ${done}/${r.ids.length} câu</span>${r.timeTotal ? `<span class="warnc">Còn ${clockText(r.timeLeft || 0)}</span>` : ""}`
    : r.mode === "cards" ? `<span>Thẻ ${r.i + 1}/${r.ids.length}</span><span class="okc">Đã nhớ ${ok}</span><span class="warnc">Chưa nhớ ${no}</span>`
    : `<span>Đã làm ${done}/${r.ids.length} câu</span><span class="okc">Đúng ${ok}</span><span class="noc">Sai ${no}</span>`;
  return `<div class="deck resume" data-topic="${r.topic}"><section class="card">
    <div class="rhead"><span class="tile">${svg(HICON[r.topic], 22)}</span>
      <div><div class="rlbl">BÀI ĐANG LÀM DỞ</div><b>${topicName(t)} · ${MODE_NAME[r.mode] || ""}</b></div>
      <span class="rwhen">${whenLabel(r.at)}</span></div>
    ${segs}
    <div class="rstats">${stats}</div>
    <div class="row-btns">
      <button class="btn btn-accent" onclick="Q.resume()">Tiếp tục ${r.mode === "cards" ? "thẻ" : "câu"} ${r.i + 1} ${svg("arrow", 18)}</button>
      <button class="ibtn" onclick="R.confirmDiscard()" aria-label="Bỏ bài đang làm">${svg("trash", 18)}</button>
    </div></section></div>`;
}
R.confirmDiscard = () => mountSheet(`<div class="grab"></div>
  <div class="s-head"><div><h2>Bỏ bài đang làm?</h2><p>Tiến độ của lượt này sẽ bị xoá. Các câu sai đã ghi nhận vẫn được giữ lại.</p></div></div>
  <div class="row-btns"><button class="btn btn-ghost" onclick="R.closeSheet()">Giữ lại</button>
    <button class="btn btn-danger" onclick="Q.discardRun()">Bỏ bài</button></div>`);
// Average of the best scores of the topics tried so far (null before any run).
const overallBest = () => {
  const P = Q.P(), tried = Q.TOPICS.filter((t) => P.progress[t.key]);
  return tried.length ? Math.round(tried.reduce((a, t) => a + (P.progress[t.key].best || 0), 0) / tried.length) : null;
};
const iconBtn = (icon, onclick, label, cls = "") => `<button class="ibtn ${cls}" onclick="${onclick}" aria-label="${label}">${svg(icon, 18)}</button>`;

/* ---------------- HOME ---------------- */
R.home = () => {
  clearToast();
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
    ? `<div class="row-btns sum-btns">
        <button class="btn btn-ink" onclick="Q.start('all',{reviewOnly:true,mode:'test'})">${svg("redo", 18)} Ôn lại ${wrongTotal} câu sai</button>
        <button class="btn btn-ghost" onclick="Q.openWrongBook()">${svg("notebook", 18)} Sổ câu sai</button></div>`
    : attempted.length ? "" : `<p class="empty-note">Chưa có lượt ôn nào. Chọn một bộ câu hỏi bên dưới để bắt đầu.</p>`;

  const deck = (t) => {
    const pr = prog(t.key);
    const right = pr ? `<span class="r">${delta(t.key)}<span class="pct">${best(t.key)}%</span></span>` : `<span class="new">Mới</span>`;
    return `<div class="deck" data-topic="${t.key}" data-deck="${t.key}">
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

  const run = P.run;
  // First home screen of the day: the decks are dealt out one by one (CSS .home.deal).
  const today = new Date().toDateString();
  const deal = P.dealDay !== today && !reduceMotion();
  if (P.dealDay !== today) Q.setPref("dealDay", today);
  app().innerHTML = `<div class="home ${deal ? "deal" : ""}">
    <header class="top">
      <div class="brand"><span class="mark">${svg("deck")}</span>Ôn tập trắc nghiệm</div>
      <div class="top-btns">
        <button class="ibtn" onclick="Q.openSearch()" aria-label="Tra cứu câu hỏi">${svg("search")}</button>
        <button class="ibtn" id="theme-btn" onclick="Q.toggleTheme(this)" aria-label="Chế độ tối" aria-pressed="${isDark()}">${svg(isDark() ? "sun" : "moon")}</button>
        <button class="ibtn" onclick="Q.openSettings()" aria-label="Cài đặt hiển thị">${svg("gear")}</button>
      </div>
    </header>
    <section class="greet"><p>${hello}</p><h1>${run ? "Làm tiếp bài<br>đang dở nhé?" : "Hôm nay ôn<br>chủ đề nào?"}</h1></section>
    ${run ? resumeCard(run) : ""}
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
      <div class="deck feat" data-topic="all" data-deck="all">
        <button class="dcard feat ${gained("all") ? "just" : ""}" onclick="Q.openSetup('all')">
          <span class="tile">${svg(HICON.all, 22)}</span>
          <span class="body"><span class="row1"><span>Thi tổng hợp</span>${delta("all")}</span>
            <small>${totalCount()} câu xen kẽ cả 3 chủ đề${allBest}</small></span>
          ${svg("arrow")}
        </button></div>
      ${Q.TOPICS.map(deck).join("")}
    </div>
    ${installCard()}
  </div>`;
  R._shown = null;
  window.scrollTo(0, 0);
  screenTitle("", ".greet h1");
};

/* ---------------- SETUP SHEET ---------------- */
R._setup = {};
const startLabel = () => {
  const st = R._setup;
  if (st.mode === "exam") return `${svg("clock", 18)} Bắt đầu thi · ${Q.examSpec(st.topic, st.total).minutes} phút`;
  return `Bắt đầu · ${st.count} câu ${svg("arrow", 18)}`;
};
// The mock exam replaces the count picker with the fixed exam spec and locks shuffling on.
const examInfo = (key, total) => {
  const sp = Q.examSpec(key, total);
  return `<div class="exam-info"><div class="ei-lbl">ĐỀ NHƯ THI THẬT</div>
    <div class="ei-nums"><div><b>${sp.count}</b><span>câu</span></div><div><b>${sp.minutes}</b><span>phút</span></div><div><b>${Q.EXAM.pass}%</b><span>để đạt</span></div></div>
    <p>Hết giờ bài tự nộp. Câu chưa làm tính là sai. Rời màn làm bài thì đồng hồ tạm dừng.</p></div>`;
};
R.setup = (t, total, wrongCount) => {
  if (t.aggregate) total = Math.min(total, totalCount());
  R._setup = { topic: t.key, total, count: Math.min(20, total), shuffle: true, mode: "test" };
  const counts = [10, 20, 50, total].filter((v, i, a) => v <= total && a.indexOf(v) === i);
  const countBtns = counts.map((c) =>
    `<button class="${c === R._setup.count ? "on" : ""}" aria-pressed="${c === R._setup.count}" onclick="R.setPick('count',${c},this)">${c === total ? "Tất cả" : c}</button>`).join("");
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
    <div class="field count-field"><span class="lbl" id="count-lbl">Số câu</span><div class="counts" role="group" aria-labelledby="count-lbl">${countBtns}</div></div>
    <div class="field"><span class="lbl" id="mode-lbl">Chế độ</span>
      <div class="modes" role="group" aria-labelledby="mode-lbl">
        <button class="mode on" aria-pressed="true" onclick="R.setPick('mode','test',this)"><b>${svg("check", 16)}Luyện tập</b><span>Chấm ngay từng câu</span></button>
        <button class="mode" aria-pressed="false" onclick="R.setPick('mode','exam',this)"><b>${svg("clock", 16)}Thi thử</b><span>Đề như thi thật, có giờ</span></button>
        <button class="mode" aria-pressed="false" onclick="R.setPick('mode','cards',this)"><b>${svg("flip", 16)}Lật thẻ</b><span>Tự nhớ rồi lật xem đáp án</span></button>
      </div></div>
    <div id="exam-slot"></div>
    <div class="sw-row">
      <div><label for="shuffle-sw">Trộn thứ tự câu hỏi</label><p class="sw-sub" id="shuffle-sub" hidden>Luôn bật khi thi thử</p></div>
      <button class="switch on" id="shuffle-sw" role="switch" aria-checked="true" aria-describedby="shuffle-sub" onclick="R.toggleSwitch(this)"></button>
    </div>
    <button class="btn btn-accent btn-lg btn-block start" id="start-btn" onclick="Q.start(R._setup.topic,R._setup)">${startLabel()}</button>`);
};
R.setPick = (f, v, btn) => {
  R._setup[f] = v;
  [...btn.parentElement.children].forEach((b) => { b.classList.toggle("on", b === btn); b.setAttribute("aria-pressed", b === btn); });
  if (f === "mode") {
    const exam = v === "exam", st = R._setup, sw = document.getElementById("shuffle-sw");
    document.querySelector(".count-field").hidden = exam;
    document.getElementById("exam-slot").innerHTML = exam ? examInfo(st.topic, st.total) : "";
    document.getElementById("shuffle-sub").hidden = !exam;
    sw.classList.toggle("locked", exam);
    sw.classList.toggle("on", exam || st.shuffle);
    sw.setAttribute("aria-checked", exam || st.shuffle);
    sw.setAttribute("aria-disabled", exam);
  }
  document.getElementById("start-btn").innerHTML = startLabel();
};
R.toggleSwitch = (sw) => {
  if (R._setup.mode === "exam") return; // locked on while the mock exam is picked
  R._setup.shuffle = sw.classList.toggle("on"); sw.setAttribute("aria-checked", R._setup.shuffle);
};

/* ---------------- QUIZ ---------------- */
// The feedback panel slides up once, on the render right after a question is graded.
// R._fx remembers which questions already played; it resets whenever Q.start builds a new question list.
R._fx = {};
R.quiz = () => {
  const S = Q.state, q = Q.cur(); if (!q) return;
  S.screen = "quiz"; // results screen flips this off so keyboard shortcuts stop there
  if (R._qs !== S.qs) {
    R._qs = S.qs; R._fx = {}; R._swiped = false;
    // Q.finish overwrites the best score before results render, so remember the old one now.
    const pr = Q.P().progress[S.topic];
    R._prevBest = pr ? pr.best || 0 : null;
    R._prevOverall = overallBest(); // for the home screen's "score went up" animation
  }
  // Re-rendering replaces every node, so remember what had focus and put it back afterwards.
  const focusKey = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.focus : null;
  if (S.mode === "cards") return cardsScreen(q, focusKey);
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
  // Direction of travel: the next question rises off the deck as the old card slides away left;
  // going back (or jumping) the cards slide the way you are moving, so it is clear where you went.
  const moved = fresh && R._shown != null ? Math.sign(S.i - R._lastI) : 0;
  const step = moved > 0 && S.i === R._lastI + 1;
  // A swiped card has already flown off, so it does not slide off the deck a second time.
  const outgoing = moved && !R._swiped ? document.querySelector(".qmain .qcard") : null;
  const enter = !fresh ? "" : step && outgoing ? "rise" : moved > 0 ? "from-r" : moved < 0 ? "from-l" : "in";
  R._blink = moved !== 0 && !step; // the navigator cell of a jumped-to question blinks once
  // Stepping onto the second half raises the half-way flag on the progress bar (once, going forward).
  const n = S.qs.length, halfwayNow = fresh && !S.reviewing && n >= 6 && n <= 40 && S.i === Math.ceil(n / 2) && R._lastI === S.i - 1;
  R._flagRaise = halfwayNow;
  R._swiped = false;
  R._shown = q.id; R._lastI = S.i;
  // Streak chip: bumps on a right answer, pops a level at 3 / 5 / 10, puffs out when a streak breaks.
  const streakFx = !answerFx ? "" : a.correct ? (streakLevel(S.streak) > streakLevel(S.streak - 1) ? "level" : "up") : S.lost > 0 ? "out" : "";
  const mode = S.reviewing ? "Xem lại" : S.mode === "exam" ? "Thi thử" : "Luyện tập";
  const timed = examOpen() && S.timeTotal;
  app().innerHTML = `<div class="quiz-screen ${panel ? "has-fb" : ""} ${timed ? "timed" : ""}">
    <header class="qtop">
      ${iconBtn("x", "Q.home()", "Về trang chủ")}
      <div class="qtitle"><small>${topicName(t)} · ${mode}</small><b>Câu ${S.i + 1} / ${S.qs.length}</b></div>
      ${timed ? clockChip() : ""}
      ${iconBtn("grid", "Q.navOpen()", "Danh sách câu", "nav-btn")}
    </header>
    ${progressHTML(answerFx)}
    <div class="qlayout">
      <main class="qmain">
        <div class="qstats">${statsInner(done, correct, streakFx)}</div>
        <div class="deck"><article class="qcard ${enter}">${cardInner(q, answerFx)}</article></div>
        ${panel ? feedbackPanel(q, a, fx) : `<footer class="abar">${actionInner(q)}</footer>`}
      </main>
      <aside class="side">${sideInner(done, correct)}</aside>
    </div>
  </div>`;
  if (outgoing) {
    // Re-attaching a node replays its animations, so strip the one-shot ones first.
    outgoing.classList.remove("in", "rise", "from-r", "from-l");
    outgoing.querySelectorAll(".fx, .shake, .pulse").forEach((e) => e.classList.remove("fx", "shake", "pulse"));
    outgoing.classList.add(moved > 0 ? "out" : "out-r");
    outgoing.setAttribute("aria-hidden", "true");
    outgoing.querySelectorAll("button").forEach((b) => b.setAttribute("tabindex", "-1"));
    document.querySelector(".qmain .deck").appendChild(outgoing);
    outgoing.addEventListener("animationend", () => outgoing.remove());
    setTimeout(() => outgoing.remove(), 800); // fallback, e.g. reduced motion (hidden by CSS)
  }
  if (answerFx && a.correct && Q.isMilestone(S.streak)) R.toast(S.streak);
  if (halfwayNow) R.notice("flag", "Đã qua nửa chặng!", `Còn ${n - S.i} câu nữa thôi`);
  if (fresh) window.scrollTo(0, 0);
  fitPanel();
  restoreFocus(fresh, focusKey, ".qcard .stem", `Câu ${S.i + 1}/${S.qs.length} · ${SHORT[S.topic] || topicName(t)}`);
  attachSwipe(document.querySelector(".qmain .qcard"));
  R._blink = false;
  // First practice run on a touch screen: point out the swipe once, on question 2.
  if (fresh && practice && S.i === 1 && isTouch() && !Q.P().hints.swipe) {
    Q.setHint("swipe");
    R.notice("swipe", "Mẹo: vuốt thẻ sang trái", "để sang câu tiếp sau khi trả lời");
  }
};
// On phones the feedback panel is fixed to the bottom; keep the page scrollable past it.
function fitPanel() {
  const p = document.querySelector(".fbs"), lay = document.querySelector(".qlayout");
  if (!lay) return;
  lay.style.paddingBottom = p && getComputedStyle(p).position === "fixed" ? `${p.offsetHeight + 24}px` : "";
}
// New question: focus its heading and retitle the tab. Same question re-rendered (a pick):
// focus the same control again, or the panel's next button once the options are locked.
function restoreFocus(fresh, focusKey, headSel, title) {
  if (fresh) return screenTitle(title, headSel);
  // Picked with a shortcut key: the focused heading was replaced, so land on the result instead.
  if (!focusKey && document.activeElement === document.body) {
    const el = app().querySelector(".fbs .btn, .opt.sel");
    return el && el.focus({ preventScroll: true });
  }
  if (!focusKey) return;
  const same = app().querySelector(`[data-focus="${focusKey}"]:not([disabled])`);
  const el = same || app().querySelector(".fbs .btn, .abar .btn:not([disabled])");
  if (el) el.focus({ preventScroll: true });
}
const CHEER = { 3: "Khởi động tốt rồi", 5: "Đang vào guồng, giữ nhịp nhé", 10: "Phong độ đỉnh cao!" };
// The toast lives outside #app so moving to the next question does not cut it short;
// screens away from the quiz (home, book, search, settings) clear it.
const clearToast = () => { const r = document.getElementById("toast-root"); if (r) r.innerHTML = ""; };
R.toast = (k) => {
  let root = document.getElementById("toast-root");
  if (!root) { root = document.createElement("div"); root.id = "toast-root"; document.body.appendChild(root); }
  root.innerHTML = `<div class="toast" role="status"><span class="flame">${svg("flame", 20)}</span>
    <span><b>Chuỗi ${k} câu đúng!</b><small>${CHEER[k] || "Tiếp tục phát huy nhé"}</small></span></div>`;
  const el = root.firstElementChild;
  el.addEventListener("animationend", (e) => { if (e.target === el) el.remove(); });
  setTimeout(() => el.remove(), 3200); // fallback if animationend never fires
};
// Same toast, for plain information (exam clock marks, the one-time swipe tip). Unlike the streak
// toast it stays visible without motion, since it carries something the learner needs to know.
R.notice = (icon, title, sub, tone = "") => {
  R.toast(0);
  const el = document.querySelector("#toast-root .toast");
  el.className = `toast info ${tone}`;
  el.innerHTML = `<span class="flame">${svg(icon, 20)}</span><span><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</span>`;
};
const isTouch = () => (window.matchMedia && matchMedia("(pointer: coarse)").matches) || navigator.maxTouchPoints > 0;

/* ---------------- EXAM CLOCK ---------------- */
// Amber from 5 minutes left, red and pulsing in the last minute. role="timer" is silent by design;
// only the 5- and 1-minute marks are announced (R.timeMark), never every second.
// A ring around the chip drains with the time left; in the last 10 seconds each changing digit flips in;
// at zero the chip shakes before the exam is handed in.
const clockState = (s) => (s <= 0 ? "low up" : s <= 60 ? "low" : s <= 300 ? "warn" : "");
const RING = 56.55; // circumference of r = 9
const ringOff = (s) => (RING * (1 - s / (Q.state.timeTotal || 1))).toFixed(2);
const clockDigits = (s, flip) => {
  const now = clockText(s), was = flip ? clockText(s + 1) : now;
  return [...now].map((c, i) => `<i class="${c !== was[i] ? "flip" : ""}">${c}</i>`).join("");
};
const clockChip = () => {
  const s = Q.state.timeLeft;
  return `<span class="chip clock ${clockState(s)}" id="exam-clock" role="timer" aria-label="Thời gian còn lại ${clockSpoken(s)}">` +
    `<svg class="ring" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"/>` +
    `<circle class="run" cx="12" cy="12" r="9" stroke-dasharray="${RING}" stroke-dashoffset="${ringOff(s)}"/></svg><b>${clockDigits(s, false)}</b></span>`;
};
R.clock = () => {
  const s = Q.state.timeLeft;
  const c = document.getElementById("exam-clock");
  if (c) {
    c.className = `chip clock ${clockState(s)}`;
    c.querySelector("b").innerHTML = clockDigits(s, s < 10);
    c.querySelector(".run").setAttribute("stroke-dashoffset", ringOff(s));
    c.setAttribute("aria-label", `Thời gian còn lại ${clockSpoken(s)}`);
  }
  const side = document.getElementById("side-clock");
  if (side) { side.textContent = clockText(s); side.className = clockState(s).split(" ")[0]; }
};
R.timeMark = (min) => {
  R.notice("clock", `Còn ${min} phút`, min === 1 ? "Hết giờ bài sẽ tự nộp" : "Kiểm tra lại các câu chưa làm", min === 1 ? "low" : "warn");
  R.announce(`Còn ${min} phút`);
};
// ok / no once graded, pk once picked (exam, not graded yet), "" otherwise.
function cellState(q) {
  const a = Q.state.answered[q.id];
  if (a && a.correct !== undefined) return a.correct ? "ok" : "no";
  return a && a.picked && a.picked.length ? "pk" : "";
}
// Progress flags: one at the half-way point, a chequered one at the finish.
const FLAG = '<svg width="14" height="19" viewBox="0 0 16 22" aria-hidden="true" focusable="false"><path d="M2 21V2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path class="cloth" d="M3 2h10l-2 3.5 2 3.5H3Z"/></svg>';
const FINISH = '<svg width="14" height="19" viewBox="0 0 16 22" aria-hidden="true" focusable="false"><path d="M2 21V2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path class="cloth" d="M3 2h10v7H3Z"/><path class="check" d="M3 2h3.3v3.5H3ZM9.6 2H13v3.5H9.6ZM6.3 5.5h3.3V9H6.3Z"/></svg>';
function progressHTML(fillFx) {
  const S = Q.state, n = S.qs.length;
  if (n > 40) return `<div class="qprog" aria-hidden="true"><i style="width:${((S.i + 1) / n) * 100}%"></i></div>`;
  const half = Math.ceil(n / 2), raise = R._flagRaise; R._flagRaise = false;
  const flags = n >= 6 && !S.reviewing
    ? `<span class="flag half ${S.i >= half ? "on" : ""} ${raise ? "raise" : ""}" style="left:calc(20px + (100% - 40px) * ${(half / n).toFixed(4)} - 3px)">${FLAG}</span>` +
      `<span class="flag end">${FINISH}</span>` : "";
  return `<div class="segs ${flags ? "flagged" : ""}" aria-hidden="true">${flags}${S.qs.map((q, i) => {
    const st = cellState(q);
    // the current segment takes its ok/no colour once graded, filling in left to right that moment
    if (i === S.i) return `<i class="${st === "ok" || st === "no" ? `${st} here${fillFx ? " fill" : ""}` : `cur${i === n - 1 && !S.reviewing ? " last" : ""}`}"></i>`;
    return `<i class="${st}"></i>`;
  }).join("")}</div>`;
}
// Streak levels: 0–2 plain, 3–4 amber, 5–9 a bigger glowing flame, 10+ a solid chip with sparks.
const streakLevel = (k) => (k >= 10 ? 3 : k >= 5 ? 2 : k >= 3 ? 1 : 0);
function statsInner(done, correct, fx) {
  const S = Q.state;
  if (S.mode === "exam" && !S.reviewing) return `<span class="chip">${svg("clock", 14)}Đã trả lời ${done}/${S.qs.length}</span>`;
  const score = `<span class="sp"></span><b class="okc">Đúng ${correct}</b><b class="noc">Sai ${done - correct}</b>`;
  if (S.reviewing) return `<span class="chip">Xem lại bài làm</span>` + score;
  const L = streakLevel(S.streak);
  const extra = (L === 3 ? '<i class="spark"></i><i class="spark"></i><i class="spark"></i>' : "") +
    (fx === "out" ? '<i class="smoke"></i><i class="smoke"></i><i class="smoke"></i>' : "");
  return `<span class="chip streak lv${L} ${fx}"><span class="fl">${svg("flame", L >= 2 ? 17 : 14)}${extra}</span>Chuỗi ${S.streak}</span>` + score;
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
      ${whyHTML(q)}</div>`;
  return h;
}
// A tick whose stroke can be drawn in (pathLength matches the CSS dash length).
const tick = '<svg class="ic draw" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m5 12 5 5 9-10" pathLength="24"/></svg>';
// The colour of an option says picked / right / wrong; the hidden text (.sr) says it to screen readers.
function optHTML(q, o, a, reveal, fx) {
  const keys = Q.cKeys(q); let cls = "opt", mark = "", state = "";
  const picked = a && a.picked && a.picked.includes(o.key);
  if (reveal) {
    if (keys.includes(o.key)) { cls += " correct" + (fx ? " fx" + (a.correct ? " pulse" : "") : ""); mark = tick; state = picked ? "bạn chọn, đúng" : "đáp án đúng"; }
    else if (picked) { cls += " wrong" + (fx ? " shake" : ""); mark = svg("x", 18); state = "bạn chọn, sai"; }
    else cls += " dim";
  } else if (((a && a.picked) || Q.state.pending).includes(o.key)) { cls += " sel"; state = "đã chọn"; }
  return `<button class="${cls}" ${reveal ? "disabled" : ""} data-focus="opt-${o.key}" onclick="Q.pick('${o.key}')">
    <span class="k">${o.key}</span><span class="t">${esc(o.text)}${state ? `<span class="sr">, ${state}</span>` : ""}</span><span class="m">${mark}</span><kbd aria-hidden="true">${o.key}</kbd></button>`;
}
// The verdict, then "Vì sao đúng", then "Mẹo nhớ" appear in turn (CSS .fbs.up). On phones the grab bar
// folds the explanation away to uncover the question; the choice is remembered for the next questions.
function feedbackPanel(q, a, fx) {
  const S = Q.state, last = S.i === S.qs.length - 1;
  const next = `<button class="btn btn-ink btn-lg ${last ? "shine" : ""}" onclick="Q.next()">${last ? "Xem kết quả" : "Câu tiếp"} ${svg("arrow", 18)}</button>`;
  if (q.type === "open") // shown answer for a free-text question (never graded)
    return `<section class="fbs info ${fx ? "up" : ""}" aria-live="polite"><div class="note"><b>Đáp án:</b> ${esc(q.answer || "")}</div>${next}</section>`;
  const folded = !!Q.P().fbFolded;
  return `<section class="fbs ${a.correct ? "ok" : "no"} ${fx ? "up" : ""} ${folded ? "folded" : ""}" aria-live="polite">
    <button class="fb-grab" onclick="R.foldPanel()" aria-expanded="${!folded}" aria-label="${folded ? "Mở rộng khung phản hồi" : "Thu gọn khung phản hồi"}"></button>
    <div class="fh"><span class="badge">${svg(a.correct ? "check" : "x", 18)}</span>
      <b>${a.correct ? "Chính xác!" : `Chưa đúng · đáp án là ${Q.cKeys(q).join(", ")}`}</b></div>
    <div class="fold"><div>${whyHTML(q)}</div></div>
    ${next}</section>`;
}
R.foldPanel = () => {
  const p = document.querySelector(".fbs"); if (!p) return;
  const on = !p.classList.contains("folded");
  p.classList.toggle("folded", on); Q.setPref("fbFolded", on);
  const b = p.querySelector(".fb-grab");
  b.setAttribute("aria-expanded", !on); b.setAttribute("aria-label", on ? "Mở rộng khung phản hồi" : "Thu gọn khung phản hồi");
  setTimeout(fitPanel, reduceMotion() ? 0 : 280);
};
function actionInner(q) {
  const S = Q.state, last = S.i === S.qs.length - 1;
  const next = `Câu tiếp ${svg("arrow", 18)}`;
  const prev = `<button class="ibtn" onclick="Q.prev()" ${S.i === 0 ? "disabled" : ""} aria-label="Câu trước">${svg("left")}</button>`;
  if (S.reviewing)
    return prev + `<button class="btn btn-ink" onclick="${last ? "Q.toResults()" : "Q.next()"}">${last ? `Về kết quả ${svg("check", 18)}` : next}</button>`;
  if (S.mode === "exam")
    return prev + (last
      ? `<button class="btn btn-accent shine" data-focus="submit" onclick="Q.submitExam()">Nộp bài ${svg("check", 18)}</button>`
      : `<button class="btn btn-ink" onclick="Q.next()">${next}</button>`);
  // practice mode, not graded yet (graded questions show the feedback panel instead)
  let main;
  if (q.type === "open") main = `<button class="btn btn-ink" onclick="Q.submit()">Hiện đáp án</button>`;
  else if (q.type === "multiple-answer") main = `<button class="btn btn-accent" data-focus="check" onclick="Q.submit()" ${S.pending.length ? "" : "disabled"}>Kiểm tra (${S.pending.length})</button>`;
  else main = `<button class="btn btn-ghost" onclick="Q.next()">Bỏ qua câu này</button>`;
  return prev + main;
}

/* ---------------- FLASHCARDS (mode "cards") ---------------- */
// Front: the question. Back: the correct answer. The learner rates themselves after flipping.
function cardsScreen(q, focusKey) {
  const S = Q.state, t = Q.topicMeta(S.topic);
  const known = Object.values(S.answered).filter((a) => a.correct).length;
  const again = Object.values(S.answered).filter((a) => a.correct === false).length;
  const fresh = R._shown !== q.id, hadPrev = R._shown != null; R._shown = q.id;
  const swiped = R._swiped; R._swiped = false; // a swiped card already flew off: skip the rise-in
  const back = fresh && hadPrev && S.i < R._lastI; R._lastI = S.i; // going back: slide in from the left
  const keys = Q.cKeys(q), byKey = Object.fromEntries((q.options || []).map((o) => [o.key, o.text]));
  const answer = q.type === "open" ? esc(q.answer || "") : keys.map((k) => esc(byKey[k] || "")).join("<br>");
  const flipped = S.flipped || S.reviewing; // review shows the answer side straight away
  // The deck behind the card thins out as it runs low; rated cards land on two piles below.
  const behind = S.qs.length - S.i - 1, thin = behind >= 2 ? "" : behind === 1 ? "thin1" : "thin0";
  const bump = R._pileBump; R._pileBump = null;
  const pile = (kind, n, label) => `<div class="pile ${kind} ${bump === kind ? "bump" : ""}">
      <span class="stack" aria-hidden="true">${n ? Array.from({ length: Math.min(n, 4) }, (_, i) => `<i style="--i:${i}"></i>`).join("") : '<i class="empty"></i>'}</span>
      <b>${label} <span class="pnum"><i class="${bump === kind ? "flipnum" : ""}">${n}</i></span></b></div>`;
  app().innerHTML = `<div class="quiz-screen cards-screen">
    <header class="qtop">
      ${iconBtn("x", "Q.home()", "Về trang chủ")}
      <div class="qtitle"><small>${topicName(t)} · ${S.reviewing ? "Xem lại" : "Lật thẻ"}</small><b>Thẻ ${S.i + 1} / ${S.qs.length}</b></div>
      ${iconBtn("grid", "Q.navOpen()", "Danh sách thẻ", "nav-btn")}
    </header>
    ${progressHTML(false)}
    <div class="qlayout">
      <main class="qmain">
        <div class="qstats"><span class="chip">${svg("deck", 14)}Còn ${S.qs.length - S.i} thẻ</span></div>
        <div class="deck ${thin}"><div class="flipwrap ${fresh && !swiped ? (back ? "from-l" : "in") : ""}">
          <span class="stamp known" aria-hidden="true">Đã nhớ</span><span class="stamp again" aria-hidden="true">Chưa nhớ</span>
          <button class="flip ${flipped ? "flipped" : ""}" data-focus="flip" onclick="${S.reviewing ? "" : "Q.flip()"}" aria-describedby="flip-how"><span class="sr" id="flip-how">${S.reviewing ? "" : "Bấm để lật thẻ"}</span>
            <span class="face front" aria-hidden="${flipped}">
              <span class="qnum">CÂU HỎI ${S.i + 1}</span>
              <span class="stem">${esc(q.question)}</span>
              ${(q.images || []).map((src) => `<img class="figure" src="data/${src}" alt="hình minh hoạ">`).join("")}
              <span class="hint">${svg("flip", 16)}Tự nhớ đáp án, rồi chạm để lật thẻ</span>
            </span>
            <span class="face back" aria-hidden="${!flipped}">
              <span class="ans-h">${keys.map((k) => `<span class="ans-k">${k}</span>`).join("")}<span class="lbl">ĐÁP ÁN ĐÚNG</span></span>
              <span class="ans">${answer}</span>
              ${q.explanation ? whyHTML(q, "span") : ""}
              <span class="qsmall">${esc(q.question)}</span>
            </span>
          </button></div></div>
        <div class="piles">${pile("again", again, "Chưa nhớ")}${pile("known", known, "Đã nhớ")}</div>
        <footer class="abar">${cardsActions()}</footer>
      </main>
      <aside class="side">${sideInner(known + again, known)}</aside>
    </div>
  </div>`;
  if (fresh) window.scrollTo(0, 0);
  restoreFocus(fresh, focusKey, ".flip", `Thẻ ${S.i + 1}/${S.qs.length} · ${SHORT[S.topic] || topicName(t)}`);
  attachSwipe(document.querySelector(".flipwrap"));
}
function cardsActions() {
  const S = Q.state;
  const prev = `<button class="ibtn" onclick="Q.prev()" ${S.i === 0 ? "disabled" : ""} aria-label="Thẻ trước">${svg("left")}</button>`;
  if (S.reviewing) return prev + `<button class="btn btn-ink" onclick="${S.i === S.qs.length - 1 ? "Q.toResults()" : "Q.next()"}">${S.i === S.qs.length - 1 ? "Về kết quả" : "Thẻ tiếp"} ${svg("arrow", 18)}</button>`;
  if (!S.flipped) return prev + `<button class="btn btn-ink" onclick="Q.flip()">${svg("flip", 18)} Lật thẻ</button>`;
  return `<button class="btn btn-again" onclick="R.rateFly(false)">Chưa nhớ</button><button class="btn btn-known" onclick="R.rateFly(true)">Đã nhớ</button>`;
}
// Rated with a button or key: the card shrinks onto its pile, then the next card comes up.
R.rateFly = (known) => {
  if (R._flying) return;
  const kind = known ? "known" : "again";
  const card = document.querySelector(".flipwrap"), pile = document.querySelector(`.pile.${kind} .stack`);
  R._pileBump = kind;
  if (!card || !pile || reduceMotion()) return Q.rate(known);
  const a = card.getBoundingClientRect(), b = pile.getBoundingClientRect();
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  R._flying = true;
  card.style.transition = "transform .38s cubic-bezier(.5,0,.6,1), opacity .38s";
  card.style.transform = `translate(${dx}px, ${dy}px) scale(.2) rotate(${known ? 8 : -8}deg)`;
  card.style.opacity = ".2";
  setTimeout(() => { R._flying = false; R._swiped = true; Q.rate(known); }, 360);
};
// Flip in place so the 3D transition runs (a full re-render would just swap the faces).
R.flipCard = () => {
  const f = document.querySelector(".flip");
  if (!f) return R.quiz();
  const on = Q.state.flipped;
  f.classList.toggle("flipped", on);
  f.querySelector(".front").setAttribute("aria-hidden", on);
  f.querySelector(".back").setAttribute("aria-hidden", !on);
  document.querySelector(".cards-screen .abar").innerHTML = cardsActions();
};

/* ---------------- SWIPE (finger or pen only; desktop keeps the keyboard shortcuts) ---------------- */
// A horizontal drag past 25% of the card width is a swipe. A gesture whose first move is vertical
// is a scroll and never a swipe. The card follows the finger (tilting up to 8°) unless motion is reduced;
// every swipe has a button doing the same thing.
const reduceMotion = () => document.documentElement.dataset.motion === "reduce" ||
  (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
// dir: -1 left, 1 right. Returns the action, null when there is nowhere to go, or why it is blocked.
function swipeAction(dir) {
  const S = Q.state, q = Q.cur();
  if (S.mode === "cards" && !S.reviewing) // right = đã nhớ
    return S.flipped ? () => { R._pileBump = dir > 0 ? "known" : "again"; Q.rate(dir > 0); } : "flip";
  if (dir > 0) return S.i > 0 ? () => Q.prev() : null;
  if (S.i === S.qs.length - 1) return null; // finishing or submitting stays a deliberate tap
  if (S.mode === "test" && !S.reviewing) {
    const a = S.answered[q.id];
    if (!(a && a.correct !== undefined) && !(q.type === "open" && S.openShown)) return "answer";
  }
  return () => Q.next();
}
function attachSwipe(card) {
  if (!card) return;
  let g = null;
  const stamps = card.querySelectorAll(".stamp");
  const follow = (dx, spring) => {
    card.style.transition = spring ? "" : "none";
    card.style.transform = dx ? `translateX(${dx}px) rotate(${Math.max(-8, Math.min(8, dx / 14))}deg)` : "";
    if (stamps.length === 2) {
      const p = Q.state.flipped ? Math.min(1, Math.abs(dx) / (card.offsetWidth * 0.25)) : 0;
      stamps[0].style.opacity = dx > 0 ? p : 0; stamps[1].style.opacity = dx < 0 ? p : 0;
    }
  };
  card.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" || !e.isPrimary) return;
    g = { x: e.clientX, y: e.clientY, dx: 0, axis: null, id: e.pointerId };
  });
  card.addEventListener("pointermove", (e) => {
    if (!g || e.pointerId !== g.id) return;
    const mx = e.clientX - g.x, my = e.clientY - g.y;
    if (!g.axis) {
      if (Math.abs(mx) < 8 && Math.abs(my) < 8) return;
      g.axis = Math.abs(mx) > Math.abs(my) ? "x" : "y";
      if (g.axis === "y") { g = null; return; }
      // capture only once it is clearly sideways, so taps on the answers still click
      try { card.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
      card.classList.add("dragging");
    }
    g.dx = mx;
    if (!reduceMotion()) follow(mx, false);
  });
  const end = (e) => {
    if (!g || e.pointerId !== g.id) return;
    const { dx, axis } = g; g = null;
    if (axis !== "x") return;
    card.classList.remove("dragging");
    R._swipeAt = Date.now(); // swallow the click the browser sends after the drag
    const dir = dx < 0 ? -1 : 1;
    const act = e.type === "pointerup" && Math.abs(dx) >= card.offsetWidth * 0.25 ? swipeAction(dir) : null;
    if (typeof act !== "function") {
      follow(0, true); // not far enough, or not allowed: spring back
      if (act === "answer") R.notice("check", "Trả lời câu này trước đã", "rồi vuốt để sang câu tiếp");
      if (act === "flip") R.notice("flip", "Lật thẻ trước đã", "rồi vuốt phải nếu đã nhớ, trái nếu chưa");
      return;
    }
    if (reduceMotion()) { R._swiped = true; return act(); }
    card.style.transition = "transform .2s ease-in, opacity .2s ease-in";
    card.style.transform = `translateX(${dir * 130}%) rotate(${dir * 12}deg)`; card.style.opacity = "0";
    setTimeout(() => { R._swiped = true; act(); }, 190);
  };
  card.addEventListener("pointerup", end);
  card.addEventListener("pointercancel", end);
  card.addEventListener("click", (e) => { if (Date.now() - (R._swipeAt || 0) < 400) { e.stopPropagation(); e.preventDefault(); } }, true);
}

/* ---------------- DISPLAY SETTINGS ---------------- */
// Text size and theme update in place (no re-render), so the preview text eases to its new size
// and the marker / pill slide to the new choice.
const SIZES = ["s", "m", "l"], THEMES = ["light", "dark", "auto"];
R.syncSettings = () => {
  const P = Q.P();
  [["size", P.settings.size, ".sizes", SIZES], ["theme", P.theme, ".seg3", THEMES]].forEach(([field, cur, sel, list]) => {
    const box = app().querySelector(sel); if (!box) return;
    box.style.setProperty("--i", list.indexOf(cur));
    box.querySelectorAll("button").forEach((b) => {
      const on = b.dataset.focus === `${field}-${cur}`;
      b.classList.toggle("on", on); b.setAttribute("aria-pressed", on);
    });
  });
};
R.settings = () => {
  clearToast();
  const focusKey = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.focus : null;
  const P = Q.P(), st = P.settings;
  document.documentElement.removeAttribute("data-topic");
  const seg = (field, cur, items) => items.map(([v, label, extra]) =>
    `<button class="${cur === v ? "on" : ""}" aria-pressed="${cur === v}" data-focus="${field}-${v}" onclick="Q.setSetting('${field}','${v}',this)">${extra || ""}<span>${label}</span></button>`).join("");
  app().innerHTML = `<div class="settings wrap">
    <header class="ctop">${iconBtn("back", "Q.home()", "Quay lại")}<h1>Cài đặt hiển thị</h1></header>
    <div class="set-lbl">Xem trước</div>
    <div class="deck" data-topic="esd"><article class="qcard preview" aria-label="Xem trước câu hỏi">
      <div class="qhead"><span class="qnum">CÂU HỎI 8</span></div>
      <h2 class="stem">ESDS (Electrostatic Discharge Sensitive Device) là gì?</h2>
      <div class="opts">
        <div class="opt"><span class="k">A</span><span class="t">Thiết bị dùng để kiểm tra ESD.</span></div>
        <div class="opt sel"><span class="k">B</span><span class="t">Linh kiện hoặc sản phẩm nhạy cảm với phóng tĩnh điện.</span></div>
      </div></article></div>
    <p class="set-cap">${reduceMotion() ? "Giảm hiệu ứng đang bật: thẻ đứng yên khi chuyển câu" : "Thẻ xem trước minh hoạ cách chuyển câu"}</p>
    <section class="card set-card">
      <h2>Cỡ chữ</h2><p>Áp dụng cho toàn bộ chữ trong app</p>
      <div class="sizes" style="--i:${SIZES.indexOf(st.size)}">${seg("size", st.size, [["s", "Nhỏ", '<b class="a1">A</b>'], ["m", "Vừa", '<b class="a2">A</b>'], ["l", "Lớn", '<b class="a3">A</b>']])}<span class="size-mark" aria-hidden="true"></span></div>
      <hr>
      <h2>Giao diện</h2>
      <div class="seg3" style="--i:${THEMES.indexOf(P.theme)}"><span class="seg-pill" aria-hidden="true"></span>${seg("theme", P.theme, [["light", "Sáng"], ["dark", "Tối"], ["auto", "Theo máy"]])}</div>
      <hr>
      <div class="sw-row">
        <div><label for="motion-sw">Giảm hiệu ứng chuyển động</label>
          <p>Tắt thẻ trượt, lật ô và pháo giấy. Khi tắt công tắc, app theo cài đặt của máy.</p></div>
        <button class="switch ${st.motion === "reduce" ? "on" : ""}" id="motion-sw" data-focus="motion-sw" role="switch" aria-checked="${st.motion === "reduce"}"
          onclick="Q.setSetting('motion','${st.motion === "reduce" ? "auto" : "reduce"}')"></button>
      </div>
      ${Q.canBuzz() ? `<hr>
      <div class="sw-row">
        <div><label for="haptics-sw">Rung khi trả lời</label>
          <p>Chạm nhẹ khi đúng, rung đôi khi sai, rung nhịp khi đạt mốc chuỗi đúng.</p></div>
        <button class="switch ${st.haptics !== false ? "on" : ""}" id="haptics-sw" data-focus="haptics-sw" role="switch" aria-checked="${st.haptics !== false}"
          onclick="Q.setSetting('haptics',${st.haptics === false})"></button>
      </div>` : ""}
    </section>
    <p class="set-note">Cài đặt được lưu trên máy này.</p>
  </div>`;
  // Re-rendered after every change: keep focus on the control that was just used.
  const back = focusKey && app().querySelector(`[data-focus="${focusKey}"]`);
  if (back) back.focus({ preventScroll: true }); else screenTitle("Cài đặt hiển thị", ".settings h1");
};

/* ---------------- WRONG-ANSWER BOOK ---------------- */
// Every question currently in P.wrong, filterable by topic. "Đã hiểu" takes one out;
// the footer reviews the filtered set in practice or flashcard mode.
R._wb = { tab: "all", open: null };
const TOPIC_TABS = [["all", "Tất cả"], ["esd", "ESD"], ["5s", "5S"], ["phan-i", "Quy tắc"]];
R.wrongBook = (all) => {
  clearToast();
  const focusKey = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.focus : null;
  if (all) R._bank = all;
  const ids = Q.wrongIds(), at = Q.P().wrongAt, wb = R._wb;
  const items = R._bank.filter((q) => ids.has(q.id)).sort((a, b) => (at[b.id] || 0) - (at[a.id] || 0));
  const count = (k) => items.filter((q) => k === "all" || Q.topicOf(q.id) === k).length;
  if (wb.tab !== "all" && !count(wb.tab)) wb.tab = "all";
  const shown = items.filter((q) => wb.tab === "all" || Q.topicOf(q.id) === wb.tab);
  const head = `<header class="ctop">${iconBtn("back", "Q.home()", "Quay lại")}
    <div><h1>Sổ câu sai</h1><p>Những câu bạn từng trả lời sai</p></div></header>`;
  if (!items.length) {
    app().innerHTML = `<div class="book wrap">${head}
      <div class="empty-book">
        <span class="deck-ico">${svg("check", 36)}</span>
        <h2>Sổ trống rồi!</h2>
        <p>Bạn đã ôn hết các câu sai. Câu nào trả lời sai sau này sẽ tự vào sổ.</p>
        <button class="btn btn-ink" onclick="Q.home()">Về trang chủ</button>
      </div></div>`;
    window.scrollTo(0, 0);
    return screenTitle("Sổ câu sai", ".book h1");
  }
  // Right after a card was crossed out, the counts on the tabs flip to their new value.
  const flip = R._wbFlip; R._wbFlip = false;
  const tabs = TOPIC_TABS.filter(([k]) => count(k)).map(([k, label]) =>
    `<button class="${wb.tab === k ? "on" : ""}" aria-pressed="${wb.tab === k}" data-focus="tab-${k}" onclick="R._wb.tab='${k}';R.wrongBook()">${label}<span><span class="sr">: </span><i class="${flip ? "flipnum" : ""}">${count(k)}</i><span class="sr"> câu</span></span></button>`).join("");
  const cards = shown.map((q) => {
    const k = Q.topicOf(q.id), open = wb.open === q.id;
    return `<div class="bi-wrap"><div class="bi-in"><article class="card book-item" data-topic="${k}">
      <div class="bi-top"><span class="chip acc">${Q.topicMeta(k).label}</span><span class="bi-when">${dayLabel(at[q.id])}</span></div>
      <p class="bi-q">${esc(q.question)}</p>
      ${open ? `<div class="bi-ans">${answerOf(q).map((a) => `<div>${a.k ? `<b>${a.k}</b>` : ""}<span>${esc(a.t)}</span></div>`).join("")}</div>
        ${q.explanation ? whyHTML(q) : ""}` : ""}
      <div class="bi-btns">
        <button class="btn btn-ghost" aria-expanded="${open}" data-focus="ans-${q.id}" onclick="R._wb.open=${open ? "null" : `'${q.id}'`};R.wrongBook()">${open ? "Ẩn đáp án" : "Xem đáp án"}</button>
        <button class="btn btn-ok-soft" onclick="R.dismiss('${q.id}',this)">${tick.replace('width="18" height="18"', 'width="16" height="16"')}<span>Đã hiểu</span></button>
      </div></article></div></div>`;
  }).join("");
  app().innerHTML = `<div class="book wrap">${head}
    <div class="tabs">${tabs}</div>
    <div class="book-list">${cards}</div>
    <footer class="abar">
      <button class="btn btn-ink" onclick="Q.start('${wb.tab}',{reviewOnly:true,mode:'test'})">${svg("redo", 18)} Luyện tập ${shown.length} câu</button>
      <button class="btn btn-ghost" onclick="Q.start('${wb.tab}',{reviewOnly:true,mode:'cards'})">${svg("flip", 18)} Lật thẻ</button>
    </footer></div>`;
  const back = focusKey && app().querySelector(`[data-focus="${focusKey}"]`);
  if (back) back.focus({ preventScroll: true }); else screenTitle("Sổ câu sai", ".book h1");
};
// "Đã hiểu": the tick draws, the card slides out, the cards below glide up into the gap,
// then the book re-renders without it (Q.understood).
R.dismiss = (id, btn) => {
  const card = btn.closest(".book-item"), wrap = btn.closest(".bi-wrap");
  if (card.classList.contains("going")) return;
  if (reduceMotion()) { R._wbFlip = true; return Q.understood(id); }
  card.classList.add("going"); btn.classList.add("done"); btn.querySelector("span").textContent = "Đã gạch";
  setTimeout(() => card.classList.add("out"), 280);
  setTimeout(() => wrap.classList.add("fold"), 540);
  setTimeout(() => { R._wbFlip = true; Q.understood(id); }, 800);
};

/* ---------------- SEARCH ---------------- */
// Typing only redraws the result list, so the input keeps focus and caret.
R._sr = { q: "", tab: "all" };
R.search = (all) => {
  clearToast();
  if (all) R._bank = all;
  app().innerHTML = `<div class="search wrap">
    <header class="ctop">${iconBtn("back", "Q.home()", "Quay lại")}<div><h1>Tra cứu câu hỏi</h1></div></header>
    <label class="search-box">${svg("search")}
      <input type="search" id="search-in" placeholder="Tìm trong ${R._bank.length} câu hỏi…" aria-label="Tìm trong ${R._bank.length} câu hỏi"
        value="${esc(R._sr.q).replace(/"/g, "&quot;")}" oninput="R._sr.q=this.value;R.searchResults()" autocomplete="off"></label>
    <div class="tabs" id="search-tabs"></div>
    <div id="search-out"></div>
  </div>`;
  R.searchResults();
  window.scrollTo(0, 0);
  screenTitle("Tra cứu câu hỏi", "#search-in");
};
R.searchResults = () => {
  const sr = R._sr, needle = fold(sr.q.trim());
  const focusKey = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.focus : null;
  const match = (q) => !needle || [q.question, q.explanation, q.tip].some((s) => fold(s).includes(needle)) ||
    answerOf(q).some((a) => fold(a.t).includes(needle));
  const hits = R._bank.filter(match);
  const count = (k) => hits.filter((q) => k === "all" || Q.topicOf(q.id) === k).length;
  const shown = hits.filter((q) => sr.tab === "all" || Q.topicOf(q.id) === sr.tab);
  document.getElementById("search-tabs").innerHTML = TOPIC_TABS.map(([k, label]) =>
    `<button class="${sr.tab === k ? "on" : ""}" aria-pressed="${sr.tab === k}" data-focus="stab-${k}" onclick="R._sr.tab='${k}';R.searchResults()">${label}<span><span class="sr">: </span>${count(k)}<span class="sr"> câu</span></span></button>`).join("");
  if (focusKey && focusKey.startsWith("stab-")) document.querySelector(`[data-focus="${focusKey}"]`).focus({ preventScroll: true });
  const LIMIT = 40;
  // Results rise in one after another (the first 8 staggered); matches get a highlight swept across.
  const list = shown.slice(0, LIMIT).map((q, i) => {
    const k = Q.topicOf(q.id);
    return `<article class="card book-item" data-topic="${k}" style="--d:${Math.min(i, 7) * 30}ms">
      <span class="chip acc">${Q.topicMeta(k).label}</span>
      <p class="bi-q">${highlight(q.question, needle)}</p>
      <div class="bi-ans">${answerOf(q).map((a) => `<div>${a.k ? `<b>${a.k}</b>` : ""}<span>${highlight(a.t, needle)}</span></div>`).join("")}</div>
      ${q.explanation ? whyHTML(q, "div", needle) : ""}
    </article>`;
  }).join("");
  const label = `<i class="flipnum">${shown.length}</i> ${needle ? `câu có "${esc(sr.q.trim())}"` : "câu"}`;
  document.getElementById("search-out").innerHTML = shown.length
    ? `<p class="search-count" aria-live="polite">${label}${shown.length > LIMIT ? ` · hiển thị ${LIMIT} câu đầu, gõ thêm để lọc` : ""}</p><div class="book-list">${list}</div>`
    : `<div class="empty-book"><span class="lens">${svg("search", 36)}</span><h2>Không tìm thấy câu nào</h2><p>Thử từ khoá ngắn hơn, ví dụ "giày", "phép", "sàng lọc".</p></div>`;
};

/* ---------------- INSTALL + OFFLINE ---------------- */
// Chrome/Edge (Android, desktop) offer a real install prompt; iPhone/iPad need Share → Add to Home Screen.
const standalone = () => (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault(); R._installEvt = e;
  if (Q.state.screen === "home") R.home();
});
window.addEventListener("appinstalled", () => { R._installEvt = null; if (Q.state.screen === "home") R.home(); });
R.install = async () => {
  const e = R._installEvt; if (!e) return;
  e.prompt(); await e.userChoice; R._installEvt = null;
  if (Q.state.screen === "home") R.home();
};
function installCard() {
  if (Q.P().installDismissed || standalone() || !location.protocol.startsWith("http")) return "";
  const ios = isIOS();
  if (!R._installEvt && !ios) return "";
  const li = (icon, text) => `<li><span>${svg(icon, 16)}</span>${text}</li>`;
  return `<section class="card install-card" aria-label="Cài ứng dụng">
    <div class="ic-head"><span class="app-ico">${svg("check", 22)}</span>
      <div><h2>Cài Ôn tập lên màn hình chính</h2><p>Không cần tải từ cửa hàng ứng dụng</p></div></div>
    <ul>${li("bolt", "Mở nhanh bằng một chạm, toàn màn hình")}${li("download", "Ôn được cả khi mất mạng ở xưởng")}${li("redo", "Giữ nguyên tiến độ và bài đang làm dở")}</ul>
    ${ios ? `<p class="ios-how">Trên iPhone: bấm ${svg("share", 16)} <b>Chia sẻ</b> rồi chọn <b>Thêm vào MH chính</b>.</p>` : ""}
    <div class="row-btns"><button class="btn btn-ghost" onclick="Q.dismissInstall()">${ios ? "Đã hiểu" : "Để sau"}</button>
      ${ios ? "" : `<button class="btn btn-ink" onclick="R.install()">Cài đặt</button>`}</div>
  </section>`;
}
// A slim bar slides down while the device is offline (everything already loaded keeps working
// from the cache). Back online it turns green for a moment, then slides away.
function netBar() {
  const off = !navigator.onLine;
  let el = document.getElementById("net-bar");
  clearTimeout(R._netT);
  if (off) {
    document.documentElement.classList.add("offline");
    if (!el) { el = document.createElement("div"); el.id = "net-bar"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    el.className = "";
    el.innerHTML = `${svg("wifiOff", 16)}Đang ngoại tuyến · vẫn ôn được`;
  } else if (el) {
    el.className = "back";
    el.innerHTML = `${svg("check", 16)}Đã có mạng trở lại`;
    R._netT = setTimeout(() => {
      el.classList.add("leaving");
      document.documentElement.classList.remove("offline");
      R._netT = setTimeout(() => el.remove(), reduceMotion() ? 0 : 260);
    }, 1800);
  }
}
window.addEventListener("online", netBar);
window.addEventListener("offline", netBar);

/* ---------------- NAVIGATOR (sheet on mobile, side panel on desktop) ---------------- */
const examOpen = () => Q.state.mode === "exam" && !Q.state.reviewing;
const CELL_SAY = { ok: "đúng", no: "sai", pk: "đã chọn", "": "chưa làm" };
const navGrid = () => `<div class="navgrid">${Q.state.qs.map((q, idx) =>
  `<button class="${cellState(q)} ${idx === Q.state.i ? `cur${R._blink ? " blink" : ""}` : ""}" onclick="Q.jump(${idx})" aria-label="Câu ${idx + 1}, ${CELL_SAY[cellState(q)]}"${idx === Q.state.i ? ' aria-current="step"' : ""}>${idx + 1}</button>`).join("")}</div>`;
const legend = () => examOpen()
  ? `<div class="legend"><span><i class="pk"></i>Đã chọn</span><span><i></i>Chưa làm</span></div>`
  : `<div class="legend"><span><i class="ok"></i>Đúng</span><span><i class="no"></i>Sai</span><span><i></i>Chưa làm</span></div>`;
const submitBtn = () => `<button class="btn btn-accent btn-block" onclick="Q.submitExam()">Nộp bài ${svg("check", 18)}</button>`;
function sideInner(done, correct) {
  const n = Q.state.qs.length, exam = examOpen();
  const clock = exam && Q.state.timeTotal
    ? `<div class="side-row"><span>Thời gian còn lại</span><b id="side-clock" class="${clockState(Q.state.timeLeft)}">${clockText(Q.state.timeLeft)}</b></div>` : "";
  const summary = exam
    ? `${clock}<div class="side-row"><span>Đã trả lời</span><b>${done}/${n}</b></div><span class="bar"><i style="width:${(done / n) * 100}%"></i></span>`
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
  const head = S.timeUp
    ? `<span class="tile up-ico">${svg("clock", 22)}</span><div><h2>Hết giờ!</h2><p>Bài đã được nộp tự động · Đúng ${correct}/${total} câu · ${pct}%</p></div>`
    : `<div><h2>Đã chấm xong</h2><p>Đúng ${correct}/${total} câu · ${pct}%</p></div>`;
  mountSheet(`<div class="grab"></div>
    <div class="s-head">${head}</div>
    <div class="subgrid">${cells}</div>
    <div class="legend"><span><i class="ok"></i>Đúng ${correct}</span><span><i class="no"></i>Sai ${total - correct}</span></div>
    <button class="btn btn-ink btn-lg btn-block reveal-next" style="--d:${stagger(total, total) + 300}ms" onclick="R.showResults()">Xem kết quả ${svg("arrow", 18)}</button>`,
    { still: true, locked: true });
}
R.showResults = () => R.results(R._pending);

/* ---------------- LOADING (only when questions take over 300 ms; see Q's loadTopic) ---------------- */
// A shimmering skeleton of the quiz screen instead of a frozen page.
R.loading = () => {
  R.closeSheet();
  const line = (cls) => `<span class="sk ${cls}"></span>`;
  app().innerHTML = `<div class="quiz-screen skeleton" aria-busy="true">
    <header class="qtop">${line("sq")}<div class="qtitle">${line("w30")}${line("w50")}</div>${line("sq")}</header>
    <div class="qlayout"><main class="qmain">
      <div class="deck"><div class="qcard sk-card">${line("w30")}${line("w100 tall")}${line("w60 tall")}${line("opt")}${line("opt")}${line("opt")}</div></div>
      <p class="sk-note" role="status">Đang tải câu hỏi…</p>
    </main></div></div>`;
  R._shown = null;
};
R.isLoading = () => !!document.querySelector("#app .skeleton");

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
// Timed mock exam: ĐẠT / CHƯA ĐẠT against Q.EXAM.pass, plus the time it took.
// live (first view): the score counts up, the bar runs past the pass mark, then the seal stamps down.
// The detail screen shows the same card at rest, without its own score (the screen already has it).
function examVerdict(pct, live) {
  const S = Q.state;
  if (S.mode !== "exam" || !S.timeTotal) return "";
  const pass = pct >= Q.EXAM.pass, total = S.qs.length;
  const correct = S.qs.filter((q) => S.answered[q.id] && S.answered[q.id].correct).length;
  const need = Math.max(0, Math.ceil((total * Q.EXAM.pass) / 100) - correct);
  const time = S.timeUp ? `Hết giờ · đã dùng đủ ${clockText(S.timeTotal)}` : `Hoàn thành trong ${clockText(S.timeUsed)}`;
  return `<section class="verdict ${pass ? "pass" : "fail"} ${live ? "live" : "rest"}" aria-label="Kết quả thi thử: ${pass ? "đạt" : "chưa đạt"}, ${pct} phần trăm">
    <div class="v-top">
      ${live ? `<div><div class="lbl">Điểm bài thi</div><b class="v-pct" data-to="${pct}">${pct}<span>%</span></b></div>` : `<div class="v-time">${time}</div>`}
      <span class="seal">${pass ? "ĐẠT" : "CHƯA ĐẠT"}</span>
    </div>
    <div class="v-bar" style="--w:${pct}%;--pass:${Q.EXAM.pass}%" aria-hidden="true"><i></i><em></em></div>
    <div class="v-legend" style="--pass:${Q.EXAM.pass}%" aria-hidden="true"><span>Mốc đạt ${Q.EXAM.pass}%</span></div>
    ${live ? `<p class="v-time">${time}</p>` : ""}
    ${!pass && need ? `<p class="v-need">${svg("redo", 16)}Chỉ cần thêm ${need} câu đúng nữa là đạt</p>` : ""}
  </section>`;
}
function countUp(el) {
  if (!el || reduceMotion()) return;
  const to = +el.dataset.to, t0 = performance.now(), num = el.firstChild;
  const step = (now) => {
    const p = Math.min(1, (now - t0) / 900);
    num.nodeValue = Math.round(to * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(step);
  };
  num.nodeValue = "0"; requestAnimationFrame(step);
}
// A new best: beats the best score saved before this run started (or the first ever run).
const isRecord = (pct) => Q.state.mode !== "cards" && pct > 0 && (R._prevBest == null || pct > R._prevBest);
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
R.showDetail = () => resultsDetail(R._last, true);
// anim (arriving from the celebration): the right/wrong bar fills cell by cell, then the list of
// questions to review rises in. Coming back from review it is shown at rest.
function resultsDetail({ correct, total, best }, anim) {
  const S = Q.state, pct = total ? Math.round((correct / total) * 100) : 0;
  const cellMs = Math.min(35, 700 / Math.max(1, total)), listAt = anim ? Math.round(total * cellMs) + 120 : 0;
  const t = Q.topicMeta(S.topic);
  const miss = S.qs.map((q, i) => ({ q, i })).filter(({ q }) => S.answered[q.id] && !S.answered[q.id].correct);
  const title = pct >= 90 ? "Xuất sắc!" : pct >= 70 ? "Làm tốt lắm!" : pct >= 50 ? "Khá ổn, cố thêm chút nữa!" : "Cùng ôn thêm một chút nhé";
  const record = isRecord(pct) ? `<span class="chip acc">${svg("up", 14)}Điểm cao nhất mới</span>` : "";
  const bar = total <= 40
    ? `<div class="segs ${anim ? "run" : ""}" role="img" aria-label="${correct} câu đúng, ${total - correct} câu chưa đúng">${S.qs.map((q, i) =>
        `<i class="${S.answered[q.id] && S.answered[q.id].correct ? "ok" : "no"}" style="--d:${Math.round(i * cellMs)}ms"></i>`).join("")}</div>`
    : `<div class="split" role="img" aria-label="${correct} câu đúng, ${total - correct} câu chưa đúng">
        <i style="flex:${correct};background:var(--ok-mark)"></i><i style="flex:${total - correct};background:var(--no-mark)"></i></div>`;
  const missHtml = miss.length
    ? `<div class="sec-h ${anim ? "run" : ""}" style="--d:${listAt}ms"><h2>Câu cần ôn lại</h2><span>Chạm để xem lại</span></div>
       <div class="card missed ${anim ? "run" : ""}">${miss.map(({ q, i }, k) =>
         `<button class="miss-row" style="--d:${listAt + 120 + Math.min(k, 8) * 60}ms" onclick="R.openMiss(${i},this)"><span class="n">${i + 1}</span><p>${esc(q.question)}</p>${svg("right", 16)}</button>`).join("")}</div>`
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
      ${examVerdict(pct)}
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
  screenTitle(`Kết quả · ${SHORT[S.topic] || topicName(t)}`, ".res h1");
}
// The row dips for a beat, then that question opens in review mode.
R.openMiss = (i, row) => {
  const go = () => { Q.review(); Q.jump(i); };
  if (reduceMotion()) return go();
  row.classList.add("pressing");
  setTimeout(go, 150);
};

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
  const unit = S.mode === "cards" ? "thẻ đã nhớ" : "câu đúng"; // flashcards are remembered, not "correct"
  const miss = S.qs.filter((q) => S.answered[q.id] && !S.answered[q.id].correct).length;
  const reviewBtn = (label) => `<button class="btn btn-accent btn-lg" onclick="Q.start('${S.topic}',{reviewOnly:true,mode:'test'})">${svg("redo", 18)} ${label}</button>`;
  const detailBtn = (primary) => primary
    ? `<button class="btn btn-accent btn-lg" onclick="R.showDetail()">Xem kết quả chi tiết ${svg("arrow", 18)}</button>`
    : `<button class="btn btn-ghost" onclick="R.showDetail()">Xem kết quả chi tiết</button>`;
  const home = `<button class="linkbtn" onclick="Q.home()">Về trang chủ</button>`;
  // A failed mock exam never gets the "Làm tốt lắm!" tier under its CHƯA ĐẠT seal.
  const examFail = S.mode === "exam" && S.timeTotal && pct < Q.EXAM.pass;
  let body;
  if (pct >= 90) {
    // full celebration: the deck fans out, card confetti falls
    const second = S.mode === "test" ? [`${svg("flame", 16)}${best}`, "chuỗi dài nhất"] : [`${total - correct}`, S.mode === "cards" ? "chưa nhớ" : "chưa đúng"];
    const third = S.mode === "cards" ? [`${pct}%`, "thẻ đã nhớ"] : prev == null ? ["Lần đầu", "hoàn thành"] : pct > prev ? [`+${pct - prev}%`, "so với kỷ lục cũ"] : [`${prev}%`, "điểm cao nhất"];
    const fan = [[-30, "t1", 150], [-15, "t2", 190], [15, "t2", 230], [30, "t1", 270]]
      .map(([r, c, d]) => `<i class="${c}" style="--r:${r}deg;--d:${d}ms"></i>`).join("");
    body = `<div class="fan" role="img" aria-label="Điểm ${pct}%">${fan}
        <div class="top"><span class="check-badge">${svg("check", 24)}</span><b>${pct}%</b><small>${correct} / ${total} ${unit}</small></div></div>
      <div class="rise">
        ${isRecord(pct) ? `<div class="center"><span class="chip acc">${svg("up", 14)}Điểm cao nhất mới</span></div>` : ""}
        <h1>${t.aggregate ? "Hoàn thành bài tổng hợp!" : `Hoàn thành bộ ${name}!`}</h1>
        <p class="lead">${isRecord(pct) ? "Bạn vừa lập kỷ lục mới cho chủ đề này." : "Một lượt ôn thật xuất sắc."}</p>
        <div class="card cstats">
          <div><b class="okc">${correct}</b><span>${unit}</span></div>
          <div><b>${second[0]}</b><span>${second[1]}</span></div>
          <div><b>${third[0]}</b><span>${third[1]}</span></div>
        </div>
        <div class="cele-acts">${detailBtn(true)}<button class="btn btn-ghost" onclick="Q.home()">Về trang chủ</button></div>
      </div>${confettiCards()}`;
  } else if (pct >= 70 && !examFail) {
    // light celebration: the score card lifts off the deck, plus the gap to 90%
    const need = Math.max(0, Math.ceil(total * 0.9) - correct);
    body = `<div class="deck lift"><section class="card liftcard"><span class="check-badge">${svg("check", 24)}</span>
        <b>${pct}<span>%</span></b><small>${correct} / ${total} ${unit}</small></section></div>
      <h1>Làm tốt lắm!</h1>
      <p class="lead">Bạn đã vượt mức 70%. Ôn thêm chút nữa là chạm mốc xuất sắc.</p>
      <section class="card goal">
        <div class="goal-h"><b>Mốc xuất sắc 90%</b><span>còn ${need} ${unit}</span></div>
        <div class="goal-bar" role="img" aria-label="Hiện tại ${pct}%, mốc 90%"><i style="width:${pct}%"></i><em></em></div>
        <div class="goal-legend"><span>Hiện tại ${pct}%</span><span>90%</span></div>
      </section>
      <div class="cele-acts">${miss ? reviewBtn(`Ôn lại ${miss} câu sai`) : ""}${detailBtn(!miss)}${home}</div>`;
  } else {
    // encouragement: no celebration, wrong answers gathered into their own deck
    const pr = Q.P().progress[S.topic];
    body = `<section class="card settle-card">
        <div class="row"><div><div class="lbl">Điểm lượt này</div><div class="big">${pct}<span>%</span></div></div>
          <div class="side-note">${S.mode === "cards" ? "Đã nhớ" : "Đúng"} ${correct} / ${total} ${S.mode === "cards" ? "thẻ" : "câu"}<br>Cao nhất ${pr ? pr.best : pct}%</div></div>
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
  app().innerHTML = `<div class="cele wrap">
    <header class="ctop">${iconBtn("x", "Q.home()", "Về trang chủ")}<span>${name} · ${MODE_NAME[S.mode] || "Luyện tập"}</span><span class="sp"></span></header>
    ${examVerdict(pct, true)}
    ${body}</div>`;
  countUp(app().querySelector(".verdict.live .v-pct"));
  window.scrollTo(0, 0);
  screenTitle(`Kết quả · ${SHORT[S.topic] || name}`, ".cele h1");
}

netBar();
Q.init();
