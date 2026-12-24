#!/usr/bin/env python3
"""Write js/site-lifecycle.json from GitHub main history.

Sources (no invented dates):
- createdAt: first commit on GitHub main (author date)
- updateCount: GitHub commit count on main (Link rel=last), plus optional pending commits
- lastUpdateAt: latest commit on main, or now if pending
- average: (last - first) / (count - 1)
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

REPO = "JirA44/supachess"
ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "js" / "site-lifecycle.json"


def gh_json(path: str):
    raw = subprocess.check_output(["gh", "api", path], text=True)
    return json.loads(raw)


def gh_headers(path: str) -> str:
    return subprocess.check_output(["gh", "api", "-i", path], text=True, stderr=subprocess.STDOUT)


def commit_count() -> int:
    headers = gh_headers(f"repos/{REPO}/commits?per_page=1")
    last = None
    for line in headers.splitlines():
        if line.lower().startswith("link:"):
            for part in line.split(","):
                if 'rel="last"' in part:
                    url = part.split(";")[0].strip().strip("<>")
                    last = int(url.rsplit("page=", 1)[-1])
    if last:
        return last
    commits = gh_json(f"repos/{REPO}/commits?per_page=1")
    return 1 if commits else 0


def parse_iso(value: str) -> datetime:
    return datetime.fromisoformat(value.replace("Z", "+00:00")).astimezone(timezone.utc)


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--pending", type=int, default=0, help="commits about to be published")
    args = parser.parse_args()

    count_now = commit_count()
    if count_now < 1:
        print("GitHub commit count unavailable", file=sys.stderr)
        return 1

    first = gh_json(f"repos/{REPO}/commits?per_page=1&page={count_now}")[0]
    latest = gh_json(f"repos/{REPO}/commits?per_page=1")[0]
    created = first["commit"]["author"]["date"]
    last_at = latest["commit"]["committer"]["date"]
    pending = max(0, args.pending)
    count = count_now + pending
    if pending:
        last_at = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    first_dt = parse_iso(created)
    last_dt = parse_iso(last_at)
    span_ms = max(0, int((last_dt - first_dt).total_seconds() * 1000))
    avg_ms = int(round(span_ms / (count - 1))) if count > 1 else None

    payload = {
        "site": "supachess",
        "siteUrl": "https://jira44.github.io/supachess/",
        "createdAt": created,
        "createdCommit": first["sha"],
        "createdSource": (
            "Premier commit git GitHub main "
            + first["sha"][:7]
            + " — "
            + first["commit"]["message"].splitlines()[0]
        ),
        "updateCount": count,
        "updateCountGithubNow": count_now,
        "pendingCommits": pending,
        "updateSource": (
            "Nombre de commits git sur GitHub main (historique complet, "
            + str(count_now)
            + " commits avant cette publication)."
        ),
        "lastUpdateAt": last_at,
        "lastCommit": latest["sha"] if not pending else None,
        "spanMs": span_ms,
        "averageIntervalMs": avg_ms,
        "averageMethod": (
            "Durée entre le premier et le dernier commit, divisée par (nombre de commits − 1)."
        ),
        "generatedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "noteUnknown": None,
        "repoCreatedAt": "2026-03-16T01:47:00Z",
        "repoCreatedNote": (
            "Le dépôt GitHub a été créé le 16 mars 2026, avant le premier commit conservé "
            "(12 juin 2026). La date affichée est celle du premier commit, pas une date inventée."
        ),
    }
    OUT.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(payload, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
