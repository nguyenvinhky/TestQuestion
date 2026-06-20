# Ôn tập trắc nghiệm — Tổng quan dự án & PDR

## Mục tiêu

Xây dựng một ứng dụng web **trắc nghiệm tĩnh** (static quiz app) để ôn tập các kỳ thi kỹ năng liên quan đến 5S, ESD (phòng chống tĩnh điện & kiểm soát chất lượng) và Quy tắc ứng xử của Sonova. Ứng dụng cung cấp trải nghiệm học tập tương tác với theo dõi tiến độ, xem lại câu sai, và hỗ trợ chế độ kiểm tra/thi thử.

## Phạm vi & Tính năng chính

### Phạm vi (In Scope)
- **120 câu trắc nghiệm** được chia thành 3 chủ đề:
  - **5S** (20 câu): Sàng lọc, Sắp xếp, Sạch sẽ, Săn sóc, Sẵn sàng
  - **ESD** (55 câu): Phòng chống tĩnh điện & Quy trình kiểm soát chất lượng
  - **Quy tắc ứng xử (Phần I)** (45 câu): Sổ tay nhân viên / Mã ứng xử Sonova
- **Giao diện**: Vanilla HTML/CSS/JS (không framework, không build step)
- **Dữ liệu**: Lưu trữ JSON, không cơ sở dữ liệu
- **Triển khai**: GitHub Pages via GitHub Actions
- **Mobile-first**: Thiết kế responsive (1 cột trên mobile, 2 cột ≥640px)
- **Chế độ Dark**: Hỗ trợ sáng/tối với lưu trữ tuỳ chỉnh

### Tính năng chính
1. **Dashboard trang chủ** (aurora glass): Vòng tiến độ tổng thể, 3 thẻ chủ đề, nút "Tất cả 120 câu", đếm câu cần ôn
2. **Setup sheet**: Chọn số câu (10/20/50/Tất cả), trộn ngẫu nhiên, chế độ (Kiểm tra vs Thi thử)
3. **Quiz**: Làm bài từng câu, phản hồi tức thì (Kiểm tra) hoặc chốt sau khi nộp (Thi thử), ghi nhớ gợi ý, phím tắt A/B/C/D
4. **Điều hướng**: Sheet danh sách câu hỏi với trạng thái (✓/✗), nhảy câu
5. **Xem lại**: Vòng điểm, tỉ lệ đúng/sai, nút "Ôn câu sai"
6. **Lưu trữ**: localStorage (theme, tiến độ, câu sai) — dữ liệu lưu giữ giữa các phiên

## Đối tượng & Ngữ cảnh

**Người dùng chính**: Nhân viên Sonova chuẩn bị cho kỳ thi kỹ năng (thi tay nghề)

**Nguồn gốc dữ liệu**: 3 PDF được quét (không có lớp văn bản), OCR bằng Claude Vision, cấu trúc hóa thành JSON, đã xem xét và sửa chữa bởi con người.

**Lưu ý về quyền riêng tư**: Chủ đề "Phần I" (Quy tắc ứng xử) chứa tài liệu nội bộ Sonova. Khi triển khai công khai, cân nhắc:
- Hạn chế quyền truy cập nếu cần (ví dụ: repo Private hoặc GitHub Pages bị hạn chế)
- Hoặc xác nhận với Sonova rằng phương pháp chia sẻ này có chấp thuận

## Ràng buộc kỹ thuật

| Yêu cầu | Giải pháp |
|---------|----------|
| **Không build step** | Vanilla JS, CSS, HTML; tải trực tiếp từ trình duyệt |
| **Không framework** | Vanilla JS (namespace Q cho logic, R cho render) |
| **Không cơ sở dữ liệu** | JSON tĩnh trong `/data` |
| **Thẻ nền tảng đơn lẻ** | GitHub Pages (tĩnh) |
| **Hỗ trợ offline** | Dữ liệu đã tải, localStorage để lưu tiến độ |
| **Mobile-first** | safe-area-inset, 1 cột → 2 cột, reduced-motion |
| **Không phụ thuộc bên ngoài** | Biểu tượng SVG inline, không web font, không CDN |

## Thành công & Chấp nhận

- [x] 120 câu được xác nhận (schema hợp lệ, không lỗi JSON)
- [x] Trang chủ aurora-glass với vòng tiến độ & thẻ chủ đề
- [x] Quiz: 2 chế độ (Kiểm tra/Thi thử) hoạt động đúng
- [x] Lưu trữ localStorage duy trì qua phiên
- [x] Câu sai được theo dõi theo chủ đề gốc (5s/esd/phan-i)
- [x] Dark mode & theme toggle tích hợp
- [x] Responsive trên mobile, tablet, desktop
- [x] Triển khai GitHub Pages bằng Actions (chỉ app, không build)
- [ ] Công bố repo + đảm bảo tuân thủ quyền riêng tư Sonova

## Quyết định kiến trúc

1. **Namespace toàn cục Q & R**: Không khởi tạo module; mã dễ theo dõi + phản ứng nhanh với thay đổi DOM
2. **State machine S**: Theo dõi màn hình (`home`/`quiz`/`results`), chủ đề, chỉ mục câu, chế độ
3. **localStorage.quiz.v2**: Sơ khai dữ liệu lưu trữ với version cho nâng cấp tương lai
4. **Quiz mode `test` vs `exam`**:
   - `test`: Chấm ngay từng câu (phản hồi tức thì)
   - `exam`: Lưu câu trả lời, chỉ chấm khi nộp bài + xem lại
5. **Accent color per-topic** (5s: xanh lá; esd: cam; phan-i: tím; all: xanh dương) → `[data-topic="..."]` CSS var

## Lộ trình tiếp theo

- **Ngắn hạn**: Đẩy lên GitHub, cấu hình Settings→Pages (GitHub Actions), triển khai
- **Trung hạn**: Dọn CSS (xóa home.css cũ nếu có), cân nhắc Private repo nếu yêu cầu quyền riêng tư
- **Dài hạn**: Tính năng bổ sung (ví dụ: thống kê, chế độ học, câu hỏi theo kiểu Flashcard)
