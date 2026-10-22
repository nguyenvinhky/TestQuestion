# Giao diện "Ấm áp, minh hoạ nhẹ": Thiết kế

> Brainstorm ngày 22/10/2026 · Trạng thái: **đã thay thế** bởi phong cách "Bộ thẻ học" (xem [design-guidelines.md](../design-guidelines.md))
> Mockup tham chiếu: [`design-warm.html`](../../design-warm.html) (mở qua `py -m http.server`, có nút Sáng/Tối ấm, đổi chủ đề, phát lại hiệu ứng)

## Vấn đề và mục tiêu

Giao diện hiện tại ("Sổ tay ôn tập": phẳng, trung tính) dễ đọc nhưng **chưa cuốn hút**: ít cảm xúc, phản hồi đúng/sai còn khô, chưa tạo cảm giác muốn quay lại ôn.

Mục tiêu: làm lại **phần hình ảnh và cảm giác** cho thân thiện, ấm áp, có điểm vui, mà **không đổi logic ôn tập** (chọn câu, chấm điểm, lưu tiến độ giữ nguyên).

## Người dùng và tiêu chí thành công

- Nhân viên ôn 5S, ESD, Quy tắc ứng xử, chủ yếu trên điện thoại, đôi khi trên máy tính. Nhiều độ tuổi, không phải ai cũng quen công nghệ.
- Thành công khi:
  - Mọi màn hình khớp mockup `design-warm.html` ở cả chế độ sáng và tối.
  - Câu hỏi và đáp án đọc thoải mái (tương phản đạt WCAG AA).
  - Trả lời xong thì có phản hồi rõ ràng, vui mắt. Hoàn thành bài thì có ăn mừng.
  - Không mất tính năng nào đang có (luyện tập, thi thử, thi tổng hợp, bảng câu hỏi, xem lại, phím tắt, mở bằng bấm đúp file).

## Hiện có và phần tái sử dụng

- **Giữ nguyên:** `assets/quiz-app.js` (state, chấm điểm, localStorage `quiz.v2`), dữ liệu `data/*.json`, `data/questions-bundle.js`, cơ chế `?v=` trong `index.html`.
- **Giữ cấu trúc, đổi markup/kiểu:** `assets/quiz-render.js` (các hàm `R.home`, `R.setup`, `R.quiz`, `R.navigator`, `R.results`, `R.loadError`), `assets/quiz-styles.css`.
- **Giữ ý tưởng:** biến CSS theo `[data-theme]` và `[data-topic]`, icon SVG nội tuyến, bố cục desktop 2 cột.

## Phương án đã chọn và các phương án đã cân nhắc

Đã dựng mockup so sánh 4 hướng (`design-concepts.html`, đã xoá sau khi chốt hướng):

1. Tươi vui, như game (kiểu Duolingo)
2. **Ấm áp, minh hoạ nhẹ (kiểu Headspace): đã chọn**
3. Hiện đại, cao cấp (nền tối, gradient)
4. Sổ tay sống động (nâng cấp bản hiện tại)

Chọn hướng 2 vì thân thiện với mọi độ tuổi, giảm cảm giác "đi thi", minh hoạ giúp nhận diện chủ đề nhanh. Lấy thêm từ các hướng khác:

- **Từ hướng 1:** khung phản hồi trượt lên và hiệu ứng ăn mừng.
- **Từ hướng 4:** rung nhẹ khi trả lời sai.
- **Không lấy:** biểu đồ tiến bộ của hướng 3.

## Nền tảng hình ảnh

### Font
- **Quicksand** (600, 700): tiêu đề, nút, nhãn, con số, chữ cái đáp án.
- **Be Vietnam Pro** (400, 500, 600): nội dung câu hỏi, đáp án, mô tả, ghi nhớ.
- Tải từ Google Fonts. Khi không có mạng thì dùng `system-ui`.

### Màu chung

