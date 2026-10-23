# Hướng dẫn Triển khai

## Triển khai GitHub Pages

### Yêu cầu

- Repo trên GitHub với tên `TestQuestion` (hoặc tuỳ chỉnh)
- Branch `main` là branch chính (hoặc `master` — điều chỉnh `.github/workflows/deploy.yml`)
- Write permissions để push và cấu hình Settings→Pages

### Cách triển khai

#### Bước 1: Đẩy mã lên GitHub

```bash
git init
git add .
git commit -m "Initial commit: quiz app with 120 questions"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/TestQuestion.git
git push -u origin main
```

#### Bước 2: Cấu hình GitHub Pages

1. Truy cập **Settings** → **Pages**
2. Under "Build and deployment":
   - **Source**: Select "GitHub Actions"
   - (Do not select "Deploy from a branch")
3. Nhấn Save

#### Bước 3: Trigger Action

Lần đầu tiên, workflow `.github/workflows/deploy.yml` sẽ **tự động chạy** khi bạn push tới `main`.

Kiểm tra:
1. Vào **Actions** tab trên GitHub
2. Tìm workflow "Deploy to GitHub Pages"
3. Chờ ✓ (thường < 1 phút)

#### Bước 4: Xác minh Deployment

Sau khi workflow hoàn tất:
- Vào **Settings** → **Pages** → tìm dòng "Your site is live at: `https://YOUR_USERNAME.github.io/TestQuestion/`"
- Mở link đó trong trình duyệt

**App sẽ sống tại:** `https://{username}.github.io/TestQuestion/`

### GitHub Actions Workflow (`deploy.yml`)

Hiện tại, file `.github/workflows/deploy.yml` làm việc sau:

```yaml
on:
  push:
    branches: [main]
  workflow_dispatch:  # allows manual trigger
```

**Khi:** Code được đẩy lên `main` hoặc workflow được trigger thủ công.

```yaml
- name: Stage site (only the app — exclude scripts/ and dev mockup)
  run: |
    mkdir _site
    cp index.html .nojekyll manifest.webmanifest sw.js _site/
    cp -r assets data _site/
```

**Làm gì:** Copy tệp cần triển khai vào thư mục `_site/` (GitHub Pages root):
- `index.html` — app shell
- `.nojekyll` — marker (ngăn GitHub Pages xử lý tệp như Jekyll)
- `assets/` — CSS, JS
- `data/` — JSON câu hỏi + hình ảnh

**Loại trừ:**
- `scripts/` — Python OCR pipeline (chỉ dùng locally)
- `*.pdf` — Tệp PDF nguồn (tài liệu)
- `redesign-preview.html` — Mockup phát triển
- `work/` — Tệp tạm (page PNGs)

Không có build step: Tệp được sao chép như-là.

### Nâng cấp Deployment

Nếu bạn thay đổi `deploy.yml`, hãy test locally trước:

```bash
# Giả lập workflow:
mkdir _site
cp index.html .nojekyll manifest.webmanifest sw.js _site/
cp -r assets data _site/

# Phục vụ:
cd _site
python -m http.server 8000
# http://localhost:8000
```

## Tái tạo dữ liệu JSON từ PDF

Các script trong `scripts/` cho phép bạn lại tạo lại tệp `data/*.json` từ các PDF gốc.

### Yêu cầu

- Python 3.8+
- Thư viện: `pypdf`, `pillow`
- Claude API access (hoặc quét OCR bằng công cụ khác)

### Cài đặt

```bash
pip install pypdf pillow
```

### Quy trình

#### 1. Trích xuất trang PDF thành PNG

```bash
python scripts/extract-pdf-pages.py
```

Từ `*.pdf` trong root, tạo PNG từng trang vào `work/{topic}/page-NN.png`.

**Đầu vào**: 
- `CÂU HỎI 5S THI TAY NGHỀ 2025.pdf`
- `CÂU HỎI ÔN TẬP ESD & Quy Trình Kiểm Soát Chất Lượng.pdf`
- `PHẦN I.pdf`

**Đầu ra**:
- `work/5s/page-01.png`, `page-02.png`, `page-03.png`
- `work/esd/page-01.png`, ..., `page-13.png`
- `work/phan-i/page-01.png`, ..., `page-17.png`

#### 2. Cắt hình ảnh ESD

```bash
python scripts/crop-figures.py
```

Cắt các hình minh hoạ từ trang ESD, lưu vào `data/images/esd-figure-NN.png`.

#### 3. OCR & Lắp ráp JSON

```bash
python scripts/assemble-questions-json.py
```

Sử dụng **Claude Vision** (hoặc công cụ khác) để OCR mỗi trang PNG:
- Phát hiện câu hỏi, phương án, đáp án đúng
- Cấu trúc hóa vào schema `questions-{topic}.json`
- Tạo ID tự động: `{topic}-{3-digit-num}`

**Đầu ra**: `data/questions-5s.json`, `data/questions-esd.json`, `data/questions-phan-i.json`

#### 4. Áp dụng sửa chữa thủ công

```bash
python scripts/apply-corrections.py
```

