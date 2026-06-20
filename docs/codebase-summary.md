# Bản đồ mã nguồn

## Cấu trúc thư mục

```
TestQuestion/
├── index.html                    # App shell (entry point)
├── .nojekyll                     # Marker cho GitHub Pages
├── .gitignore                    # Bỏ qua: work/, PDF, output
│
├── assets/
│   ├── quiz-styles.css           # Design system, 291 dòng
│   ├── quiz-app.js               # Logic & state, 171 dòng
│   └── quiz-render.js            # Render & DOM, 211 dòng
│
├── data/
│   ├── questions-5s.json         # 20 câu hỏi 5S
│   ├── questions-esd.json        # 55 câu hỏi ESD
│   ├── questions-phan-i.json     # 45 câu hỏi Quy tắc ứng xử
│   └── images/
│       ├── esd-figure-01.png     # Hình minh hoạ ESD
│       ├── esd-figure-02.png
│       └── esd-figure-03.png
│
├── scripts/                      # OCR → JSON pipeline (không triển khai)
│   ├── extract-pdf-pages.py
│   ├── crop-figures.py
│   ├── assemble-questions-json.py
│   ├── apply-corrections.py
│   └── validate-questions-json.py
│
├── .github/workflows/
│   └── deploy.yml                # GitHub Pages deployment
│
├── work/                         # Temp: trang PNG OCR (git-ignored)
├── docs/                         # Tài liệu (bạn đang ở đây)
└── *.pdf                         # Tài liệu nguồn (git-ignored)
```

## Vai trò từng tệp

