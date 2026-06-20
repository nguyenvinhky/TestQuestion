"""Split the transcription workflow's result into the 3 quiz JSON files.

Reads the workflow output JSON (passed as argv[1]), strips internal diagnostic
fields (keys starting with "_"), and writes one clean file per topic plus a
diagnostics file (needsReview list, figures to crop, source numbering) into work/.

Run: python scripts/assemble-questions-json.py <workflow-output.json>
"""
import json
import sys
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent
DATA = BASE / "data"
WORK = BASE / "work"
TOPICS = ["5s", "esd", "phan-i"]
# Final per-question field order for readability.
FIELD_ORDER = ["id", "type", "question", "options", "correctKey", "answer",
               "explanation", "images", "page", "needsReview", "reviewReason"]


def clean_question(q: dict) -> dict:
    q = {k: v for k, v in q.items() if not k.startswith("_")}
    ordered = {k: q[k] for k in FIELD_ORDER if k in q}
    ordered.update({k: v for k, v in q.items() if k not in ordered})  # keep extras
    return ordered


def main() -> int:
    if len(sys.argv) < 2:
        print("usage: python scripts/assemble-questions-json.py <workflow-output.json>", file=sys.stderr)
        return 2
    raw = json.load(open(sys.argv[1], encoding="utf-8"))
    result = raw.get("result", raw)

    DATA.mkdir(parents=True, exist_ok=True)
    WORK.mkdir(parents=True, exist_ok=True)
    diagnostics = {}

    for topic in TOPICS:
        t = result.get(topic)
        if not t:
            print(f"WARN: no data for topic {topic}", file=sys.stderr)
            continue
        questions = [clean_question(q) for q in t.get("questions", [])]
        out = {
            "topic": t.get("topic", topic),
            "source": t.get("source", ""),
            "language": t.get("language", "vi"),
            "count": len(questions),
            "questions": questions,
        }
        dest = DATA / f"questions-{topic}.json"
        dest.write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
        n_review = sum(1 for q in questions if q.get("needsReview"))
        print(f"{topic:7s} -> {dest.name}  ({len(questions)} questions, {n_review} needsReview)")

        diagnostics[topic] = {
            "sourceNumbers": t.get("_sourceNumbers", []),
            "figures": t.get("_figures", []),
            "needsReview": t.get("_needsReview", []),
        }

    diag_path = WORK / "transcription-diagnostics.json"
    diag_path.write_text(json.dumps(diagnostics, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\nDiagnostics -> {diag_path}")
    total = sum(len(result.get(t, {}).get("questions", [])) for t in TOPICS)
    print(f"TOTAL: {total} questions written to {DATA}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