Tải file `corrections.json` (nếu có), áp dụng sửa chữa được xem xét bởi con người:
- Sửa chữa text câu hỏi / phương án
- Cập nhật correctKey / correctKeys
- Thêm hình ảnh
- Đánh dấu câu cần xem xét (`needsReview: true`)

#### 5. Xác thực JSON

```bash
python scripts/validate-questions-json.py
```

Kiểm tra toàn bộ 3 tệp JSON:
- Cú pháp JSON hợp lệ
- Trường bắt buộc có mặt
- ID duy nhất, định dạng `{topic}-{3-digit-num}`
- correctKey / correctKeys hợp lệ
- Đường dẫn hình ảnh tồn tại
- Liệt kê câu cần xem xét

**Đầu ra**:
```
=== 5s: 20 questions — OK ===
=== esd: 55 questions — OK ===
=== phan-i: 45 questions — OK ===

TOTAL: 120 questions across 3 files; 0 hard error(s).
```

### Chỉnh sửa bằng tay

Để sửa câu hỏi trực tiếp:

```bash
# 1. Chỉnh sửa JSON:
nano data/questions-5s.json
# (hoặc mở trong editor yêu thích)

# 2. Xác thực:
python scripts/validate-questions-json.py

# 3. Tạo lại bản gộp cho trường hợp bấm đúp index.html:
python scripts/build-data-bundle.py

# 4. Commit & push:
git add data/
git commit -m "fix: correct 5s-001 answer key"
git push
# (Workflow tự động chạy, app cập nhật trong ~1 phút)
```

### Sửa giải thích câu hỏi

Giải thích ("Vì sao đúng") và mẹo nhớ của từng câu nằm trong `data/explanations.json`, dạng `"<id>": ["<giải thích>", "<mẹo, có thể rỗng>"]`. Sau khi sửa:

```bash
python scripts/apply-explanations.py      # chép vào data/questions-*.json
python scripts/validate-questions-json.py
python scripts/build-data-bundle.py
```

Các giải thích hiện có do Claude soạn (`explanationSource: "ai"`), chỉ dựa trên câu hỏi và đáp án đúng. Nên nhờ người phụ trách đào tạo rà lại, nhất là phần Quy tắc ứng xử.

## Triển khai cục bộ (Dev)

Không cần build:

```bash
python -m http.server 8000
# hoặc: http-server . -p 8000
# hoặc: bất kỳ local server nào
```

Mở `http://localhost:8000/index.html` trong trình duyệt.

## Khắc phục sự cố Deployment

| Vấn đề | Giải pháp |
|--------|----------|
| **App hiện toàn trắng** | Kiểm tra Network tab (DevTools): có fetch error cho `assets/` hay `data/`? Nếu có, đường dẫn tệp sai (phân biệt chữ hoa/thường, `/` vs `\`) |
| **GitHub Actions fail** | Vào Actions → xem log. Lỗi phổ biến: `cp: assets: No such file or directory` → check repo structure |
| **Pages URL sai** | Xác minh branch name (`main` vs `master`) và Settings→Pages→Source |
| **Tệp cũ được cache** | Mỗi lần sửa asset: tăng `?v=` trong `index.html` **và** `V` trong `sw.js` (bộ nhớ đệm ngoại tuyến được làm mới theo số này). Khi thử: Ctrl+Shift+R, hoặc DevTools → Application → Service Workers → Unregister |
| **Safe area inset không hoạt động** | Chỉ hoạt động trên thiết bị có notch; để ngỏ (không lỗi) |

## Quyền riêng tư & Nội dung Sonova

**Chủ đề "Phần I"** chứa tài liệu nội bộ Sonova (Mã ứng xử, Sổ tay nhân viên).

### Tuỳ chọn 1: Repo Public + Private Content

Giữ repo public nhưng repo Private:
- Repo Private → chỉ những người có quyền truy cập mới thấy
- GitHub Pages có thể phục vụ `https://...` mà không login (nếu cấu hình cho phép)
- Hoặc dùng GitHub Pages → Private (yêu cầu login)

### Tuỳ chọn 2: Loại bỏ Phần I

Nếu muốn share 5S + ESD công khai:
- Xóa `data/questions-phan-i.json`
- Xóa dòng `{ key: "phan-i", ... }` từ `TOPICS` trong `quiz-app.js`
- Workflow sẽ triển khai app với 2 chủ đề (75 câu)

### Tuỳ chọn 3: Xác nhận với Sonova

Liên hệ Sonova về việc chia sẻ công khai Phần I. Nếu được phép, app có thể triển khai với đầy đủ nội dung + bản quyền / ghi chú công khai.

## Tóm tắt Quy trình Triển khai

| Bước | Lệnh | Kết quả |
|------|------|--------|
| **1. Push mã** | `git push -u origin main` | Mã trên GitHub |
| **2. Cấu hình Pages** | Settings→Pages→Source=Actions | Actions active |
| **3. Trigger** | Push hoặc Manual (Actions tab) | Workflow chạy |
| **4. Chờ** | ~1 phút | Build & deploy hoàn tất |
| **5. Kiểm tra** | Mở `https://.../TestQuestion/` | App sống |

**Tương lai**: Commit mới → push → Actions tự chạy → Pages cập nhật (0 downtime).
