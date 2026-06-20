# Kiến trúc hệ thống

## Tổng quan

Ứng dụng là một **single-page app (SPA) tĩnh** không khởi tạo module. Mã chạy trong `<script>` tags liên tiếp:
1. **quiz-app.js** — khởi tạo namespace Q (logic, state, handlers)
2. **quiz-render.js** — khởi tạo namespace R (render), gọi Q.init() ở cuối

Cả Q và R là các đối tượng toàn cục được trưng bày trên window, cho phép HTML nội tuyến gọi `onclick="Q.start(...)"` hoặc `onclick="Q.pick(...)"`.

## State Machine

```
          ┌─────────────┐
          │    "home"   │  Dashboard
          │ (R.home())  │
          └──────┬──────┘
                 │ Q.openSetup(key)
                 ▼
          ┌─────────────┐
          │   "setup"   │  Bottom Sheet (số câu, chế độ)
          │ (R.setup()) │
          └──────┬──────┘
                 │ Q.start(key, opts)
                 ▼
          ┌─────────────┐
          │   "quiz"    │  Quiz Card + Navigator
          │ (R.quiz())  │  pick → submit / exam flow
          │ (R.nav())   │
          └──────┬──────┘
                 │ finishExam() / all answered
                 ▼
        ┌────────────────┐
        │   "results"    │  Score ring, review button
        │ (R.results())  │
        └────────────────┘
             │
             └─→ Q.home() [restart]
                    │
              └─────┘
```

**State object S** (quiz-app.js, dòng ~31):
```javascript
{
  screen: "home|setup|quiz|results",
  topic: "5s|esd|phan-i|all|null",
  qs: [],           // questions array (shuffled if opted)
  i: 0,             // current question index
  answered: {},     // { questionId: { picked: [...], graded: bool } }
  streak: 0,        // consecutive correct (reset on wrong)
  best: 0,          // best streak
  mode: "test|exam",
  pending: [],      // current selection (for multiple-answer before submit)
  openShown: false, // open answer revealed?
  reviewing: false  // review mode after exam?
}
```

## Dòng chảy trình bày

### 1. Khởi tạo
```
Browser loads index.html
    ├─ <link href="quiz-styles.css">
    ├─ <script src="quiz-app.js">     # define Q, Q.state, Q.fetch*, etc.
    └─ <script src="quiz-render.js">  # define R, call Q.init() at end
           │
           └─→ Q.init()
               ├─ Q.home() (if no active quiz in localStorage)
               └─ R.home() (render dashboard)
```

### 2. Bắt đầu quiz
```
User clicks topic card in home
    │
    └─→ Q.openSetup(key)
        ├─ Set document.documentElement.dataset.topic = key
        │  (triggers CSS [data-topic="..."] for accent color)
        ├─ Count wrong questions in P.wrong[key]
        └─ R.setup(t, total, wrongCount)
           (render setup sheet)
           │
           └─→ User selects: count, shuffle, mode
               └─→ onclick="Q.start(key, {count, shuffle, mode})"
                   │
                   ├─ Fetch questions JSON (cached in fetchTopic)
                   ├─ Filter by count, shuffle if needed, filter wrong if reviewOnly
                   ├─ Update S: { screen:"quiz", topic, qs, mode, ... }
                   ├─ R.closeSheet()
                   └─ R.quiz() (render first question)
```

### 3. Quiz Loop
```
User sees quiz card with question + options
│
├─→ Pick option: Q.pick(key)
│   │
│   └─ If mode="exam":
│       ├─ Toggle selection in S.pending (multiple-answer)
│       │  or replace (multiple-choice)
│       └─ R.quiz() (visual feedback)
│
│   └─ If mode="test":
│       ├─ For multiple-choice: Q.submit() immediately
│       │   └─ Grade, mark wrong if needed, update streak
│       │   └─ R.quiz() (show explanation)
│       │
│       └─ For multiple-answer:
│           ├─ Toggle S.pending
│           └─ Show "Submit" when ready
│               └─ Q.submit() → grade → mark wrong → R.quiz()
│
├─→ View answer: 💡 button
│   ├─ S.openShown = true
│   └─ R.quiz() (reveal explanation)
│
├─→ Navigator sheet: Q.navigator()
│   ├─ List all questions with ✓/✗ status
│   ├─ Jump to: Q.goTo(index)
│   └─ R.quiz() (render new question)
│
└─→ Next (S.i++): Q.next()
    ├─ If i < qs.length: R.quiz() (new question)
    └─ If i == qs.length:
        ├─ If exam mode: show "Submit exam" button
        │  └─ Q.finishExam() → grade all → S.screen="results"
        └─ If test mode: goto results automatically
           └─ R.results()
```

### 4. Kết quả
```
R.results() renders:
├─ Score ring: % đúng
├─ Stats: đúng/sai, streak tốt nhất
├─ List wrong questions
├─ 🔁 "Ôn ... câu sai" button
│  └─ Q.start(key, { reviewOnly: true })
│     (jump back to quiz loop, qs filtered)
│
└─ "Quay lại" → Q.home()
   (reset to dashboard)
```

## Lưu trữ (localStorage)

**Key**: `quiz.v2` (version 2 cho nâng cấp tương lai)

