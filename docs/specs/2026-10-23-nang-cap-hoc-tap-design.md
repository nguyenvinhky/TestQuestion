# Nâng cấp học tập và thao tác: Thiết kế

> Brainstorm ngày 23/10/2026 · Trạng thái: đã triển khai cả 4 phần (23/10/2026)
> Áp dụng trên giao diện "Bộ thẻ học" hiện tại (xem [design-guidelines.md](../design-guidelines.md))

## Vấn đề và mục tiêu

App đã đủ màn hình, chế độ học và hiệu ứng. Phần còn thiếu nằm ở **chất lượng học** và **cảm giác dùng trên điện thoại**:
- Khung "Ghi nhớ" chỉ lặp lại đáp án, người học không biết *vì sao* đúng.
- "Thi thử" chưa giống kỳ kiểm tra thật: không giới hạn giờ, không có mốc đạt.
- Trên điện thoại chỉ bấm được nút; chưa vuốt được thẻ, không có phản hồi bằng rung.
- Người dùng bàn phím và trình đọc màn hình gặp nhiều chỗ hở: focus, thông báo, trạng thái.

Mục tiêu: 4 nâng cấp độc lập, làm theo thứ tự **1 → 2 → 3 → 4**. Không thêm hiệu ứng trang trí.

## Phương án đã cân nhắc

Đã đưa ra 7 gợi ý. Chọn 4 gợi ý; không làm hướng dẫn lần đầu (riêng một gợi ý vuốt dùng một lần nằm trong phần 3), ôn thông minh và ảnh chia sẻ kết quả. Riêng phần 2, chọn **nâng cấp chế độ Thi thử hiện có**; không thêm chế độ thứ 4 "Thi như thật", để sheet thiết lập vẫn gọn 3 lựa chọn.

---

## Phần 1: Giải thích câu hỏi

### Nội dung
- Mỗi câu có **giải thích ngắn**: 1–2 câu nói vì sao đáp án đúng.
- Có thêm **mẹo nhớ** khi tìm được một cụm dễ nhớ; không bắt buộc.
- Dữ liệu trong `data/questions-*.json`:
  - `explanation` (chuỗi; trường này đã có và đang để trống);
  - `tip` (chuỗi, có thể rỗng; trường mới);
  - `explanationSource: "ai"` (trường mới, để sau này lọc ra rà lại).

### Nguyên tắc soạn (Claude soạn và tự duyệt, theo yêu cầu)
- Chỉ dựa trên câu hỏi, đáp án đúng có trong dữ liệu, và kiến thức chung về 5S/ESD.
- **Không** thêm số liệu, điều khoản hay chi tiết nội quy không có trong nguồn.
- **Quy tắc ứng xử** là nội quy riêng của công ty: chỉ làm rõ ý của đáp án đúng, không suy diễn.
- Viết tiếng Việt có dấu đầy đủ, câu ngắn, xưng hô trung tính.
- Soạn lần lượt 5S → ESD → Quy tắc. Sau mỗi chủ đề, tự rà từng câu:
  - khớp với `correctKey` / `correctKeys`;
  - không mâu thuẫn với đáp án;
  - không có chi tiết bịa.
- Sau đó chạy `scripts/validate-questions-json.py` và `scripts/build-data-bundle.py`.

### Giao diện
- **Khung phản hồi khi làm bài** (`feedbackPanel`, `.fb-inline`): nhãn "Ghi nhớ" đổi thành **"Vì sao đúng"** và hiện `explanation`. Nếu có `tip`, thêm một dòng **"Mẹo nhớ"** với icon bóng đèn.
- **Mặt sau thẻ lật:** đáp án đúng, rồi giải thích, rồi mẹo nhớ. Câu hỏi thu nhỏ vẫn ở cuối thẻ.
- **Sổ câu sai và Tra cứu:** khi mở đáp án thì hiện thêm giải thích. Tra cứu tìm cả trong `explanation` và `tip`.
- **Câu chưa có giải thích:** giữ nguyên cách hiện cũ (`Q.memory()` trả về đáp án đúng).

### Ngoài phạm vi
Giải thích từng đáp án sai; trích dẫn tài liệu gốc.

---

## Phần 2: Thi thử như thật

### Cấu hình
Đặt ở một chỗ trong `quiz-app.js`, có thể sửa sau:

```js
const EXAM = { topic: { count: 20, minutes: 20 }, all: { count: 40, minutes: 40 }, pass: 80 };
```

