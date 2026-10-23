"""Copy the explanations in data/explanations.json into data/questions-*.json.

Each entry is  "<question id>": ["<explanation>", "<tip or empty>"].
Sets explanation, tip and explanationSource = "ai" on every question that has
an entry, and reports questions without one. Then re-run
scripts/validate-questions-json.py and scripts/build-data-bundle.py.

Run: python scripts/apply-explanations.py
"""
import json
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent
DATA = BASE / "data"
TOPICS = ["5s", "esd", "phan-i"]


def main() -> int:
    notes = json.loads((DATA / "explanations.json").read_text(encoding="utf-8"))
    used, missing = set(), []
    for topic in TOPICS:
        path = DATA / f"questions-{topic}.json"
        data = json.loads(path.read_text(encoding="utf-8"))
        for q in data["questions"]:
            entry = notes.get(q["id"])
            if not entry:
                missing.append(q["id"])
                continue
            q["explanation"], q["tip"] = entry[0].strip(), entry[1].strip()
            q["explanationSource"] = "ai"
            used.add(q["id"])
        path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    unknown = sorted(k for k in notes if not k.startswith("_") and k not in used)
    print(f"Applied {len(used)} explanations.")
    if missing:
        print("No explanation:", ", ".join(missing))
    if unknown:
        print("Unknown ids in explanations.json:", ", ".join(unknown))
    return 1 if unknown else 0


if __name__ == "__main__":
    raise SystemExit(main())
