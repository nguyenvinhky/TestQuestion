"""Apply targeted, human-reviewed corrections to the quiz JSON files.

Covers two things validation surfaced that the per-page OCR could not encode:
  1. "Select all that apply" questions -> type "multiple-answer" + correctKeys[].
  2. Figure wiring: attach cropped images and clear figure-only review flags
     (incl. the false-positive figure flag on esd-042).

Edit CORRECTIONS and re-run; it is idempotent. Run after crop-figures.py.
Run: python scripts/apply-corrections.py
"""
import json
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent
DATA = BASE / "data"
FIELD_ORDER = ["id", "type", "question", "options", "correctKey", "correctKeys",
               "answer", "explanation", "images", "page", "needsReview", "reviewReason"]

# id -> field updates. correctKey:None drops the single-answer key; reviewReason:None drops it.
CORRECTIONS = {
    "esd-021": {"images": ["images/esd-021-fig1.png"], "needsReview": False, "reviewReason": None},
    "esd-037": {"images": ["images/esd-037-fig1.png"], "needsReview": False, "reviewReason": None},
    "esd-043": {"images": ["images/esd-043-fig1.png"], "needsReview": False, "reviewReason": None},
    # esd-042: figure flag was a false positive (the page-10 photo belongs to Q43/esd-043).
    "esd-042": {"needsReview": False, "reviewReason": None},
    # Multiple-answer ("Chọn tất cả các câu trả lời phù hợp").
    "esd-050": {"type": "multiple-answer", "correctKeys": ["B", "C", "D", "E"],
                "correctKey": None, "needsReview": False, "reviewReason": None},
    # esd-051: user confirmed the answer is exactly A, B, C (no D).
    "esd-051": {"type": "multiple-answer", "correctKeys": ["A", "B", "C"], "correctKey": None,
                "needsReview": False, "reviewReason": None},
    "esd-052": {"type": "multiple-answer", "correctKeys": ["B", "C"],
                "correctKey": None, "needsReview": False, "reviewReason": None},
    # Answers confirmed by user against the source scans (2026-06-20).
    "esd-008": {"correctKey": "D", "needsReview": False, "reviewReason": None},
    "esd-055": {"question": "Sàn bảo vệ ESD được đo điện trở:", "needsReview": False, "reviewReason": None},
    "phan-i-011": {"correctKey": "D", "needsReview": False, "reviewReason": None},
    # Proofread of the 8 blurry questions vs scans (answers unchanged; only OCR text cleaned).
    "5s-013": {"needsReview": False, "reviewReason": None},
    "esd-002": {"options": [
        {"key": "A", "text": "Không ảnh hưởng đến các sản phẩm trợ thính, chỉ ảnh hưởng đến các thiết bị có kích thước lớn."},
        {"key": "B", "text": "Phần vỏ của sản phẩm có thể bị phá hủy hoặc gây hư hỏng, biến dạng."},
        {"key": "C", "text": "Các linh kiện điện tử bên trong sản phẩm có thể bị hư hỏng."},
        {"key": "D", "text": "Làm cho các dây dẫn bên trong sản phẩm dễ bị đứt và chập điện."}],
        "needsReview": False, "reviewReason": None},
    "esd-005": {"options": [
        {"key": "A", "text": "Kiểm tra vòng đeo tay và dây dẫn khử tĩnh điện hàng ngày."},
        {"key": "B", "text": "Cẩn thận khi làm việc với các vật tư có dấu hiệu (nhãn) phòng chống tĩnh điện."},
        {"key": "C", "text": "Lau sạch giày trước khi vào khu vực phòng chống tĩnh điện."},
        {"key": "D", "text": "Kiểm tra giấy khử tĩnh điện hàng ngày & kiểm tra vòng đeo tay và dây dẫn khử tĩnh điện hằng ngày."}],
        "needsReview": False, "reviewReason": None},
    "phan-i-039": {"question": "Chị B đang đảm trách một công việc trong một dự án quan trọng của Công ty. Trưởng phòng của chị là người điều phối kế hoạch, hằng ngày cần biết rõ tiến độ thực hiện phần việc của chị và của nhóm.\nNhưng hôm đó sau khi hoàn tất một phần công việc, tới giờ tan sở, chị về nhà mà không báo cáo tiến độ thực hiện. Chị đã bị công ty điện thoại yêu cầu đến công ty ngay và bị trưởng phòng khiển trách. Tuy nhiên chị B vẫn âm ức thấy mình không có lỗi trong việc về nhà mà không báo cáo tiến độ thực hiện công việc.",
        "needsReview": False, "reviewReason": None},
    "phan-i-040": {"question": "Anh G được giao trách nhiệm trình bày biểu diễn cho khách hàng xem hệ thống kiểm tra sản phẩm tại nhà máy. Anh đã cho chuyển các máy móc thiết bị cần thiết tới trước.\nNgày trình diễn, trong khi chờ đợi quan khách tập trung đầy đủ, anh bắt đầu chuẩn bị. Các máy kiểm tra đều hoạt động tốt, nhưng khi định xem kết quả kiểm tra trên màn hình thì màn hình không hoạt động.\nKhách đã tập trung đầy đủ khá đông. Anh tìm đủ mọi cách chỉnh màn hình, nhưng màn hình vẫn không lên. Cuối cùng anh đành phải xin lỗi khách ra về. Sau đó anh hỏi ra mới biết màn hình đó đã hư sẵn từ lần trình diễn trước.",
        "needsReview": False, "reviewReason": None},
    "phan-i-041": {"options": [
        {"key": "A", "text": "Tại nơi làm việc, những nỗ lực và thiện chí hỗ trợ tập thể luôn được đánh giá cao và các phán đoán, hành động vị kỷ cá nhân thường bị phê phán"},
        {"key": "B", "text": "Anh T đã làm hết sức mình dù có thể ghi bàn đem lại thành công cho đội bóng"},
        {"key": "C", "text": "Đội trưởng cần sắp xếp lại vị trí của cầu thủ T để tận dụng tất cả các khả năng của cầu thủ T"},
        {"key": "D", "text": "Mỗi cá nhân có những điểm mạnh và điểm yếu và không có cá nhân nào hoàn hảo. Tuy nhiên cần chấp nhận và cải tiến."}],
        "needsReview": False, "reviewReason": None},
    "phan-i-042": {"question": "Anh E mới vào làm trong nhà máy tại công đoạn lắp ráp chi tiết. Người quản lý của E nói: \"Nhờ E lấy giúp một vật tư A và một dụng cụ B để cần thực hiện một số công việc gấp\". E không hiểu vật tư A là gì và ngại không hỏi kỹ thêm, nên chỉ lấy giúp dụng cụ B mà thôi.\nChỉ có dụng cụ B không thôi thì không thể làm được công việc. Nên người quản lý phải tự tay đi lấy, thành thử tốn đến 2 lần công.",
        "options": [
        {"key": "A", "text": "Cần hiểu biết rõ công việc đang làm và nơi làm việc"},
        {"key": "B", "text": "Khi không biết, không hiểu bất kỳ chuyện gì, phải hỏi và xác định rõ nội dung"},
        {"key": "C", "text": "Cần trao đổi với người quản lý: Khi không làm công việc liên quan thì không nên đi lấy các vật tư và dụng cụ vì dễ dẫn đến sai sót."},
        {"key": "D", "text": "Phải luôn luôn nghĩ về mục tiêu công việc cần làm"}],
        "needsReview": False, "reviewReason": None},
    "phan-i-045": {"question": "Anh A, trưởng bộ phận kho, đến đăng ký mới sinh cháu bé. Cô R thuộc bộ phận Hành chính tiếp anh: \"Mừng anh, hai cháu sinh đôi sao!\" và làm hồ sơ thủ tục.\nVì là chuyện đáng mừng, cô R kể lại chuyện sinh đôi cháu của anh A cho các bạn khác trong công ty. Thấy vậy, anh A đã chỉnh cô R: \"Đó là chuyện riêng tư của tôi mà\".",
        "options": [
        {"key": "A", "text": "Nên nhận thức rằng các thông tin biết được trong công việc không phải là những thông tin cá nhân. Khi nói chuyện với người khác như một người thứ ba, phải phân biệt rạch ròi mình đang đứng trên lập trường công hay tư."},
        {"key": "B", "text": "Trong khi làm việc cũng như tại nơi làm việc, không nên nói chuyện."},
        {"key": "C", "text": "Chỉ là chuyện đáng mừng, và không tổn hại đến ai. Mọi người có thể chia sẻ chuyện đáng mừng này."},
        {"key": "D", "text": "Phải hỏi anh A trước khi chia sẻ câu chuyện. Và có thể nói chuyện này khi hết giờ làm việc."}],
        "needsReview": False, "reviewReason": None},
}

