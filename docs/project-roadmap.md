# Lộ trình dự án

**Cập nhật**: 2025-06-20

## Trạng thái hiện tại

### Tính năng chính ✓ Hoàn thành
- [x] 120 câu hỏi xác nhận (20 5S + 55 ESD + 45 Quy tắc ứng xử)
- [x] Giao diện trang chủ aurora-glass với vòng tiến độ & 4 thẻ chủ đề
- [x] Quiz 2 chế độ (Kiểm tra = chấm ngay; Thi thử = chấm khi nộp)
- [x] Điều hướng & xem lại câu sai
- [x] localStorage persistence (theme, progress, câu sai)
- [x] Dark mode toggle
- [x] Per-topic accent colors (5S=xanh, ESD=cam, Quy tắc=tím, Tất cả=xanh dương)
- [x] Keyboard shortcuts (A/B/C/D, Enter, phím mũi tên)
- [x] Responsive mobile-first
- [x] SVG icons inline (không external request)
- [x] JSON schema validation script
- [x] GitHub Actions deployment workflow
- [x] Tài liệu đầy đủ (overview, architecture, code standards, deployment)

### Kiểm soát chất lượng ✓
- [x] Tệp JSON hợp lệ (schema, id duy nhất, correctKey hợp lệ, hình ảnh tồn tại)
- [x] Không lỗi HTML/CSS/JS (syntax)
- [x] Responsive test (360px, 640px, 1024px)
- [x] Dark mode test
- [x] Keyboard navigation test
- [x] localStorage persistence test

### Triển khai ⏳ Chưa bắt đầu
- [ ] Đẩy repo lên GitHub
- [ ] Cấu hình Settings→Pages (GitHub Actions source)
- [ ] Trigger GitHub Actions workflow
- [ ] Xác minh app sống tại `https://{username}.github.io/TestQuestion/`

## Phases

### Phase 1: Triển khai & Go-live (1-2 tuần)
**Mục tiêu**: Công bố app lên GitHub Pages

**Công việc**:
- [ ] Tạo repo GitHub (Private hoặc Public — phụ thuộc quyết định quyền riêng tư)
- [ ] Đẩy mã + tài liệu
- [ ] Cấu hình GitHub Pages (Settings→Pages→Source=GitHub Actions)
- [ ] Trigger deploy workflow
- [ ] Test app trên HTTPS (cross-origin, cache busting)
- [ ] Gửi link tới stakeholders (nếu Private: share access)

**Tiêu chí chấp nhận**:
- App sống tại URL công khai
- Tất cả 120 câu tải & hiển thị đúng
- Quiz, dark mode, persistence hoạt động
- No console errors

---

### Phase 2: Tối ưu & Sạch dọn (tuần 3-4)
**Mục tiêu**: Cải thiện maintenance, dọn code cũ, tài liệu thêm nữa

**Công việc**:
- [ ] Xóa CSS cũ (nếu có file `home.css` chết hoặc redesign mockup)
- [ ] Kiểm tra & xóa tệp không dùng (`work/`, `redesign-preview.html`)
- [ ] Tối ưu hóa image (ESD figures → webp nếu cần)
- [ ] Kiểm tra tất cả links, cross-references trong tài liệu
- [ ] Cập nhật README (nếu chưa có)
- [ ] Thêm CONTRIBUTING guide (nếu muốn external contributor)

**Tiêu chí chấp nhận**:
- Repo sạch (không có tệp thừa, .gitignore chính xác)
- Tài liệu hoàn chỉnh & dễ hiểu
- Webhook commits (Prettier, ESLint) nếu cần (optional)

---

### Phase 3: Đánh giá quyền riêng tư & Compliance (tuần 4-6)
**Mục tiêu**: Kiểm tra nội dung Sonova, quyết định tuỳ chọn deployment

**Công việc**:
- [ ] Liên hệ Sonova: xác nhận "Phần I" có thể share công khai?
- [ ] Nếu **không chấp thuận**:
  - [ ] Làm repo Private
  - [ ] Hoặc xóa Phần I & triển khai 5S + ESD public (75 câu)
