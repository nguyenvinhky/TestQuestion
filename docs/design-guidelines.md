# Hướng dẫn thiết kế

## Hệ thống thiết kế (Design System)

Ứng dụng sử dụng hệ thống thiết kế **token-based**, tối ưu cho mobile-first + dark mode. Không có external libraries; CSS3 + design tokens.

## Ngôn ngữ thiết kế

### Thẩm mỹ
- **Premium, modern**: Aurora glass effect (home screen), smooth animations
- **Minimalist**: Không decoration không cần thiết, white space rõ ràng
- **Accessible**: Contrast tối thiểu WCAG AA (4.5:1), keyboard navigation
- **Mobile-first**: Bắt đầu từ 1 cột, mở rộng sang 2 cột trên desktop

### Tính chất
- **Điểm nhấn theo chủ đề**: Mỗi chủ đề có màu riêng (5S=xanh lá, ESD=cam, Quy tắc=tím)
- **Dark mode**: Hỗ trợ đầy đủ, không phải patch (token colors tính toán lại)
- **Gesture-friendly**: Nút ≥44x44px, spacing ≥8px
- **Reduced motion**: Tôn trọng `prefers-reduced-motion`, thời gian animation tắt

## Bảng màu (Color Palette)

### Light Mode (Mặc định)

| Tên | Hex | Dùng cho |
|-----|-----|----------|
| `--bg` | #f4f6fb | Nền trang |
| `--surface` | #ffffff | Card, input, popup |
| `--surface-2` | #f7f8fc | Sublayer, alt background |
| `--text` | #0e1726 | Body text |
| `--text-2` | #475067 | Secondary text, description |
| `--muted` | #8a93a6 | Disabled, hint, placeholder |
| `--line` | #e8ebf3 | Border, divider |
| `--brand` | #6366f1 | Logo (linear gradient) |
| `--brand-2` | #8b5cf6 | Secondary gradient stop |
| `--accent` | #6366f1 | Buttons, focus (default: indigo) |
| `--accent-2` | #8b5cf6 | Gradient alt |
| `--accent-bg` | #6366f114 | Light accent background |
| `--ok` | #15a34a | Correct, success (xanh đậm) |
| `--ok-bg` | #e7f8ee | Success background |
| `--ok-line` | #b6ecca | Success border |
| `--no` | #e11d48 | Wrong, error (đỏ) |
| `--no-bg` | #ffe9ee | Error background |
| `--no-line` | #ffc7d3 | Error border |

### Dark Mode (`[data-theme="dark"]`)

| Tên | Hex (Dark) |
|-----|-----------|
| `--bg` | #080b16 |
| `--surface` | #121829 |
| `--surface-2` | #171e30 |
| `--text` | #eaeefb |
| `--text-2` | #aeb6cc |
| `--muted` | #6f7894 |
| `--line` | #232c45 |

**Lưu ý**: Accent colors (indigo, green, orange, purple, cyan) **giữ nguyên** giữa light/dark.

### Per-Topic Accent Colors

Khi `[data-topic="X"]`, accent được ghi đè:

| Chủ đề | Key | Accent | Màu sắc |
|-------|-----|--------|---------|
| **5S** | `5s` | #0ea371 | Xanh lá |
| **ESD** | `esd` | #e08507 | Cam |
| **Quy tắc ứng xử** | `phan-i` | #7c3aed | Tím |
| **Tất cả 120** | `all` | #0d9aae | Xanh dương |

```css
[data-topic="5s"]     { --accent: #0ea371; --accent-2: #22c98a; }
[data-topic="esd"]    { --accent: #e08507; --accent-2: #f6ab2f; }
[data-topic="phan-i"] { --accent: #7c3aed; --accent-2: #a368fa; }
[data-topic="all"]    { --accent: #0d9aae; --accent-2: #3b82f6; }
```

### Cách sử dụng

```css
/* Nút primary (inherit accent từ [data-topic] hoặc :root) */
.btn-primary {
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  color: var(--on-accent);  /* #ffffff */
}

/* Card background (surface, không phụ thuộc accent) */
.card { background: var(--surface); }

/* Correct answer (lúc nào cũng xanh) */
.correct { color: var(--ok); background: var(--ok-bg); }
```

## Các thành phần chính

### Nút bấm

#### `.btn-primary` (call-to-action)
```css
.btn-primary {
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  color: #ffffff;
  padding: 0 1.4rem;
  min-height: 52px;
  border-radius: 16px;
  font-weight: 700;
  box-shadow: 0 8px 20px -6px var(--accent);
  transition: 0.18s cubic-bezier(.22,.61,.36,1);
}
.btn-primary:active { transform: translateY(1px) scale(.99); }
.btn-primary:disabled { opacity: 0.5; }
```

