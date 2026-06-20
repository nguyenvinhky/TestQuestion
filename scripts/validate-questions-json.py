"""Validate the generated quiz JSON files against the agreed schema.

Checks per file: valid JSON, required top-level fields, count matches, unique &
well-formed ids, non-empty questions, MCQ correctKey in option keys, image paths
exist on disk. Prints a per-file report and a list of questions flagged
needsReview. Exit code 1 if any hard error is found.

Run: python scripts/validate-questions-json.py
"""
import json
import re
import sys
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent
DATA = BASE / "data"
FILES = {
    "5s": DATA / "questions-5s.json",
    "esd": DATA / "questions-esd.json",
    "phan-i": DATA / "questions-phan-i.json",
}
ID_RE = re.compile(r"^[a-z0-9-]+-\d{3}$")


def validate_file(prefix: str, path: Path):
    errors, warnings, review = [], [], []
    if not path.exists():
        return [f"file missing: {path}"], warnings, review, 0

    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as e:
        return [f"invalid JSON: {e}"], warnings, review, 0

    for field in ("topic", "source", "language", "count", "questions"):
        if field not in data:
            errors.append(f"missing top-level field: {field}")
    questions = data.get("questions", [])
    if data.get("count") != len(questions):
        errors.append(f"count={data.get('count')} but {len(questions)} questions")

    seen_ids = set()
    for i, q in enumerate(questions):
        qid = q.get("id", f"<index {i}>")
        if qid in seen_ids:
            errors.append(f"{qid}: duplicate id")
        seen_ids.add(qid)
        if not ID_RE.match(str(q.get("id", ""))):
            errors.append(f"{qid}: malformed id")
        if not (q.get("question") or "").strip():
            errors.append(f"{qid}: empty question text")

        qtype = q.get("type")
        if qtype in ("multiple-choice", "multiple-answer"):
            opts = q.get("options") or []
            keys = [o.get("key") for o in opts]
            if len(opts) < 2:
                errors.append(f"{qid}: MCQ has <2 options")
            if len(keys) != len(set(keys)):
                errors.append(f"{qid}: duplicate option keys {keys}")
            if qtype == "multiple-choice":
                ck = q.get("correctKey")
                if ck is None:
                    if not q.get("needsReview"):
                        errors.append(f"{qid}: correctKey null but not flagged needsReview")
                elif ck not in keys:
                    errors.append(f"{qid}: correctKey {ck!r} not in option keys {keys}")
            else:  # multiple-answer
                cks = q.get("correctKeys")
                if not cks:
                    if not q.get("needsReview"):
                        errors.append(f"{qid}: correctKeys empty but not flagged needsReview")
                else:
                    bad = [k for k in cks if k not in keys]
                    if bad:
                        errors.append(f"{qid}: correctKeys {bad} not in option keys {keys}")
        elif qtype == "open":
            if not (q.get("answer") or "").strip() and not q.get("needsReview"):
                warnings.append(f"{qid}: open question has empty answer")
        else:
            errors.append(f"{qid}: unknown type {qtype!r}")

        for img in q.get("images", []) or []:
            if not (DATA / img).exists():
                errors.append(f"{qid}: image not found on disk: {img}")

        if q.get("needsReview"):
            review.append(f"{qid} (p{q.get('page')}): {q.get('reviewReason', '')}")

    return errors, warnings, review, len(questions)


def main() -> int:
    total_err = 0
    grand_total = 0
    for prefix, path in FILES.items():
        errors, warnings, review, n = validate_file(prefix, path)
        grand_total += n
        status = "OK" if not errors else f"{len(errors)} ERROR(S)"
        print(f"\n=== {prefix}: {n} questions — {status} ===")
        for e in errors:
            print(f"  ERROR  {e}")
        for w in warnings:
            print(f"  warn   {w}")
        if review:
            print(f"  needsReview ({len(review)}):")
            for r in review:
                print(f"    - {r}")
        total_err += len(errors)
    print(f"\nTOTAL: {grand_total} questions across {len(FILES)} files; {total_err} hard error(s).")
    return 1 if total_err else 0


if __name__ == "__main__":
    raise SystemExit(main())