| Token | Sáng | Tối ấm | Dùng cho |
|---|---|---|---|
| `--bg` | `#fbf4ea` | `#1f1a16` | Nền trang |
| `--card` | `#fffdf9` | `#2a241f` | Thẻ, sheet |
| `--sunk` | `#f5ede1` | `#332c26` | Đáp án chưa chọn, ô lõm |
| `--ink` | `#3d3529` | `#f3ebe0` | Chữ chính |
| `--t2` | `#6b604f` | `#c9bba8` | Chữ phụ (đạt AA trên `--bg`) |
| `--mute` | `#8a7f70` | `#9a8c7a` | Chỉ dùng cho chữ không quan trọng |
| `--btn` / `--on-btn` | `#3d3529` / `#fffaf2` | `#f3ebe0` / `#1f1a16` | Nút chính |
| `--ok` / `--ok-bg` | `#23704b` / `#d9f0e3` | `#7fd3a8` / `#1b3a2b` | Đúng |
| `--no` / `--no-bg` | `#a8361f` / `#ffe1d9` | `#f59a86` / `#42221c` | Sai |
| `--ring` | `#e39a4c` | `#e8a35c` | Vòng tiến độ trang chủ |
| `--sun`, `--sky`, `--hill1`, `--hill2` | `#ffd166`, `#ffe7cf`, `#a8dcc4`, `#ffc4a3` | `#e8b64a`, `#2b231d`, `#2f5446`, `#5a3a2c` | Minh hoạ đầu trang |

### Màu theo chủ đề

Mỗi chủ đề có 4 sắc độ: `--pastel` (nền), `--mid` và `--mid2` (khối minh hoạ), `--accent` (chữ, viền, trạng thái chọn).

| Chủ đề | Sáng: pastel / mid / mid2 / accent | Tối: pastel / mid / mid2 / accent |
|---|---|---|
| 5S | `#d6efe2` / `#8fcfb2` / `#b9e3cf` / `#276d4e` | `#1e3a2e` / `#3f7a60` / `#2c5a46` / `#7fd3a8` |
| ESD | `#ffe6c7` / `#f6b26b` / `#ffd3a1` / `#9a520a` | `#3d2c18` / `#a8692a` / `#6b4a24` / `#f2b066` |
| Quy tắc ứng xử | `#e4ddfa` / `#b6a6ef` / `#d3c9f7` / `#5b45c2` | `#2d2647` / `#6e5cc4` / `#463b80` / `#b3a4f5` |
| Tất cả | `#fff0c2` / `#ffd166` / `#ffe39a` / `#7a5600` | `#3a3115` / `#b38a2a` / `#6b5520` / `#f0c75e` |

- `--on-accent`: `#fff` ở chế độ sáng, `#1f1a16` ở chế độ tối.
- ESD dùng màu **mơ/hổ phách**, không dùng san hô, để không lẫn với màu "sai".
- Trạng thái "đúng" luôn có dấu ✓, nên trong chủ đề 5S (cũng màu xanh) vẫn phân biệt được.

### Hình khối
- Thẻ lớn bo góc 28–32px. Đáp án bo 22px. Nút, chip, ô chọn số câu là viên thuốc (bo tròn hoàn toàn).
- Không dùng viền. Tách lớp bằng màu nền và bóng ấm `0 10px 30px -14px rgba(120,80,30,.28)`; ở chế độ tối dùng `rgba(0,0,0,.6)`.
- Trạng thái chọn dùng viền trong `inset 0 0 0 2px var(--accent)`.

### Minh hoạ (SVG nội tuyến, màu lấy từ biến CSS)
- **Cảnh đầu trang chủ:** mặt trời và hai lớp đồi.
- **4 hình chủ đề:** `art-5s` (các khối xếp chồng), `art-esd` (tia chớp trong vòng tròn), `art-phan-i` (khiên có dấu ✓), `art-all` (hồng tâm).
- **2 nhân vật phản hồi:** `char-bulb` (bóng đèn, khi sai) và `char-sun` (mặt trời cười, khi đúng).
- **Huy chương** ở màn kết quả.
- Mã SVG lấy nguyên từ mockup và đặt vào `quiz-render.js` dưới dạng chuỗi. Không dùng file ảnh rời.

## Các màn hình

