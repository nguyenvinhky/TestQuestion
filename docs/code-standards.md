# Quy chuẩn & Quy ước mã

## Tóm tắt nguyên tắc

- **No framework**: Vanilla JS + CSS3 (không React, Vue, webpack, build tools)
- **No build step**: Mã chạy trực tiếp từ tệp, không transpile
- **Global namespaces Q & R**: Đơn giản, theo dõi, không khởi tạo module
- **File size < 200 dòng**: Giữ tệp nhỏ, dễ hiểu
- **Kebab-case filenames**: `quiz-app.js`, `quiz-styles.css`, `quiz-render.js`
- **DRY, YAGNI, KISS**: Không code thừa, chỉ cần thiết, giữ đơn giản

## Quy ước JavaScript

### Namespace toàn cục

```javascript
// quiz-app.js
const Q = (window.Q = {}); // exports Q for use in HTML onclick="Q.method()"

// quiz-render.js
const R = (window.R = {}); // exports R for internal use
```

**Lý do**: 
- Không require/import (no build system)
- HTML can call `onclick="Q.start(...)"` directly
- Mã dễ theo dõi; không có circular dependencies

### Biến toàn cục (tuyệt đối)

Chỉ `Q` và `R`. Tất cả trạng thái khác sống trong:
- **Q.state (alias S)**: state machine
- **P**: Progress object từ localStorage
- **cache**: Fetch cache cho JSON

```javascript
const Q = (window.Q = {});
const S = (Q.state = { ... });
const R = (window.R = {});

// Không:
window.globalQuizData = ...
let appState = ... // outside of Q or R
```

### Hàm & Phương thức

```javascript
// Public (gọi từ HTML):
Q.init = () => { ... };
Q.home = () => { ... };
Q.openSetup = (key) => { ... };
Q.start = async (key, opts) => { ... };
Q.pick = (key) => { ... };
Q.submit = () => { ... };

// Internal (dùng trong Q):
const topicOf = (id) => { ... };  // const, không Q.topicOf
const markWrong = (id, add) => { ... };
const fetchTopic = async (key) => { ... };
const shuffle = (a) => { ... };

// Không:
Q.internal_helper = () => ...  // internal funcs không vào Q
function publicFunc() { ... }   // use const arrow func for consistency
```

### Destructuring & ES6+

```javascript
// Good:
const { theme } = Q.P();
const [first, ...rest] = array;
const { topic, qs, i } = S;

// Object spread:
Object.assign(S, { screen: "quiz", topic: key, qs, ... });

// Template literals (không concatenation):
const html = `<button onclick="Q.start('${key}')">${label}</button>`;
```

### Error handling

```javascript
// localStorage:
const loadP = () => { 
  try { 
    return JSON.parse(localStorage.getItem(LS)) || {}; 
  } catch { 
    return {}; 
  } 
};

// Fetch (async):
async function fetchTopic(key) {
  if (key === "all") return (await Promise.all(...)).flat();
  if (!cache[key]) {
    try {
      const resp = await fetch(TOPICS.find(t => t.key === key).file);
      cache[key] = (await resp.json()).questions;
    } catch (e) {
      console.error(`Failed to load ${key}:`, e);
      return [];
    }
  }
  return cache[key];
}
```

## Quy ước CSS

### Tổ chức

```css
:root { /* Design tokens */ }
:root[data-theme="dark"] { /* Dark overrides */ }
[data-topic="5s"] { /* Per-topic vars */ }
/* ... more topics ... */

* { /* Global resets */ }
body { /* Base styles */ }
h1, h2, h3, button, img { /* Element defaults */ }

/* Sections: buttons, inputs, layout, components */
.icon-btn { ... }
.btn-primary { ... }
/* ... */
```

### Naming

```css
/* Block Element Modifier (BEM) spirit, but lighter: */
.btn-primary        /* button variant */
.card               /* card block */
.card-title         /* card child (element-like) */
.card.featured      /* card state */

/* Avoid: */
.btn_primary        /* use - not _ */
.card__title        /* CSS not BEM heavy; .card-title is fine */
.cardTitle          /* use kebab not camelCase */
.btn-primary--large /* state + variant gets verbose; use .btn-primary.lg instead */
```