| Tệp | Dòng | Vai trò | Công nghệ |
|-----|------|--------|-----------|
| **index.html** | 17 | Entry point; tải CSS/JS; DOM targets #app + #sheet-root | HTML5 |
| **quiz-styles.css** | 291 | Design system: tokens, layout, dark mode, per-topic accent | CSS3 |
| **quiz-app.js** | 171 | State machine S, persistence (localStorage), xử lý sự kiện, navigation | Vanilla JS |
| **quiz-render.js** | 211 | DOM rendering (home, setup, quiz, navigator, results), icons SVG inline | Vanilla JS |
| **questions-5s.json** | ~200 | Schema: { topic, source, language, count, questions:[{id, type, question, options, correctKey, explanation, images, page, needsReview}] } | JSON |
| **questions-esd.json** | ~600 | 55 câu ESD với hình ảnh tham khảo | JSON |
| **questions-phan-i.json** | ~500 | 45 câu Quy tắc ứng xử Sonova | JSON |
| **images/*.png** | — | 3 hình ESD được cắt từ PDF | PNG |
| **validate-questions-json.py** | 115 | Schema validator: kiểm tra JSON, id, keys, câu hỏi, đường dẫn hình ảnh | Python 3 |
| **deploy.yml** | 36 | GitHub Actions: cp assets/data → _site, deploy tĩnh | YAML |

## Dòng chảy dữ liệu

```
┌─────────────────────────────────────────────────────────┐
│ User (index.html) loads in browser                      │
└────────┬────────────────────────────────────────────────┘
         │
         ├─→ assets/quiz-styles.css (design system + dark mode)
         ├─→ assets/quiz-app.js (state Q, persistence)
         └─→ assets/quiz-render.js (calls Q.init() at bottom)
                     │
                     ├─→ fetch("data/questions-5s.json") [cached]
                     ├─→ fetch("data/questions-esd.json") [cached]
                     └─→ fetch("data/questions-phan-i.json") [cached]
                              │
                              └─→ populate Q.state.qs[] (quiz questions)
                                       │
                                       └─→ R.quiz() renders card + options
                                           + R.navigator() renders sheet
                                           + localStorage.quiz.v2 (tiến độ)
```

## Namespace & API công khai

### Q (logic & state)
- **Q.TOPICS** — mảng chủ đề (5s, esd, phan-i)
- **Q.ALL** — chủ đề ảo "Tất cả 120 câu"
- **Q.state (S)** — state machine: { screen, topic, qs, i, answered, streak, mode, ... }
- **Q.init()** — khởi động ứng dụng (gọi từ quiz-render.js)
- **Q.home()** — quay lại dashboard
- **Q.openSetup(key)** — mở sheet cài đặt
- **Q.start(key, opts)** — bắt đầu quiz
- **Q.pick(key)** — chọn phương án (toggle multiple-answer, submit multiple-choice)
- **Q.submit()** — gửi câu trả lời (test mode)
- **Q.finishExam()** — nộp bài (exam mode)
- **Q.toggleTheme()** — chuyển đổi sáng/tối
- **Q.P()** — trả về object tiến độ (theme, progress, wrong)
- **Q.topicOf(id)** — định tuyến id câu hỏi → chủ đề gốc
- **Q.cKeys(q)** — trả về mảng khóa đúng
- **Q.memory(q)** — giải thích câu hỏi

### R (render)
- **R.home()** — render dashboard
- **R.setup(t, total, wrongCount)** — render sheet cài đặt
- **R.quiz()** — render card quiz
- **R.navigator()** — render sheet danh sách câu
- **R.results()** — render sheet kết quả
- **R.closeSheet()** — đóng sheet
- **R.refreshTheme()** — cập nhật icon theme

## Schema JSON

### Mở đầu
```json
{
  "topic": "5s",
  "source": "CÂU HỎI 5S THI TAY NGHỀ 2025.pdf",
  "language": "vi",
  "count": 20,
  "questions": [ ... ]
}
```

### Câu hỏi (question)
```json
{
  "id": "5s-001",
  "type": "multiple-choice | multiple-answer | open",
  "question": "Hãy cho biết định nghĩa của 5S là gì?",
  "options": [
    { "key": "A", "text": "5S là Sàng lọc..." },
    { "key": "B", "text": "5S là một phương pháp..." }
  ],
  "correctKey": "C",                    // dành cho multiple-choice
  "correctKeys": ["A", "C"],            // dành cho multiple-answer
  "answer": "...",                      // dành cho open (text)
  "explanation": "Định nghĩa theo...",
  "images": ["images/esd-fig-1.png"],
  "page": 1,
  "needsReview": false,
  "reviewReason": "..."                 // nếu needsReview=true
}
```

## Tính năng chính (mã)

| Tính năng | Tệp | Vị trí |
|-----------|-----|--------|
| State machine | quiz-app.js | dòng ~31 (const S) |
| Persistence (localStorage) | quiz-app.js | dòng ~25-28 (LS, loadP, save) |
| Fetch & cache JSON | quiz-app.js | dòng ~36-40 (fetchTopic, cache) |
| Shuffle questions | quiz-app.js | dòng ~41-44 |
| Pick answer | quiz-app.js | dòng ~83-96 |
| Mark wrong answers | quiz-app.js | dòng ~77-82 (markWrong) |
| Render dashboard | quiz-render.js | dòng ~30-68 (R.home) |
| Render quiz card | quiz-render.js | dòng ~97+ (R.quiz) |
| Render sheets | quiz-render.js | dòng ~22-26 (mountSheet) |
| Design tokens | quiz-styles.css | dòng ~1-35 (:root) |
| Dark mode | quiz-styles.css | dòng ~25-30 (:root[data-theme="dark"]) |
| Per-topic accent | quiz-styles.css | dòng ~32-35 ([data-topic="..."]) |

## Phụ thuộc & Tương thích

- **Trình duyệt**: Modern browsers (ES6+, CSS Grid/Flexbox, localStorage)
- **Không có NPM/Build**: Mã chạy trực tiếp từ tệp
- **Không có Framework**: Vanilla JS + CSS3
- **Không có thư viện bên ngoài**: Icon SVG inline, không web font