### Trang chủ
- **Cảnh đầu trang:** lời chào theo giờ ("Chào buổi sáng / chiều / tối"), câu "Mỗi ngày một chút, nhớ thật lâu", nút sáng/tối tròn.
- **Thẻ tiến độ** đè lên mép cảnh:
  - Vòng `--ring` hiện điểm cao nhất trung bình (cùng chỉ số như hiện tại).
  - Câu nhắn theo mức điểm: chưa làm → "Bắt đầu hành trình nào"; dưới 50% → "Khởi đầu tốt rồi"; 50–79% → "Bạn đã đi được hơn nửa chặng"; từ 80% → "Sắp về đích rồi".
  - Dòng phụ: "x/3 chủ đề · N câu nên xem lại".
- **Nút chính:** "Xem lại N câu chưa nhớ" (cùng hành động "ôn câu sai" như hiện tại). Ẩn khi N = 0.
- **Danh sách chủ đề** "Hôm nay ôn gì nhỉ?": thẻ nền pastel, minh hoạ ở góc phải dưới.
  - Mỗi thẻ có tên, mô tả ngắn và 5 vạch tiến độ (mỗi vạch = 20% điểm cao nhất).
  - Chip "Cao nhất X%" ở góc phải trên. Chủ đề chưa làm thì ghi "Chưa bắt đầu".
  - "Thi tổng hợp" đứng đầu, không có vạch tiến độ.

### Sheet thiết lập lượt ôn
- **Đầu sheet:** nền pastel của chủ đề, tên chủ đề lớn, mô tả, minh hoạ.
- **Nhắc ôn:** nền `--no-bg`, "Có N câu bạn chưa nhớ · Ôn ngay".
- **Số câu:** các nút viên thuốc; nút đang chọn có nền `--accent`.
- **Chế độ:** 2 thẻ "Luyện tập / Thi thử"; thẻ đang chọn có nền pastel và viền trong accent.
- **Trộn câu hỏi:** công tắc màu accent.
- **Nút bắt đầu:** "Bắt đầu thôi · N câu", số câu cập nhật khi chọn lại.

### Làm bài
- **Nền màn hình:** pastel của chủ đề pha 45% với `--bg`.
- **Thanh trên:**
  - Nút thoát tròn ở bên trái, nút số câu tròn "7/20" ở bên phải (bấm để mở bảng câu hỏi).
  - Ở giữa là chấm tiến độ: chấm xanh = đúng, đỏ = sai, viên dài = câu hiện tại.
  - Bài **trên 20 câu** thì thay chấm bằng thanh tiến độ mảnh màu accent.
- **Thẻ câu hỏi:**
  - Chip chủ đề "ESD · câu 7". Trong thi tổng hợp, chip mang màu chủ đề của câu đó.
  - Câu hỏi dùng Be Vietnam Pro 600, 18px.
  - Đáp án nền `--sunk`, có chữ cái A–D trong ô tròn.
- **Trạng thái đáp án:**
  - Chọn: nền pastel, viền trong accent.
  - Đúng: nền `--ok-bg`, ✓.
  - Sai: nền `--no-bg`, ✗, rung một nhịp.
  - Còn lại: mờ 50%.
- **Khung phản hồi trượt lên** (chỉ ở chế độ Luyện tập):
  - **Sai:** nền `--no-bg`, nhân vật bóng đèn. Tiêu đề "Không sao, cùng nhớ lại nhé", dòng "Đáp án đúng là C", ô "Ghi nhớ", nút "Tiếp tục" màu `--no`.
  - **Đúng:** nền `--ok-bg`, nhân vật mặt trời. Tiêu đề "Chính xác!". Khi đạt chuỗi 3 / 5 / 10 câu đúng thì thêm chip "Chuỗi N câu đúng". Nút "Tiếp tục" màu `--ok`.
  - Khung **không chặn thao tác**: nội dung phía trên có khoảng đệm dưới bằng chiều cao khung, nên luôn cuộn được để xem đáp án đúng.
  - **Trước khi trả lời:** thanh dưới nền `--bg` mờ gồm nút tròn ← và nút phụ "Bỏ qua" dạng viên thuốc (= `Q.next()`). Câu nhiều đáp án thì thay bằng nút chính "Kiểm tra (n)", tắt khi chưa chọn gì.
  - **Sau khi trả lời:** khung phản hồi thay cho thanh dưới; nút "Tiếp tục" = `Q.next()`, câu cuối thì ghi "Xem kết quả". Vẫn quay lại câu trước được qua bảng câu hỏi hoặc phím ←.