- [ ] Nếu **chấp thuận**: Thêm bản quyền / footer ghi chú
- [ ] GDPR / Privacy Policy (nếu cần — app không thu thập dữ liệu cá nhân)
- [ ] Terms of Use (nếu chia sẻ với bên ngoài)

**Tiêu chí chấp nhận**:
- Legal review hoàn tất
- Deployment strategy xác định (public/private/partial)
- Documentation cập nhật

---

### Phase 4: Tiếp thị & Onboarding (tuần 6+)
**Mục tiêu**: Share app & giúp người dùng sử dụng

**Công việc**:
- [ ] Tạo guide sử dụng (Vietnamese) cho end-users
- [ ] Share link + instructions tới nhân viên Sonova
- [ ] Theo dõi feedback (bug, câu hỏi, yêu cầu feature)
- [ ] Cập nhật FAQ dựa trên feedback phổ biến

**Tiêu chí chấp nhận**:
- End-user documentation ready
- Support channel (email, issue tracker) set up
- First batch users có thể onboard trong < 5 phút

---

## Lộ trình tính năng (Future Iterations)

### Short-term (Quý tiếp theo)
- **Statistcs dashboard**: Tỉ lệ chính xác theo chủ đề, xu hướng qua thời gian
- **Timed mode**: Quiz với giới hạn thời gian (tùy chọn)
- **Export results**: CSV / PDF tóm tắt tính điểm
- **Multi-language**: English translation (nếu yêu cầu)

### Medium-term (6 tháng)
- **Flashcard mode**: Xem lại nhanh, swipe to reveal
- **Spaced repetition**: Smart scheduling based on thời gian cuối cùng trả lời sai
- **Collaborative**: Leaderboard hoặc study groups (tùy chọn)
- **Mobile app**: Wrap app thành PWA (offline support)

### Long-term (9-12 tháng)
- **Adaptive difficulty**: Câu hỏi khó/dễ dựa trên performance
- **Integration**: API backend để lưu trữ tiến độ người dùng (nếu cần multidevice)
- **Analytics**: Track chất lượng câu hỏi (phần trăm answered correctly, time per question)
- **AI tutor**: Chatbot hỏi-đáp (tùy chọn, nếu có nguồn lực)

## Metrics & Success

| Metric | Target | Current |
|--------|--------|---------|
| **Uptime** | 99.9% | ✓ (GitHub Pages) |
| **Load time** | < 2 sec | ✓ (static, cached JSON) |
| **Mobile usability** | 95%+ (Google Mobile-Friendly) | ⏳ (test after deploy) |
| **Quiz completion** | 80%+ (start → results) | ⏳ (track post-launch) |
| **Error-free runs** | 100% (no JS console errors) | ✓ (local dev pass) |
| **Accessibility** | WCAG AA | ✓ (design compliant) |

## Risk & Mitigations

| Risk | Impact | Mitigation |
|------|--------|-----------|
| **Phần I content không được phép share** | Cao | Early legal check (Phase 3); có fallback: xóa hoặc Private repo |
| **Data loss** (localStorage clear) | Trung bình | User warning + export option (future) |
| **OCR errors vẫn sót** | Thấp | Validation script + human review (done); "needsReview" flag |
| **Browser compatibility** | Thấp | Vanilla JS (ES6+) phổ biến; test ≥2 browser |
| **GitHub Pages downtime** | Rất thấp | Fallback: tự host static server, hoặc Netlify |

## Ownership & Timeline

| Phase | Chủ trì | Dự kiến kết thúc |
|-------|---------|----------------|
| Phase 1: Triển khai | DevOps + Product Lead | 2 tuần |
| Phase 2: Sạch dọn | Engineering + Tech Lead | 4 tuần |
| Phase 3: Compliance | Legal + Product | 6 tuần |
| Phase 4: Tiếp thị | Product + Support | 6+ tuần |

## Theo dõi & Cập nhật

- **Hàng tuần**: Check GitHub Issues, feedback từ users
- **Hàng hai tuần**: Sprint review, update roadmap dựa trên learnings
- **Hàng tháng**: Metrics review, prioritize next phase

---

**Khởi động**: 2025-06 (bắt đầu Phase 1)  
**Cập nhật lần cuối**: 2025-06-20

Để cập nhật roadmap: Edit file này + commit + push.