### Flexbox & Grid

```css
/* Flex (layout, alignment): */
.header { display: flex; align-items: center; justify-content: space-between; gap: 1rem; }

/* Grid (2D layout): */
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 1.5rem; }

/* Single-purpose classes: */
.wrap { max-width: 680px; margin: 0 auto; }
.row { display: flex; gap: 0.5rem; }
.col { display: flex; flex-direction: column; gap: 1rem; }
```

### Design Tokens

```css
:root {
  /* Color palette (not "color-primary", "color-secondary" — be explicit) */
  --bg: #f4f6fb;              /* background */
  --surface: #ffffff;         /* card/box */
  --text: #0e1726;            /* body text */
  --text-2: #475067;          /* secondary text */
  --muted: #8a93a6;           /* disabled, hint */
  --accent: #6366f1;          /* primary brand */
  
  /* Semantic */
  --ok: #15a34a;              /* correct, success */
  --no: #e11d48;              /* wrong, error */
  
  /* Shadows (layered) */
  --sh-sm: 0 1px 2px rgba(16,24,40,.05), 0 1px 3px rgba(16,24,40,.08);
  --sh-md: 0 4px 10px rgba(16,24,40,.06), 0 8px 24px rgba(16,24,40,.07);
  
  /* Spacing (use sparingly; usually just gap/padding props) */
  --sp-xs: 0.5rem;
  --sp-sm: 1rem;
  --sp-md: 1.5rem;
  
  /* Radius */
  --r-sm: 12px;
  --r-md: 16px;
  
  /* Motion */
  --ease: cubic-bezier(.22,.61,.36,1);
  --fast: .18s;
  --med: .32s;
}
```

### Dark mode

```css
@media (prefers-color-scheme: dark) {
  :root[data-theme="dark"] {
    --bg: #080b16;
    --text: #eaeefb;
    /* ... override all colors ... */
  }
}
```

### Responsive

```css
/* Mobile-first: defaults for small screens, then expand up */

.grid { 
  grid-template-columns: 1fr; /* 1 column on mobile */
}

@media (width >= 640px) {
  .grid { 
    grid-template-columns: repeat(2, 1fr); /* 2 columns on tablet+ */
  }
}

/* Safe area (mobile notch) */
.topbar { 
  padding-top: max(0.9rem, env(safe-area-inset-top)); 
}
```

### Accessibility

```css
/* Reduce motion */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}

/* Focus visible (always visible on keyboard nav) */
:focus-visible {
  outline: 3px solid var(--accent);
  outline-offset: 2px;
}

/* Never outline: none without replacement */
button:focus { outline: 3px solid var(--accent); }
```

## Quy ước HTML

### Semantic

```html
<!-- Good: semantic, accessible -->
<header class="topbar">
  <button class="icon-btn" onclick="Q.toggleTheme()" aria-label="Sáng/Tối">
    ${svg("moon", 20)}
  </button>
</header>

<main class="wrap">
  <section>
    <h2>Chủ đề</h2>
    <div class="grid2">...</div>
  </section>
</main>

<!-- Avoid: -->
<div class="header">  <!-- use <header> -->
<div class="btn">    <!-- use <button> -->
```

### Inline onclick (acceptable here, not ideal in general)

Since this is a tiny SPA with no event delegation needed:

```html
<button onclick="Q.pick('A')">A. Option text</button>
<button onclick="Q.start(R._setup.topic, R._setup)">Start</button>
```

This is fine because:
1. No build system to support event listeners (no module ecosystem)
2. Mã ngắn, dễ follow
3. Điểm dừng rõ ràng

**Better if refactoring**: Use `.addEventListener()` inside R.quiz() etc., not inline.

### Data attributes (for styling, not state)

```html
<!-- Good: styling hook -->
<div data-topic="5s">...</div>  <!-- CSS: [data-topic="5s"] { ... } -->
<button data-mode="exam">Thi thử</button>

<!-- Avoid: -->
<div data-state="quiz">...</div>  <!-- state belongs in JS (Q.state), not DOM -->
```