- **Thi thử** (chưa nộp): không có khung phản hồi. Thanh dưới gồm nút ← và "Câu tiếp" / "Nộp bài" dạng viên thuốc.
- **Xem lại bài:** phản hồi hiện tĩnh trong thẻ câu hỏi, không trượt, không hiệu ứng.
- **Câu hỏi tự luận (`open`):** nút "Hiện đáp án" mở khung nền `--ok-bg`, nội dung "Đáp án: …".

### Bảng câu hỏi
- Sheet với lưới ô bo tròn: ô xanh = đúng, đỏ = sai, pastel = đã chọn (thi thử), `--sunk` = chưa làm. Câu hiện tại có vòng accent.
- Ở chế độ thi thử có nút "Nộp bài".

### Kết quả
- Huy chương ghi % điểm, dải ruy băng màu chủ đề.
- **Tiêu đề theo điểm:** từ 90% "Xuất sắc!"; 70–89% "Làm tốt lắm!"; 50–69% "Khá ổn, cố thêm chút nữa!"; dưới 50% "Cùng ôn thêm một chút nhé".
- Câu dẫn: "Bạn đúng X/Y câu. Xem lại N câu chưa nhớ nhé."
- **3 ô số liệu:** câu đúng, chưa đúng, điểm cao nhất.
- **Danh sách "Câu chưa nhớ":** bấm vào để mở chế độ xem lại tại đúng câu đó (giữ hành vi hiện tại).
- **Nút:** "Ôn N câu chưa nhớ" (chính), "Xem lại bài" và "Làm lại" (phụ), "Về trang chủ" (dạng chữ).
- **Pháo giấy** rơi khi điểm từ 70% trở lên.

### Thông báo lỗi tải dữ liệu
Giữ nội dung hiện tại, đổi sang kiểu sheet mới.

### Desktop (từ 1000px)
- Giữ bố cục 2 cột: câu hỏi bên trái, bảng câu hỏi và phím tắt bên phải. Đáp án xếp 2 cột, có gợi ý phím.
- Khung phản hồi hiển thị **dưới thẻ câu hỏi** trong cột trái (cùng màu, nhân vật và hiệu ứng xuất hiện), không trượt phủ toàn chiều ngang.
- Trang chủ: nội dung rộng tối đa 960px, chủ đề xếp 3 cột, cảnh đầu trang trải hết chiều ngang.

## Chuyển động

| Hiệu ứng | Khi nào | Thông số |
|---|---|---|
| Khung trượt lên | Sau khi chấm một câu (Luyện tập) | `.45s cubic-bezier(.22,.9,.3,1.15)`, có nảy nhẹ |
| Rung | Đáp án sai vừa chọn | `.5s`, lệch ±6px, 1 lần |
| Bung pháo nhỏ | Trả lời đúng | 14 mảnh toả ra quanh nhân vật mặt trời, `.8s` |
| Pháo giấy rơi | Màn kết quả, điểm từ 70% | 40 mảnh, 1.8–3.4s, chạy 1 lần |
| Thẻ câu xuất hiện | Chuyển sang câu mới | Trượt lên 8px và hiện dần, `.3s` (giữ như hiện tại) |

- Màu pháo giấy: `#ffd166 #f6b26b #8fcfb2 #b6a6ef #f4867a #a8dcc4`.
- Hiệu ứng chỉ chạy khi câu **vừa được chấm**. Khi vẽ lại màn hình, xem lại bài hoặc nhảy câu thì không chạy lại.
- Với `prefers-reduced-motion: reduce`: tắt toàn bộ hiệu ứng, khung phản hồi hiện ngay tại chỗ.