# Spurious duplicates to drop (verified against the original scans). Guarded by a text
# signature so re-running after id re-sequencing never removes a different question.
# phan-i-028 ("Anh K ... giao giấy tờ") duplicates phan-i-027 ("anh H ... giao giấy tờ").
REMOVE = {"phan-i-028": "giao các giấy tờ"}


def reorder(q: dict) -> dict:
    ordered = {k: q[k] for k in FIELD_ORDER if k in q}
    ordered.update({k: v for k, v in q.items() if k not in ordered})
    return ordered


def apply_to_file(path: Path) -> int:
    data = json.loads(path.read_text(encoding="utf-8"))
    changed = 0
    for q in data["questions"]:
        fix = CORRECTIONS.get(q["id"])
        if not fix:
            continue
        for k, v in fix.items():
            if v is None:
                q.pop(k, None)
            else:
                q[k] = v
        if "correctKeys" in q:
            q.pop("correctKey", None)  # multiple-answer uses correctKeys only
        changed += 1

    # Drop verified duplicates (id + text signature), then re-sequence ids per topic.
    def is_dup(q):
        sig = REMOVE.get(q["id"])
        return sig is not None and sig in q.get("question", "")
    removed = [q for q in data["questions"] if is_dup(q)]
    kept = [q for q in data["questions"] if not is_dup(q)]
    prefix = data["topic"]
    for i, q in enumerate(kept, start=1):
        q["id"] = f"{prefix}-{i:03d}"
    data["questions"] = [reorder(q) for q in kept]
    data["count"] = len(kept)
    changed += len(removed)
    if removed:
        print(f"  removed {len(removed)} duplicate(s): {[q['id'] for q in removed]}; re-sequenced to {len(kept)}")
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    return changed


def main() -> int:
    total = 0
    for path in sorted(DATA.glob("questions-*.json")):
        n = apply_to_file(path)
        if n:
            print(f"{path.name}: applied {n} correction(s)")
        total += n
    print(f"DONE: {total} correction(s) applied")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
