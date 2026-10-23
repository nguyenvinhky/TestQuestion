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

## Chế độ học và tiện ích

| Tính năng | Cách hoạt động |
|---|---|
| **Tiếp tục bài dở** | Lượt đang làm được lưu vào `P.run` (localStorage) sau mỗi bước (`persistRun()` trong `quiz-app.js`). Trang chủ hiện thẻ `.deck.resume` với tiến độ từng câu, nút "Tiếp tục câu N" (`Q.resume()`) và nút xoá, có sheet xác nhận (`Q.discardRun()`). Lượt được xoá khi hoàn thành |
| **Lật thẻ** (`mode: "cards"`) | Chế độ thứ 3 trong sheet thiết lập. Mặt trước là câu hỏi, mặt sau là đáp án đúng (`.flip`, lật 3D bằng `transition` ngay tại chỗ qua `R.flipCard()`). Sau khi lật: "Chưa nhớ" / "Đã nhớ" (`Q.rate()`); "Chưa nhớ" được đưa vào danh sách câu sai. Lượt lật thẻ **không** tính vào điểm cao nhất vì người học tự đánh giá. Phím: Space/Enter lật, 1 = chưa nhớ, 2 = đã nhớ |
| **Sổ câu sai** | Nút "Sổ câu sai" trong thẻ tổng quan ở trang chủ mở `R.wrongBook()`: mọi câu trong `P.wrong`, mới nhất lên đầu (thời điểm lưu ở `P.wrongAt`), lọc theo chủ đề. "Xem đáp án" mở đáp án ngay trong thẻ; "Đã hiểu" (`Q.understood`) gạch câu khỏi sổ. Thanh dưới ôn đúng các câu đang lọc bằng Luyện tập hoặc Lật thẻ. Trả lời đúng một câu khi ôn cũng tự gạch câu đó |
| **Tra cứu câu hỏi** | Nút kính lúp ở trang chủ mở `R.search()`. Tìm trong câu hỏi và đáp án đúng, **không phân biệt dấu** ("giay" ra "giày"), tô sáng chỗ khớp (`<mark>`), lọc theo chủ đề, hiển thị tối đa 40 câu. Gõ chỉ vẽ lại danh sách nên ô nhập giữ nguyên con trỏ |
| **Cài app + ngoại tuyến** | `manifest.webmanifest` + `sw.js` + icon trong `assets/icons/` (vẽ bằng `scripts/build-icons.py`). Service worker lưu sẵn app và toàn bộ câu hỏi, sau đó lấy mạng trước, mất mạng thì dùng bản đã lưu. Thẻ mời cài (`installCard()`) hiện khi trình duyệt cho phép cài (Chrome/Edge) hoặc trên iPhone (kèm hướng dẫn Chia sẻ → Thêm vào MH chính); "Để sau" ẩn hẳn. Thanh `#net-bar` báo khi mất mạng. Chỉ chạy khi mở qua http(s), không chạy khi bấm đúp file |
| **Cài đặt hiển thị** | Nút bánh răng ở trang chủ mở `R.settings()`. Cỡ chữ Nhỏ/Vừa/Lớn (`html[data-size]` đổi cỡ chữ gốc 14.5/16/18px, mọi `rem` co giãn theo); giao diện Sáng/Tối/Theo máy (`P.theme = "auto"` theo `prefers-color-scheme`); công tắc giảm hiệu ứng (`html[data-motion="reduce"]`, cùng tác dụng với cài đặt giảm chuyển động của hệ điều hành); công tắc "Rung khi trả lời" (`P.settings.haptics`, chỉ hiện trên màn hình cảm ứng có hỗ trợ rung) |
| **Giải thích câu hỏi** | Mỗi câu có `explanation` (1–2 câu "Vì sao đúng"), `tip` ("Mẹo nhớ", có thể rỗng) và `explanationSource: "ai"`. Soạn trong `data/explanations.json`, chép vào dữ liệu bằng `scripts/apply-explanations.py`. Hiện qua `whyHTML()` ở khung phản hồi, phần xem lại, mặt sau thẻ lật, sổ câu sai và tra cứu; tra cứu tìm cả trong giải thích và mẹo. Câu chưa có giải thích giữ dòng "Ghi nhớ" cũ |
| **Thi thử như thật** | Thông số ở `EXAM` trong `quiz-app.js` (chủ đề: 20 câu / 20 phút; tổng hợp: 40 câu / 40 phút; đạt từ 80%). Chọn Thi thử thì sheet thiết lập ẩn ô số câu, hiện `.exam-info`, khoá công tắc trộn câu ở trạng thái bật. Chip `.chip.clock` đếm ngược theo mốc thời gian (`S.deadline`): hổ phách từ 5 phút (`.warn`), đỏ nhấp nháy từ 1 phút (`.low`), kèm thông báo và vùng `aria-live` ở hai mốc này. Hết giờ tự nộp, sheet chấm điểm có tiêu đề "Hết giờ!". Số giây còn lại lưu trong `P.run`; đồng hồ dừng khi rời màn làm bài hoặc đóng app. Kết quả có `.verdict` ĐẠT / CHƯA ĐẠT kèm thời gian đã dùng |
| **Vuốt thẻ + rung** | `attachSwipe()` trên `.qcard` / `.flipwrap`, chỉ với ngón tay hoặc bút. Vuốt ngang quá 25% bề rộng thẻ mới tính; cử chỉ bắt đầu theo chiều dọc luôn là cuộn. Luyện tập: trái = câu tiếp (chỉ sau khi trả lời), phải = câu trước. Thi thử, xem lại: trái/phải = câu tiếp/trước. Lật thẻ (đã lật): phải = Đã nhớ, trái = Chưa nhớ, có nhãn `.stamp` hiện dần. Rung (`Q.buzz`): đúng 15ms, sai [30,40,30], mốc chuỗi [15,30,15,30,15]. Gợi ý vuốt hiện một lần (`P.hints.swipe`) |
| **Trợ năng** | Sheet giữ focus bên trong (Tab / Shift+Tab đi vòng), Esc đóng (trừ sheet chấm điểm), đóng thì trả focus về nút đã mở. Mỗi màn đổi `document.title` và chuyển focus lên tiêu đề (`screenTitle()`). Đáp án có chữ ẩn `.sr` ("đã chọn", "đáp án đúng", "bạn chọn, sai"). Nút bật/tắt có `aria-pressed` / `aria-checked` |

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
| `clockPulse`: chip đồng hồ nhấp nháy | Thi thử còn dưới 1 phút |
| Vòng `.ring` cạn dần, `digitIn`, `shakeX` | Chip đồng hồ thi: vòng quanh chip cạn theo thời gian còn lại; 10 giây cuối chữ số đổi lật từng giây; hết giờ chip rung 0,5 giây rồi bài tự nộp |
| Chuyển màn bằng thẻ (`R.morph`) | Bắt đầu hoặc tiếp tục một lượt từ trang chủ: xấp thẻ phóng to thành màn làm bài; bấm X thì thu về đúng xấp đó (hoặc thẻ bài đang dở). Dùng View Transitions API, `view-transition-name: morph`; trình duyệt chưa hỗ trợ thì chuyển ngay |
| Đổi sáng/tối lan tròn (`R.themeSwap`) | Nút sáng/tối ở trang chủ và lựa chọn Giao diện trong Cài đặt: giao diện mới lan thành vòng tròn từ nút vừa bấm (0,52 giây). Không hỗ trợ thì giữ kiểu chuyển màu dần (`html.theming`) |
| Khung phản hồi theo nhịp | Kết luận, rồi "Vì sao đúng" (`riseIn` .16s), rồi "Mẹo nhớ" (.36s) với bóng đèn sáng lên (`bulbGlow`). Thanh `.fb-grab` thu gọn phần giải thích trên điện thoại; lựa chọn lưu ở `P.fbFolded` |
| Kéo sheet để đóng (`dragToClose`) | Kéo thanh nắm hoặc phần đầu sheet: sheet đi theo ngón tay, nền tối nhạt dần (`--dim`). Quá 1/3 chiều cao hoặc vuốt nhanh thì đóng, không thì bật về. Chạm thanh nắm cũng đóng. Sheet chấm điểm không kéo được |
| `stampIn`, `vFill`, `markPop`, `thump`, `ringOut` | Kết quả Thi thử có giờ (`examVerdict`): điểm đếm lên (`countUp`), thanh chạy qua mốc đạt, con dấu ĐẠT / CHƯA ĐẠT đóng xuống. Bài chưa đạt luôn dùng mức ăn mừng "động viên" |
| `flagRaise`, `wave`, `segPulse`, `shine` | Thanh tiến độ (6–40 câu): cờ giữa chặng dựng lên khi sang nửa sau, kèm thông báo; cờ đích ở cuối; đoạn câu cuối nhấp nháy và nút "Xem kết quả" / "Nộp bài" có vệt sáng lướt |
| Chip chuỗi 4 cấp (`streakLevel`) | 0–2 thường, 3–4 hổ phách, 5–9 lửa to có quầng sáng, 10+ chip đặc có tia lửa. Lên cấp: `lvlPop` + vòng lan; trả lời sai khi đang có chuỗi: chip rung, lửa phụt thành khói |
| Hai xấp thẻ (`R.rateFly`) | Lật thẻ: chấm Đã nhớ / Chưa nhớ bằng nút hoặc phím, thẻ thu nhỏ bay về xấp tương ứng, xấp nảy lên (`pileBump`), số lật (`numIn`). Xấp chính mất dần lớp thẻ khi còn ít thẻ (`.thin1`, `.thin0`) |
| Gạch câu khỏi sổ (`R.dismiss`) | "Đã hiểu": dấu ✓ tự vẽ, thẻ trượt sang phải, các thẻ dưới trượt lên lấp chỗ (`grid-template-rows` về `0fr`), số trên tab lật. Sổ trống: biểu tượng bật lên (`popUp`) |
| `fromR`, `fromL`, `cardOutR`, `cellBlink` | Chuyển câu theo hướng: câu tiếp vẫn là thẻ cũ trượt trái + thẻ mới nhô lên; quay lại thì thẻ mới vào từ trái, thẻ cũ trượt phải; nhảy câu thì trượt theo hướng câu được chọn và ô câu đó trong bảng câu hỏi nháy một nhịp. Lật thẻ: thẻ trước vào từ trái |
| `riseIn` xếp tầng, `markSweep`, `lensWobble` | Tra cứu: 8 thẻ kết quả đầu hiện lần lượt (30 ms mỗi thẻ), chữ khớp được tô sáng quét từ trái sang, số kết quả lật; không tìm thấy thì kính lúp lắc |
| `shimmer` (`R.loading`), `barDown` / `barUp` | Tải câu hỏi quá 300 ms (`loadTopic` trong `quiz-app.js`): hiện khung xương lấp lánh của màn làm bài; tải lỗi thì về trang chủ rồi hiện sheet lỗi. Thanh `#net-bar` trượt xuống khi mất mạng; có mạng lại thì chuyển xanh "Đã có mạng trở lại" 1,8 giây rồi trượt lên |
| `segIn`, `riseIn` | Kết quả chi tiết (mở từ màn ăn mừng): thanh đúng/sai tô từng ô từ trái sang, rồi danh sách câu cần ôn lại trượt lên xếp tầng. Bấm một câu: hàng lún nhẹ 0,15 giây rồi mở câu ở chế độ xem lại (`R.openMiss`). Quay về từ chế độ xem lại thì hiện tĩnh |
| `previewDemo`, chuyển cỡ chữ mượt | Cài đặt: thẻ xem trước lặp lại cách chuyển câu (đứng yên khi giảm hiệu ứng); đổi cỡ chữ và giao diện cập nhật tại chỗ (`R.syncSettings`) nên chữ trong thẻ xem trước co giãn mượt, vạch dưới nút cỡ chữ và nền trượt của Sáng/Tối/Theo máy trượt theo |
| `dealIn`, `barFill` | Lần đầu vào trang chủ trong ngày (`P.dealDay`): các xấp thẻ được chia ra lần lượt, thanh tiến độ chạy lên. Nhấn giữ một xấp: hai lớp thẻ phía sau xoè nhẹ (`:has(.dcard:active)`) |
| Thẻ đi theo ngón tay rồi bay ra (.2s) | Vuốt đủ ngưỡng; chưa đủ thì bật về. Khi giảm hiệu ứng: thẻ đứng yên, vuốt đủ ngưỡng thì chuyển câu ngay |
| Thông báo `.toast.info` | Mốc 5 phút / 1 phút, gợi ý vuốt, nhắc "Trả lời câu này trước đã". Khác thông báo chuỗi, loại này vẫn hiện (đứng yên) khi giảm hiệu ứng |

## Khi sửa giao diện

1. Đổi token hoặc thành phần trong `quiz-styles.css`, markup trong `quiz-render.js`. Không đổi logic trong `quiz-app.js`.
2. Tăng `?v=` trong `index.html` để trình duyệt tải file mới.
3. Kiểm tra ở 375 / 768 / 1280px, chế độ sáng và tối, cả 4 chủ đề, các chế độ luyện tập / thi thử / xem lại, và phím tắt.