## Các ràng buộc phải giữ

- **Không đổi logic** trong `quiz-app.js`. Riêng việc "vừa chấm xong" để kích hoạt hiệu ứng thì `quiz-render.js` tự nhận biết: so sánh `S.answered[q.id]` trước và sau lần vẽ.
- **Giữ phím tắt:** A–D / 1–4 chọn đáp án, Space để kiểm tra, ← → để chuyển câu, Enter để tiếp.
- **Giữ khả năng mở bằng bấm đúp file**, vẫn dùng `data/questions-bundle.js`.
- Khi đổi asset thì **tăng `?v=`** trong `index.html`.
- **Tương phản WCAG AA:** chữ thường đạt từ 4.5:1 trên nền thực tế. Chữ `--mute` không dùng cho nội dung bắt buộc phải đọc.
- **Hỗ trợ trợ năng:** vùng bấm tối thiểu 44px; `:focus-visible` dùng viền accent; khung phản hồi có `aria-live="polite"`; minh hoạ có `aria-hidden="true"`.
- Mọi màu, kể cả màu trong minh hoạ, phải lấy từ biến CSS để chế độ tối và màu chủ đề luôn khớp.

## Phạm vi thay đổi

| File | Thay đổi |
|---|---|
| `assets/quiz-styles.css` | Viết lại theo các token và thành phần ở trên |
| `assets/quiz-render.js` | Markup mới cho các màn hình, chuỗi SVG minh hoạ, khung phản hồi, hiệu ứng |
| `index.html` | Thêm Quicksand vào link Google Fonts, đổi `theme-color` sang `#fbf4ea`, tăng `?v=` |
| `docs/design-guidelines.md` | Cập nhật theo hệ thống mới (tài liệu hiện đang mô tả thiết kế cũ) |
| `design-preview.html`, `design-concepts.html` | Xoá sau khi làm xong. Giữ `design-warm.html` làm tham chiếu |

Workflow deploy chỉ copy `index.html`, `assets`, `data`, nên các file mockup không bị đưa lên web.

## Kế hoạch kiểm tra

Chạy `py -m http.server` và kiểm tra trên trình duyệt ở 375px, 768px và 1280px, mỗi kích thước ở cả chế độ sáng và tối ấm:

1. **Trang chủ** khi chưa có dữ liệu và khi đã có tiến độ: câu nhắn, vạch tiến độ và chip điểm đúng.
2. **Sheet thiết lập:** đổi số câu thì nhãn nút cập nhật; công tắc và chế độ hoạt động; "Ôn ngay" vào đúng các câu sai.
3. **Luyện tập:**
   - Trả lời sai: khung đỏ trượt lên, đáp án sai rung, đáp án đúng có ✓, vẫn cuộn được để xem đáp án.
   - Trả lời đúng: khung xanh, pháo nhỏ, chip chuỗi xuất hiện ở câu đúng thứ 3.
4. **Thi thử:** không có khung phản hồi; nộp bài thì sang màn kết quả.
5. **Thi tổng hợp:** chip đổi màu theo chủ đề của từng câu; bài trên 20 câu dùng thanh tiến độ.
6. **Kết quả:** pháo giấy chỉ khi từ 70%; bấm câu chưa nhớ thì mở xem lại tại đúng câu đó.
7. **Phím tắt** vẫn hoạt động; bật reduced motion thì không còn hiệu ứng.
8. **Mở bằng bấm đúp `index.html`:** làm bài được.
9. **Không có lỗi console.**

## Ngoài phạm vi

- Tính năng học mới: lặp lại ngắt quãng, mục tiêu mỗi ngày, chuỗi ngày, huy hiệu (đã tách thành các hạng mục riêng trong buổi brainstorm).
- Biểu đồ tiến bộ, âm thanh, rung điện thoại.
- Soạn nội dung giải thích cho câu hỏi.
- Sửa số "120 câu" ghi cứng (dữ liệu thật có 110 câu). Đây là lỗi riêng.

## Câu hỏi còn mở

Không có.
