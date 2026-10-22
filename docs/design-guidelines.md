# Hướng dẫn thiết kế

Giao diện theo phong cách **"Bộ thẻ học"**: nền xám lạnh sáng, chữ xanh đen đậm, mỗi chủ đề có một màu nhấn rõ ràng. Điểm nhận diện là **xấp thẻ**: mỗi chủ đề là một xấp thẻ xếp chồng, và câu hỏi đang làm là thẻ trên cùng của xấp.

- Thiết kế gốc (canvas): [Ôn tập trắc nghiệm · Redesign](https://claude.ai/artifact/4cobsoyeqSmWYU3h82JQiP)
- Code: [`assets/quiz-styles.css`](../assets/quiz-styles.css) (token và thành phần), [`assets/quiz-render.js`](../assets/quiz-render.js) (markup)
- Phong cách trước đó ("Ấm áp, minh hoạ nhẹ") đã được thay thế; spec cũ để tham khảo: [specs/2026-10-22-giao-dien-am-ap-design.md](specs/2026-10-22-giao-dien-am-ap-design.md)

## Nguyên tắc

- **Token trước:** mọi màu lấy từ biến CSS. Không ghi cứng mã màu trong thành phần.
- **Hai trục ghi đè:** `[data-theme="dark"]` đổi bảng màu trung tính; `[data-topic="…"]` đổi `--accent`, `--tint`, `--tint2`, `--soft`, `--pk`. `html` mang `data-topic` khi đang làm bài, còn từng thẻ hoặc chip có thể tự mang `data-topic` riêng.
- **Gọn, không trang trí:** không minh hoạ, không gradient. Hiệu ứng lớn chỉ dành cho khoảnh khắc hoàn thành bài xuất sắc (xem "Ăn mừng khi hoàn thành"). Đúng/sai luôn có cả màu, dấu ✓/✗ và chữ, để người khó phân biệt màu vẫn nhận ra.
- **Mobile trước:** một cột rộng tối đa 680px; thanh hành động và khung phản hồi nằm ở vùng ngón cái. Từ 1000px chuyển sang bố cục 2 cột, trang chủ xếp 3 xấp thẻ một hàng.
- **Tương phản WCAG AA:** chữ thường đạt ít nhất 4.5:1. Vùng bấm tối thiểu 44px.
- **Tôn trọng `prefers-reduced-motion`:** tắt toàn bộ hiệu ứng.

## Font

**Lexend** (400, 500, 600, 700) cho toàn bộ giao diện: thiết kế để dễ đọc, hỗ trợ tiếng Việt tốt. Tải từ Google Fonts; khi không có mạng thì dùng `system-ui`.

## Màu

### Trung tính

| Token | Sáng | Tối |
|---|---|---|
| `--bg` | `#f2f4f7` | `#0b1220` |
| `--surface` | `#ffffff` | `#111a2e` |
| `--ink` | `#0f172a` | `#e6eaf2` |
| `--t2` (chữ phụ) | `#475467` | `#a6b0c3` |
| `--line` / `--line-2` | `#e4e7ec` / `#d0d5dd` | `#24304a` / `#33405c` |
| `--btn` / `--on-btn` | `#0f172a` / `#ffffff` | `#e6eaf2` / `#0b1220` |
| `--ok` / `--ok-bg` | `#067647` / `#dcfae6` | `#4ade80` / `#0f2e1f` |
| `--no` / `--no-bg` | `#b42318` / `#fee4e2` | `#f97066` / `#3b1414` |
| `--warn` / `--warn-bg` | `#93370d` / `#fef0c7` | `#fdb022` / `#3a2a0a` |

`--ok-mark` `#12b76a` và `--no-mark` `#f04438` chỉ dùng cho các vạch/đoạn tiến độ, không dùng cho chữ.

### Theo chủ đề (chế độ sáng)

| Chủ đề | `data-topic` | `--accent` | `--tint` | `--tint2` |
|---|---|---|---|---|
| ESD | `esd` | `#1d4ed8` xanh dương | `#dce6fd` | `#bfd0fb` |
| 5S | `5s` | `#0f766e` xanh ngọc | `#d2f1ec` | `#a9e3da` |
| Quy tắc ứng xử | `phan-i` | `#6d28d9` tím | `#ebe3fd` | `#d6c6fa` |
| Tất cả | `all` | `#0f172a` mực | `#e7eaf0` | `#cbd2dc` |

Giá trị cho chế độ tối xem ở đầu file `quiz-styles.css`.

## Thành phần chính

| Class | Mô tả |
|---|---|
| `.deck` | Xấp thẻ: hai mép thẻ (`::before`, `::after`, màu `--tint2` / `--tint`) ló ra phía trên phần tử bên trong. `.deck.feat` dùng màu xám đá cho "Thi tổng hợp" |
| `.dcard` | Thẻ chủ đề ở trang chủ: ô icon, tên, % cao nhất (hoặc chip "Mới"), mô tả, thanh tiến độ. `.dcard.feat` là thẻ mực cho "Thi tổng hợp" |
| `.btn` | Nút. Biến thể: `.btn-ink` (chính, màu mực), `.btn-accent` (màu chủ đề), `.btn-ghost` (phụ), `.btn-lg`, `.btn-block` |
| `.ibtn` | Nút icon vuông bo góc 44px |
| `.chip` | Nhãn nhỏ. `.chip.acc` có nền `--tint`, chữ `--accent` |
| `.sheet` | Sheet trượt từ dưới lên (thiết lập, bảng câu hỏi, lỗi), mở đầu bằng `.s-head` |
| `.opt` | Đáp án. Trạng thái: `.sel`, `.correct`, `.wrong`, `.dim` |
| `.fbs` | Khung phản hồi: trượt lên ở mobile, nằm dưới thẻ câu hỏi ở desktop. Biến thể `.ok`, `.no`, `.info` |
| `.fb-inline` | Phản hồi tĩnh trong thẻ câu hỏi, dùng ở chế độ xem lại |
| `.segs` | Thanh tiến độ chia đoạn, mỗi câu một đoạn (bài trên 40 câu dùng `.qprog` liền) |
| `.navgrid` | Lưới số câu. Trạng thái `.ok`, `.no`, `.pk`, `.cur` |

## Ăn mừng khi hoàn thành

Làm xong một lượt (Luyện tập hoặc nộp bài Thi thử), app hiện màn ăn mừng (`celebrate()` trong `quiz-render.js`) trước. Nút "Xem kết quả chi tiết" dẫn sang màn kết quả (`resultsDetail()`). Khi quay lại từ chế độ xem lại bài, app vào thẳng màn chi tiết. Mức ăn mừng tuỳ theo điểm:

| Điểm | Mức | Nội dung |
|---|---|---|
| Từ 90% | Đầy đủ | Xấp thẻ xoè quạt (`.fan`), thẻ điểm bật lên, "pháo giấy" là thẻ nhỏ màu chủ đề rơi xuống (`.confetti`). Chip "Điểm cao nhất mới" khi lập kỷ lục; 3 số liệu: câu đúng, chuỗi dài nhất (Thi thử: số câu chưa đúng), mức tăng so với kỷ lục cũ |
| 70–89% | Nhẹ | Thẻ điểm trượt lên khỏi xấp kèm dấu ✓ (`.liftcard`); thanh "Mốc xuất sắc 90%: còn N câu đúng" (`.goal`) |
| Dưới 70% | Động viên | Không hiệu ứng ăn mừng; câu sai gom thành một xấp màu hổ phách (`.deck.warn`), kèm gợi ý và nút "Ôn lại N câu sai ngay" |

"Kỷ lục mới" so với điểm cao nhất **trước** lượt này. `quiz-app.js` ghi đè điểm cao nhất ngay khi chấm xong, nên `R.quiz` lưu giá trị cũ vào `R._prevBest` lúc bắt đầu mỗi lượt.

## Chuyển động

| Hiệu ứng | Khi nào |
|---|---|
| `up`: khung phản hồi trượt lên (.3s) | Ngay sau khi chấm một câu ở chế độ Luyện tập; chỉ một lần mỗi câu (`R._fx`) |
| `cardOut` + `deckRise`: thẻ cũ nghiêng và trượt khỏi xấp, thẻ mới nhô lên (.4s) | Đi tới câu kế tiếp (nút, phím → / Enter), mọi chế độ. Quay lại hoặc nhảy câu dùng `slideIn`. Thẻ cũ là phần tử `.qcard.out` được giữ lại tạm thời rồi tự xoá |
| `ringPulse` + `keyPop` + `drawTick`: viền xanh lan một nhịp, ô chữ cái bật, ✓ tự vẽ nét | Vừa chấm đúng (`.opt.fx.pulse`); khi sai, đáp án đúng vẫn bật ✓ nhưng không lan viền |
| `shakeX`: rung 2 nhịp | Đáp án sai vừa chọn (`.opt.shake`) |
| `segFill`: đoạn tiến độ của câu tô màu từ trái sang | Vừa chấm xong câu hiện tại (`.segs i.fill`) |
| `bump`: chip "Chuỗi" nảy | Mỗi câu đúng; từ 3 câu chip chuyển màu hổ phách (`.chip.streak.hot`) |
| `toastInOut` + `flameWiggle`: thông báo trượt xuống rồi tự ẩn (2.6s) | Chuỗi đạt 3, 5, 10 và mỗi 5 câu sau đó (`R.toast()`, gắn vào `#toast-root` ngoài `#app` để không bị cắt khi chuyển câu) |
| `barGrow` + `deckRing` + `chipPop` + `numOut`/`numIn` | Về trang chủ sau lượt vừa nâng điểm cao nhất: thanh tiến độ chạy từ điểm cũ lên điểm mới, xấp thẻ sáng viền 2 nhịp, chip "+N%", số điểm trung bình đổi chỗ. Chỉ một lần (`R._homeFx`, đặt trong `R.results`) |
| `nudge` | Sheet "Nộp bài?" (`R.confirmSubmit`): ô câu chưa làm nảy 2 nhịp. Sheet này thay cho `window.confirm`; `Q.submitExam(true)` mới chấm bài |
| `flipIn` | Sau khi nộp: các ô lật lần lượt thành đúng/sai (`gradeSheet`, tổng thời gian khoảng 1 giây kể cả bài dài), rồi nút "Xem kết quả" hiện ra và dẫn sang màn ăn mừng |
| `html.theming` + `spinIn` | Đổi sáng/tối: màu chuyển dần 0,35 giây, biểu tượng xoay vào (`R.refreshTheme`) |
| `fanOut`, `popIn`, `cardFall`, `riseIn` | Màn ăn mừng mức từ 90% |
| `liftUp`, `checkIn` | Màn ăn mừng mức 70–89% |
| `slideIn`: thẻ câu hỏi xuất hiện | Chuyển sang câu mới |
| `sheetUp`: sheet trượt lên | Mở sheet thiết lập, bảng câu hỏi, lỗi |

## Khi sửa giao diện

1. Đổi token hoặc thành phần trong `quiz-styles.css`, markup trong `quiz-render.js`. Không đổi logic trong `quiz-app.js`.
2. Tăng `?v=` trong `index.html` để trình duyệt tải file mới.
3. Kiểm tra ở 375 / 768 / 1280px, chế độ sáng và tối, cả 4 chủ đề, các chế độ luyện tập / thi thử / xem lại, và phím tắt.