Chủ đề 5S chỉ có 20 câu, nên đề 5S luôn là đủ 20 câu.

### Sheet thiết lập
- Chọn chế độ **Thi thử** thì ẩn ô chọn số câu, thay bằng khung thông tin: **"Đề như thi thật: 20 câu · 20 phút · Đạt từ 80%"** (thi tổng hợp: 40 câu · 40 phút).
- Thi thử luôn trộn câu hỏi; công tắc "Trộn thứ tự câu hỏi" bị khoá ở trạng thái bật.
- Luyện tập và Lật thẻ giữ nguyên.

### Khi làm bài
- Thanh trên có **chip đồng hồ đếm ngược** dạng "18:42".
  - Còn ≤ 5 phút: chip chuyển màu hổ phách, kèm thông báo "Còn 5 phút".
  - Còn ≤ 1 phút: chip chuyển màu đỏ và nhấp nháy nhẹ mỗi giây (tắt khi bật giảm chuyển động).
- Bảng câu hỏi trên desktop hiện thêm "Thời gian còn lại".
- **Hết giờ:** tự nộp, không hỏi xác nhận. Sheet lật ô có tiêu đề **"Hết giờ!"**; câu chưa làm tính sai như hiện nay.
- **Lưu bài dở** (`P.run`): lưu thêm số giây còn lại. Đồng hồ **dừng** khi đóng app hoặc rời màn làm bài, và chạy tiếp khi bấm "Tiếp tục".

### Kết quả
- Có thêm nhãn **ĐẠT** (xanh) hoặc **CHƯA ĐẠT** (đỏ) so với `EXAM.pass`, kèm **thời gian đã dùng**, ví dụ "Hoàn thành trong 14:05".
- Hiện ở màn ăn mừng và màn kết quả chi tiết. Ba mức ăn mừng giữ nguyên.

### Ngoài phạm vi
Chọn đề theo tỉ lệ từng chủ đề; chống gian lận; xem lại lịch sử các lần thi.

---

## Phần 3: Vuốt thẻ và rung

### Nhận diện vuốt (chống vuốt nhầm)
- Dùng Pointer Events trên thẻ câu hỏi hoặc thẻ lật, chỉ với ngón tay hoặc bút (`pointerType` khác `mouse`).
- Chỉ tính là vuốt khi:
  - quãng kéo ngang ≥ 25% bề rộng thẻ;
  - kéo ngang nhiều hơn kéo dọc;
  - và hướng đầu tiên của cử chỉ là ngang.
- Cuộn dọc không bao giờ bị hiểu là vuốt. Không có vuốt lên/xuống.
- Trong lúc kéo, thẻ dịch theo ngón tay và nghiêng tối đa khoảng 8°. Thả ra khi chưa đủ ngưỡng thì thẻ bật về chỗ cũ. Đủ ngưỡng thì thẻ bay ra, rồi chạy hiệu ứng chuyển câu sẵn có.

### Hành vi theo chế độ

| Chế độ | Vuốt trái | Vuốt phải |
|---|---|---|
| Luyện tập | Câu tiếp, **chỉ sau khi đã trả lời** câu hiện tại | Câu trước |
| Thi thử | Câu tiếp | Câu trước |
| Lật thẻ, đã lật | **Chưa nhớ** (`Q.rate(false)`); nhãn "Chưa nhớ" màu hổ phách hiện dần theo độ kéo | **Đã nhớ** (`Q.rate(true)`); nhãn "Đã nhớ" màu xanh |
| Lật thẻ, chưa lật | Không làm gì; thẻ bật về | Không làm gì |
| Xem lại bài | Câu tiếp | Câu trước |

### Rung (Vibration API; Android, iPhone không hỗ trợ từ web)
- Đúng / Đã nhớ: `vibrate(15)`.
- Sai / Chưa nhớ: `vibrate([30, 40, 30])`.
- Đạt mốc chuỗi đúng: `vibrate([15, 30, 15, 30, 15])`.
- Thêm cài đặt **"Rung khi trả lời"** trong màn Cài đặt hiển thị, lưu ở `P.settings.haptics`, mặc định bật. Chỉ hiện trên thiết bị hỗ trợ (`"vibrate" in navigator`).
- Khi bật "Giảm hiệu ứng chuyển động": thẻ không đi theo ngón tay; vuốt đủ ngưỡng thì chuyển câu ngay.

