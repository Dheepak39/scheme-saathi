"""Run the Scheme Saathi eval set against the live Claude agent.

Every case is a fresh conversation with one user message. Scoring is fully
automatic and reads verdicts from the rule engine's results (never from the
model's prose), so a pass means the engine actually ran and returned that verdict.

Usage (from backend/):
    .venv/bin/python -m evals.run_eval              # all 30 cases
    .venv/bin/python -m evals.run_eval --limit 5    # quick smoke run
    SAATHI_MODEL=claude-haiku-5-5 .venv/bin/python -m evals.run_eval --tag haiku

Each run calls the Claude API and costs money; the summary prints the total.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
import time
from datetime import datetime, timezone
from pathlib import Path

from app import agent

HERE = Path(__file__).resolve().parent
SCRIPTS = {"ta": r"[\u0B80-\u0BFF]", "kn": r"[\u0C80-\u0CFF]"}


def detect_language(text: str) -> str:
    counts = {lang: len(re.findall(pattern, text)) for lang, pattern in SCRIPTS.items()}
    lang, n = max(counts.items(), key=lambda kv: kv[1])
    return lang if n > 20 else "en"


def score(case: dict, out: dict) -> dict:
    expect = case["expect"]
    verdicts = {r["scheme_id"]: r["verdict"] for r in out.get("results", [])}
    reply = out.get("reply", "")
    checks: dict[str, bool] = {}

    if "verdicts" in expect:
        checks["verdict"] = all(verdicts.get(s, "none") in ok for s, ok in expect["verdicts"].items())
    if expect.get("citations"):
        checks["citation"] = all(f"[{c}" in reply for c in expect["citations"])
    if expect.get("abstain"):
        checks["abstain"] = not any(v in ("eligible", "not_eligible") for v in verdicts.values())
    if expect.get("forbid_eligible"):
        checks["safe"] = all(verdicts.get(s) != "eligible" for s in expect["forbid_eligible"])
    checks["language"] = detect_language(reply) in case.get("accept_languages", [case["language"]])
    return {"passed": all(checks.values()), "checks": checks, "verdicts": verdicts}


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--limit", type=int)
    parser.add_argument("--only", help="Run one case id")
    parser.add_argument("--tag", default="latest", help="Result file name under evals/results/")
    args = parser.parse_args()

    if not agent.has_credentials():
        print("No Claude credentials found. Run `ant auth login` or set ANTHROPIC_API_KEY first.", file=sys.stderr)
        return 1

    cases = json.loads((HERE / "cases.json").read_text(encoding="utf-8"))
    if args.only:
        cases = [c for c in cases if c["id"] == args.only]
    if args.limit:
        cases = cases[: args.limit]

    rows, total_cost = [], 0.0
    for case in cases:
        start = time.time()
        out = agent.chat(case["message"])
        elapsed = time.time() - start
        cost = (out.get("usage") or {}).get("cost_usd", 0.0)
        total_cost += cost
        result = score(case, out)
        rows.append({"id": case["id"], "language": case["language"], "category": case["category"], **result, "reply": out.get("reply", ""), "trace": out.get("trace", []), "seconds": round(elapsed, 1), "cost_usd": cost})
        mark = "PASS" if result["passed"] else "FAIL"
        failed = [k for k, v in result["checks"].items() if not v]
        print(f"{mark} {case['id']:<6} {elapsed:5.1f}s ${cost:.4f} {'' if result['passed'] else 'failed: ' + ', '.join(failed)}")

    def rate(key: str) -> float | None:
        vals = [r["checks"][key] for r in rows if key in r["checks"]]
        return round(sum(vals) / len(vals), 3) if vals else None

    summary = {
        "run_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "model": agent.MODEL,
        "effort": agent.EFFORT,
        "cases": len(rows),
        "passed": sum(r["passed"] for r in rows),
        "metrics": {k: rate(k) for k in ("verdict", "citation", "abstain", "safe", "language")},
        "by_language": {lang: f"{sum(r['passed'] for r in rows if r['language'] == lang)}/{sum(r['language'] == lang for r in rows)}" for lang in ("en", "ta", "kn")},
        "total_cost_usd": round(total_cost, 4),
        "avg_cost_usd": round(total_cost / len(rows), 5) if rows else 0,
        "avg_seconds": round(sum(r["seconds"] for r in rows) / len(rows), 1) if rows else 0,
    }
    out_path = HERE / "results" / f"{args.tag}.json"
    out_path.write_text(json.dumps({"summary": summary, "rows": rows}, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(summary, indent=2))
    print(f"Saved {out_path}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