**Schema**:
```javascript
{
  theme: "light|dark",
  progress: {
    "5s": { done: 3, total: 20, date: "2025-01-15T..." },
    "esd": { done: 12, total: 55, date: "..." },
    "phan-i": { ... }
  },
  wrong: {
    "5s": ["5s-005", "5s-012"],
    "esd": ["esd-023", ...],
    "phan-i": [...]
  }
}
```

**Ghi chú**:
- `progress[topic]` cập nhật khi `Q.finishExam()` (exam mode) hoặc khi `S.i == qs.length` (test mode)
- `wrong[topic]` được quản lý bởi `markWrong(id, add)` — id được định tuyến tới chủ đề gốc bằng `topicOf(id)`
- Nếu quiz ở `topic="all"` (aggregate), câu sai vẫn được lưu vào chủ đề gốc, không phải `wrong.all`

**Định tuyến câu sai per-topic**:
```javascript
const topicOf = (id) => 
  id.startsWith("esd-") ? "esd" 
  : id.startsWith("phan-i-") ? "phan-i" 
  : "5s";

// Ví dụ:
markWrong("esd-023", true)   // → P.wrong.esd += "esd-023"
markWrong("phan-i-008", true) // → P.wrong["phan-i"] += "phan-i-008"
markWrong("5s-001", true)    // → P.wrong["5s"] += "5s-001"
```

## Hai chế độ quiz

| Chế độ | Thời gian chấm | Xem lại bài | Streaks | Khi nộp bài |
|-------|----------------|-----------|---------|-------------|
| **Kiểm tra** (test) | Ngay sau mỗi câu | Tự động | ✓ | Tự động next hoặc "Kết thúc" |
| **Thi thử** (exam) | Chỉ khi nộp bài | Xem lại trang tính | ✗ | Nút "Nộp bài" → chấm toàn bộ → xem kết quả |

### Test Mode
- Chọn phương án → Q.pick() → Q.submit() tức thì (không chờ)
- Nhận phản hồi ✓ hoặc ✗ + giải thích
- Câu sai được thêm vào `P.wrong[topic]`
- Streak được tính (reset nếu sai)

### Exam Mode
- Chọn phương án → Q.pick() → chỉ lưu trong `S.answered[id]`
- Không chấm cho đến khi nộp
- Có nút "Nộp bài" (hoặc tự động khi hết câu)
- Q.finishExam() → chấm tất cả → hiển thị kết quả + review
- Câu sai được đánh dấu, có thể chọn "Ôn sai"

## Xử lý màu sắc / Theme

### Light Mode (mặc định)
```css
:root {
  --bg: #f4f6fb;
  --text: #0e1726;
  --accent: #6366f1; (default) / #0ea371 (5s) / #e08507 (esd) / #7c3aed (phan-i) / #0d9aae (all)
}
```

### Dark Mode
```css
:root[data-theme="dark"] {
  --bg: #080b16;
  --text: #eaeefb;
  /* per-topic accents remain same */
}
```

### Per-topic Accent
```css
[data-topic="5s"]     { --accent: #0ea371; }  /* xanh lá */
[data-topic="esd"]    { --accent: #e08507; }  /* cam */
[data-topic="phan-i"] { --accent: #7c3aed; }  /* tím */
[data-topic="all"]    { --accent: #0d9aae; }  /* xanh dương */
```

Khi `Q.openSetup(key)` được gọi:
```javascript
document.documentElement.dataset.topic = key;
// CSS @media tự động áp dụng [data-topic="..."] selectors
```

## Hiệu suất & Caching

- **Fetch cache**: Mỗi chủ đề (5s, esd, phan-i) được fetch **một lần** rồi lưu trong `cache[key]`
- **localStorage cache**: theme, progress, wrong được đọc một lần ở `Q.init()`, lưu lại ở mỗi thay đổi
- **DOM rendering**: R.home(), R.quiz(), R.results() là string HTML được đặt vào `app.innerHTML`
- **SVG inline**: Icons được nhúng trong `SVG_P` object, không load hình ảnh ngoài (ngoài ESD figures)
- **Shuffle**: Fisher-Yates in-place (O(n))
- **Filter/map**: Native array methods (không lib)

## Khả năng truy cập

- **Semantic HTML**: `<button>`, `<input>`, `<header>`, `<main>`
- **Keyboard**: phím A/B/C/D để chọn, Enter để submit, Tab để navigate
- **ARIA**: `aria-label` trên buttons, `aria-hidden` trên SVG decorative
- **Contrast**: Design tokens đảm bảo tỉ lệ 4.5:1+ (WCAG AA)
- **Motion**: `prefers-reduced-motion` media query hỗ trợ (--fast, --med durations tùy chỉnh)

## Triển khai GitHub Pages

```
Git push to main
    ↓
GitHub Actions: deploy.yml triggers
    ├─ Checkout repo
    ├─ mkdir _site
    ├─ cp index.html .nojekyll _site/
    ├─ cp -r assets data _site/
    ├─ (exclude: scripts/, *.pdf, work/, redesign-preview.html)
    ├─ Upload artifact
    └─ Deploy to Pages
        ↓
    App live at: https://{username}.github.io/TestQuestion/
```

**Lưu ý**: workflow **không** chạy build hoặc transpile. Tệp được sao chép như-là vào `_site/`.