**Dùng cho**: "Bắt đầu", "Nộp bài", "Tiếp tục"

#### `.btn-ghost` (secondary)
```css
.btn-ghost {
  background: var(--surface-2);
  border: 1px solid var(--line);
  padding: 0 1.2rem;
  min-height: 52px;
  border-radius: 16px;
}
```

**Dùng cho**: "Quay lại", "Hủy", "Ôn sai"

#### `.icon-btn` (minimal)
```css
.icon-btn {
  width: 44px; height: 44px;
  border-radius: 14px;
  background: var(--surface);
  border: 1px solid var(--line);
  display: grid; place-items: center;
  transition: 0.18s;
}
.icon-btn:hover { color: var(--accent); border-color: var(--accent); }
```

**Dùng cho**: Theme toggle (☀️/🌙), navigator

### Home Screen (Aurora Glass)

Thẻ chủ đề (`tcard2`) có **aurora glass effect**:

```css
.glass {
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 20px;
  box-shadow: 0 8px 32px rgba(16, 24, 40, 0.08);
}

/* Hero section chứa gradient aurora */
.hero { position: relative; overflow: hidden; }
.aurora {
  position: absolute;
  top: 0;
  width: 100%;
  height: 100%;
  background: radial-gradient(120% 60% at 50% -8%, var(--accent-bg), transparent 60%);
  pointer-events: none;
}

/* Ring (vòng tiến độ) */
.ring2 {
  width: 120px; height: 120px;
  border-radius: 50%;
  background: conic-gradient(
    var(--accent) 0%,
    var(--accent) calc(var(--p) * 1%),
    var(--line) calc(var(--p) * 1%),
    var(--line) 100%
  );
  display: grid; place-items: center;
  font-size: 2rem; font-weight: 700;
}

.miniring {  /* nhỏ hơn, cho card */
  width: 56px; height: 56px;
  conic-gradient: ...
}
```

**Biến CSS**: `--p` = phần trăm (0-100)
```css
style="--p:75"  <!-- 75% complete -->
```

### Sheets (Bottom Sheet, Modal)

```css
.overlay {
  position: fixed; inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex; align-items: flex-end;
  z-index: 1000;
}

.sheet {
  background: var(--surface);
  border-radius: 20px 20px 0 0;
  padding: 1.5rem;
  max-height: 90vh;
  overflow-y: auto;
  animation: slideUp 0.3s cubic-bezier(.22,.61,.36,1);
}

@keyframes slideUp {
  from { transform: translateY(100%); }
  to { transform: translateY(0); }
}
```

### Quiz Card

```css
.quiz-card {
  background: var(--surface);
  border-radius: 16px;
  padding: 1.5rem;
  margin: 1rem;
  box-shadow: var(--sh-md);
}

.stem {
  font-size: 1.1rem;
  font-weight: 600;
  line-height: 1.6;
  margin-bottom: 1.5rem;
  color: var(--text);
}

.options {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.opt {
  padding: 1rem;
  border-radius: 12px;
  border: 1px solid var(--line);
  background: var(--surface-2);
  cursor: pointer;
  transition: 0.18s;
}

.opt:hover { border-color: var(--accent); background: var(--accent-bg); }
.opt.selected { background: var(--accent-bg); border-color: var(--accent); }
.opt.correct { background: var(--ok-bg); border-color: var(--ok); }
.opt.wrong { background: var(--no-bg); border-color: var(--no); }
```

## Responsive Design

### Breakpoints

```css
/* Mobile-first (default): < 640px */
body { font-size: 16px; }
.grid { grid-template-columns: 1fr; }

/* Tablet+: >= 640px */
@media (width >= 640px) {
  .grid { grid-template-columns: repeat(2, 1fr); }
  .wrap { padding: 0 1.5rem; }
}

/* Desktop+: >= 1024px */
@media (width >= 1024px) {
  .grid { grid-template-columns: repeat(3, 1fr); }
}
```

### Safe Area Insets (Notch/Island)

```css
.topbar {
  padding-top: max(0.9rem, env(safe-area-inset-top));
  padding-left: max(1rem, env(safe-area-inset-left));
  padding-right: max(1rem, env(safe-area-inset-right));
}

.sheet {
  padding-bottom: max(1.5rem, env(safe-area-inset-bottom));
}
```

### Flexbox & Grid chung