### Gợi ý lần đầu
Ở câu thứ 2 của lượt Luyện tập đầu tiên trên thiết bị cảm ứng, hiện một lần thông báo nhỏ "Mẹo: vuốt thẻ sang trái để sang câu tiếp" (cùng kiểu với thông báo mốc chuỗi). Sau đó lưu `P.hints.swipe = true` để không hiện lại.

### Ngoài phạm vi
Kéo thẻ bằng chuột trên desktop (desktop đã có phím tắt).

---

## Phần 4: Rà soát trợ năng

| Hạng mục | Thay đổi |
|---|---|
| Sheet | Mở thì focus vào phần tử bấm được đầu tiên; giữ focus trong sheet khi bấm Tab / Shift+Tab; **Esc** đóng sheet (trừ sheet đang lật ô chấm điểm); đóng thì trả focus về nút đã mở |
| Chuyển màn | Đổi `document.title` theo màn (ví dụ "Câu 7/20 · ESD · Ôn tập", "Kết quả · ESD"); chuyển focus lên tiêu đề màn mới (`tabindex="-1"`) |
| Đáp án | Thêm chữ ẩn cho trình đọc màn hình: "đã chọn", "đáp án đúng", "bạn chọn, sai" |
| Nút trạng thái | Nút sáng/tối, công tắc, tab lọc, ô chọn số câu, thẻ chế độ có `aria-pressed` / `aria-checked` đúng trạng thái |
| Đồng hồ thi thử | Vùng `aria-live="polite"` chỉ đọc mốc "Còn 5 phút" và "Còn 1 phút", không đọc từng giây |
| Vuốt | Mọi thao tác vuốt đều có nút tương đương (đã có sẵn) |
| Tương phản | Đo mọi cặp màu chữ/nền ở cả chế độ sáng và tối, gồm `mark` tô sáng, số đếm trên tab, chip; chỉnh mọi cặp dưới 4.5:1 (chữ lớn từ 3:1) |

### Ngoài phạm vi
Điều khiển bằng giọng nói; bố cục khi phóng to trên 200%.

---

## Ràng buộc chung
- Không phá luồng hiện có: tiếp tục bài dở, sổ câu sai, ngoại tuyến, mở bằng bấm đúp file.
- Mọi hiệu ứng mới tôn trọng cả `prefers-reduced-motion` lẫn `html[data-motion="reduce"]`.
- Mỗi lần sửa asset: tăng `?v=` trong `index.html` **và** `V` trong `sw.js`.
- Các trường dữ liệu mới (`tip`, `explanationSource`, `P.settings.haptics`, `P.hints`, thời gian còn lại trong `P.run`) đều tuỳ chọn. Dữ liệu cũ thiếu các trường này vẫn chạy.

## Kế hoạch kiểm tra
1. **Phần 1:**
   - Script kiểm tra dữ liệu chạy không lỗi.
   - Đủ 110 câu có `explanation`; câu thiếu vẫn hiện như cũ.
   - Giải thích hiện ở khung phản hồi, mặt sau thẻ lật, sổ câu sai, tra cứu.
   - Tra cứu tìm được từ khoá chỉ có trong giải thích.
2. **Phần 2:**
   - Thử đề với thời gian được rút ngắn: thấy mốc 5 phút và 1 phút, hết giờ tự nộp với tiêu đề "Hết giờ!".
   - Nhãn ĐẠT / CHƯA ĐẠT đúng quanh mốc 80% (79% và 80%).
   - Tải lại trang giữa bài: đồng hồ chạy tiếp từ số giây đã lưu.
3. **Phần 3:**
   - Giả lập cảm ứng ở khổ 375px: cuộn dọc không chuyển câu; vuốt ngang dưới ngưỡng thì thẻ bật về; vuốt đủ ngưỡng thì chuyển câu.
   - Luyện tập chưa trả lời thì không vuốt sang câu được.
   - Lật thẻ: vuốt trái/phải chấm đúng Chưa nhớ/Đã nhớ.
   - Gọi `navigator.vibrate` đúng mẫu rung; công tắc tắt rung có tác dụng.
4. **Phần 4:**
   - Đi hết các luồng chỉ bằng bàn phím.
   - Kiểm tra focus khi mở/đóng sheet, Esc, tiêu đề tab trình duyệt.
   - Script đo tương phản ở cả hai chế độ.
   - **Cần người dùng thử:** NVDA trên Windows, TalkBack trên Android.
5. Console không có lỗi ở cả 4 phần.

## Câu hỏi còn mở
Không có. Thông số thi thật dùng mặc định gợi ý, và có thể sửa trong `EXAM` khi biết thông số chính thức.
