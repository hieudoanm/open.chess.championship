#!/usr/bin/env python3
"""Synchronize the top 128 open chess players from 2700chess.com.

The source endpoint is the same JSON endpoint used by the 2700chess ratings
page. The default input is the replay of the 22 December 2026 capture so local
builds are reproducible; pass --live-save to ask the Wayback Machine to capture
the current endpoint before extracting it.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
import urllib.request
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
ENDPOINT = (
    "https://2700chess.com/next/main-table-men"
    "?sort=standard&per-page=250&page=1&format=standard&top=250&window=250"
)
FROZEN_CAPTURE = "20261222142123"
FROZEN_URL = f"https://web.archive.org/web/{FROZEN_CAPTURE}id_/{ENDPOINT}"
SAVE_URL = f"https://web.archive.org/save/{ENDPOINT}"


def fetch_with_final_url(url: str) -> tuple[bytes, str]:
    request = urllib.request.Request(
        url,
        headers={"User-Agent": "Mozilla/5.0 open.chess.championship data sync"},
    )
    with urllib.request.urlopen(request, timeout=90) as response:
        return response.read(), response.geturl()


def fetch(url: str) -> bytes:
    return fetch_with_final_url(url)[0]


def replay_url_from_save(html: bytes) -> str | None:
    # The save response is small HTML containing the canonical replay URL in
    # several forms. Prefer the location embedded in the page if present.
    text = html.decode("utf-8", errors="ignore")
    marker = "https://web.archive.org/web/"
    position = text.find(marker)
    if position < 0:
        return None
    end = min(
        (
            position2
            for position2 in (
                text.find('"', position),
                text.find("'", position),
                text.find("<", position),
            )
            if position2 >= 0
        ),
        default=len(text),
    )
    return text[position:end].replace("/web/", "/web/", 1)


def number(value: Any, fallback: float = 0.0) -> float:
    try:
        if value in (None, "", "–"):
            return fallback
        return float(value)
    except (TypeError, ValueError):
        return fallback


def integer(value: Any, fallback: int = 0) -> int:
    try:
        if value in (None, "", "–"):
            return fallback
        return int(float(value))
    except (TypeError, ValueError):
        return fallback


def normalize(item: dict[str, Any], rank: int) -> dict[str, Any]:
    ratings = item.get("sort_values", {}).get("ratings", {})
    classical = number(ratings.get("standard"), number(item.get("raiting")))
    rapid = number(ratings.get("rapid"), number(item.get("rapid_raiting"), classical))
    blitz = number(ratings.get("blitz"), number(item.get("blitz_raiting"), classical))
    federation_code = str(item.get("flag") or "").upper()
    return {
        "fideId": integer(item.get("fideid")),
        "rank": rank,
        "name": str(item.get("name") or "Unknown"),
        "federation": str(item.get("country_name") or federation_code or "FIDE"),
        "federationCode": federation_code or "FID",
        "age": integer(item.get("age")),
        "classicalRating": classical,
        "rapidRating": rapid,
        "blitzRating": blitz,
        "bulletRating": blitz,
    }


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--input", type=Path, help="read a previously downloaded endpoint JSON file"
    )
    parser.add_argument(
        "--live-save",
        action="store_true",
        help="capture the current endpoint through the Wayback Machine",
    )
    args = parser.parse_args()

    if args.input:
        payload = json.loads(args.input.read_text())
        source_url = str(args.input)
    else:
        if args.live_save:
            saved, final_url = fetch_with_final_url(SAVE_URL)
            replay = final_url if "/web/" in final_url else replay_url_from_save(saved)
            if replay is None:
                raise RuntimeError("could not determine Wayback replay URL; use --input instead")
            if "id_/" not in replay:
                replay = re.sub(r"(/web/\d+)/", r"\1id_/", replay, count=1)
            payload = json.loads(fetch(replay))
            source_url = replay
        else:
            payload = json.loads(fetch(FROZEN_URL))
            source_url = FROZEN_URL

    items = payload.get("items", payload if isinstance(payload, list) else [])
    players = [normalize(item, index + 1) for index, item in enumerate(items[:128])]
    if len(players) != 128:
        raise RuntimeError(f"expected at least 128 source rows, got {len(players)}")
    if len({player["fideId"] for player in players}) != 128:
        raise RuntimeError("duplicate FIDE ids in normalized player data")

    document = {
        "metadata": {
            "source": "2700chess.com live ratings endpoint",
            "sourceUrl": source_url,
            "snapshotDate": "2026-12-22",
            "playerCount": len(players),
        },
        "players": players,
    }
    serialized = json.dumps(players, ensure_ascii=False, indent=2) + "\n"
    document_serialized = json.dumps(document, ensure_ascii=False, indent=2) + "\n"
    (ROOT / "packages/data/json").mkdir(parents=True, exist_ok=True)
    (ROOT / "packages/data/json/players.json").write_text(document_serialized)
    (ROOT / "crates/chess-championship-core/data/players.json").write_text(serialized)
    (ROOT / "crates/chess-championship-core/data/metadata.json").write_text(
        json.dumps(document["metadata"], ensure_ascii=False, indent=2) + "\n"
    )
    (ROOT / "packages/landing/src/data/players.json").write_text(serialized)
    (ROOT / "packages/landing/src/data/metadata.json").write_text(
        json.dumps(document["metadata"], ensure_ascii=False, indent=2) + "\n"
    )
    print(f"wrote {len(players)} players from {source_url}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