```css
/* Wrapper */
.wrap { max-width: 680px; margin: 0 auto; padding: 1rem; }

/* Stack (cột) */
.stack { display: flex; flex-direction: column; gap: 1rem; }

/* Row (hàng) */
.row { display: flex; gap: 1rem; }

/* Grid (2D) */
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 1rem; }
```

## Tính chất chuyển động (Motion)

### Timing & Easing

```css
:root {
  --ease: cubic-bezier(.22,.61,.36,1);  /* Smooth, natural */
  --fast: 0.18s;    /* Quick feedback */
  --med: 0.32s;     /* Standard */
}

button { transition: var(--fast); }
.sheet { animation: slideUp var(--med) var(--ease); }
```

### Reduced Motion

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

## Typography

```css
:root {
  --font-sans: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  --font-mono: "SF Mono", "Monaco", "Inconsolata", monospace;
}

body {
  font-family: var(--font-sans);
  font-size: 16px;
  line-height: 1.55;
  letter-spacing: -0.005em;
  color: var(--text);
}

h1 { font-size: 1.875rem; font-weight: 800; line-height: 1.2; }
h2 { font-size: 1.5rem; font-weight: 700; }
h3 { font-size: 1.25rem; font-weight: 600; }

button { font-weight: 600; }
small, .muted { color: var(--text-2); font-size: 0.9375rem; }
```

## Accessibility (Tiếp cận được)

### Contrast

- **Text normal**: ≥4.5:1 (WCAG AA)
- **Text large** (≥18px): ≥3:1
- **UI components**: ≥3:1 (border, focus ring)

Kiểm tra: [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/)

### Keyboard Navigation

```css
:focus-visible {
  outline: 3px solid var(--accent);
  outline-offset: 2px;
  border-radius: 6px;
}

/* Không bao giờ: outline: none; */
```

### ARIA

```html
<!-- Theme button -->
<button aria-label="Chế độ sáng/tối">🌙</button>

<!-- Icons decorative (không read bởi screen reader) -->
<svg aria-hidden="true" focusable="false">...</svg>

<!-- Important status -->
<div aria-live="polite" aria-atomic="true">
  Bạn trả lời đúng!
</div>
```

### Keyboard Shortcuts

```javascript
document.addEventListener("keydown", (e) => {
  if (e.key === "A" || e.key === "a") Q.pick("A");
  if (e.key === "B" || e.key === "b") Q.pick("B");
  if (e.key === "C" || e.key === "c") Q.pick("C");
  if (e.key === "D" || e.key === "d") Q.pick("D");
  if (e.key === "Enter") Q.submit();
  if (e.key === "n") Q.next();
});
```

## Icons

Tất cả icon được nhúng như SVG inline (không external file):

```javascript
const svg = (name, size = 22) => 
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" 
     fill="none" stroke="currentColor" stroke-width="2"
     aria-hidden="true" focusable="false">
    ${SVG_P[name]}
  </svg>`;

const SVG_P = {
  layers: '<path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="m3 13 9 5 9-5"/><path d="m3 17 9 5 9-5"/>',
  bolt: '<path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z"/>',
  /* ... */
};

// Sử dụng:
html += svg("bolt", 24);  // 24px bolt icon, colorized by CSS (currentColor)
```

**Icon có sẵn**:
- `layers` — 5S
- `bolt` — ESD
- `shield` — Quy tắc ứng xử
- `target` — Tất cả
- `arrow` — Navigation
- `spark` — Gợi ý / Nhấn mạnh
- `moon`, `sun` — Theme toggle

## Best Practices

| ✓ Làm | ✗ Không làm |
|------|-----------|
| Sử dụng CSS variables | Hard-code màu |
| Mobile-first → expand | Desktop-first → shrink |
| Semantic HTML | Divs everywhere |
| Flexbox/Grid | Floats |
| Relative units (rem, %) | Pixels (except border, shadow) |
| System fonts | Imported web fonts |
| Inline SVG icons | PNG/JPG icons |
| Dark mode token override | Dark mode patch CSS |
| Token-driven colors | Per-component colors |
| Accessibility from start | A11y audit after |

## Testing Design

```bash
# Local server
python -m http.server 8000

# Test in browser:
# - Light & dark mode (toggle)
# - Each topic (color changes)
# - Mobile (360px), tablet (640px), desktop (1024px)
# - Keyboard: Tab, Enter, A/B/C/D
# - Screen reader (VoiceOver, NVDA)
# - Reduced motion (DevTools → Rendering → Emulate CSS media)
```