## JSON Schema (data/questions-*.json)

```typescript
interface QuizFile {
  topic: string;            // "5s" | "esd" | "phan-i"
  source: string;           // Source PDF name
  language: string;         // "vi"
  count: number;            // Number of questions
  questions: Question[];
}

interface Question {
  id: string;               // "{topic}-{3-digit-num}" e.g. "5s-001"
  type: "multiple-choice" | "multiple-answer" | "open";
  question: string;         // Question text (Vietnamese)
  
  // For multiple-choice & multiple-answer:
  options?: {
    key: string;            // "A", "B", "C", "D"
    text: string;
  }[];
  
  // Correct answer:
  correctKey?: string;      // MCQ only, e.g. "C"
  correctKeys?: string[];   // Multiple-answer only, e.g. ["A", "C"]
  answer?: string;          // Open answer, e.g. "Define 5S as..."
  
  explanation?: string;     // Why correct (hint/memory)
  images?: string[];        // Paths like "images/esd-fig-1.png"
  page: number;             // Source PDF page
  needsReview?: boolean;    // Flagged for human review
  reviewReason?: string;    // Why review needed
}
```

## Validation & Testing

### Validate JSON

```bash
python scripts/validate-questions-json.py
```

Checks:
- Valid JSON syntax
- Required fields (topic, source, language, count, questions)
- count matches array length
- id format "{topic}-{3-digit-num}", unique
- correctKey/correctKeys in option keys
- Image paths exist
- needsReview flagged questions listed

### Manual Testing

```bash
# Local dev (no build needed):
python -m http.server 8000
# open http://localhost:8000/index.html
```

Test:
- [ ] Home dashboard loads, progress rings visible
- [ ] Theme toggle (light/dark) works
- [ ] Setup sheet: count, shuffle, mode selections work
- [ ] Quiz: answer, submit, next, wrong tracking
- [ ] Results: ring shows %, list wrong
- [ ] Review: "Ôn sai" filters to wrong questions only
- [ ] localStorage persistence: progress, theme saved across reload
- [ ] Keyboard: A/B/C/D + Enter, Tab navigation
- [ ] Mobile: responsive, safe-area insets honored

## Commit & File Ownership

### Commit messages

```
Format: [type]: [message]

feat: add exam mode with deferred grading
fix: correct ESD-023 answer key from A to C
docs: add deployment guide
refactor: simplify state machine logic
test: add keyboard shortcut validation
chore: update quiz count to 120

No AI attribution in messages.
```

### File ownership

| File | Owner | Rules |
|------|-------|-------|
| `assets/quiz-app.js` | Logic owner | Logic, state, handlers |
| `assets/quiz-render.js` | Render owner | Rendering, DOM, sheets |
| `assets/quiz-styles.css` | Design owner | Tokens, layout, theme |
| `data/questions-*.json` | Content owner | Schema-valid JSON only; edit manually + validate |
| `.github/workflows/deploy.yml` | DevOps | Change only with good reason (test locally first) |

Edit your file; don't edit someone else's without coordination.

## Anti-patterns

| Avoid | Do instead | Why |
|-------|-----------|-----|
| Q.internal_helper() exposed | const internal_helper() inside | Keeps API surface small |
| var or let P = ... at top | let P = ... inside Q scope | Reduce globals |
| Building HTML with += | Template literals or .innerHTML | No accidental XSS |
| setTimeout polling | Event-driven or .then() | Clearer intent |
| if (x) return; if (y) return; | Guard clauses at top | Reduces nesting |
| Inline styles | CSS classes + tokens | Maintainability, consistency |
| .style.color = "red" | Add/remove class | CSS layer separation |

## Performance Checklist

- [ ] JSON fetches cached (one per topic)
- [ ] localStorage read/write atomic (one load at init, save on change)
- [ ] No O(n²) algorithms (shuffle is O(n), filter is O(n), map is O(n))
- [ ] No unused CSS (all --tokens, all classes used)
- [ ] No layout thrashing (batch DOM reads, then writes)
- [ ] SVG inline (no external icon request)
- [ ] Images lazy-loaded if many (only 3 ESD figures, OK as-is)
