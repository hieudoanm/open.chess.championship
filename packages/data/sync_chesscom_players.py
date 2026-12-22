#!/usr/bin/env python3
"""Synchronize the chess.com simulation field from the Published Data API.

The OpenAPI description at apis/api.chess.com.yaml is the contract input. The
script uses its server and endpoint definitions to read the public leaderboards,
select a 128-player speed-chess field, enrich it with player stats, and write
normalized JSON consumed by the Rust engine and landing application.
"""

from __future__ import annotations

import argparse
import json
import sys
import urllib.request
import zlib
from concurrent.futures import ThreadPoolExecutor
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

import yaml

ROOT = Path(__file__).resolve().parents[2]
SPEC_URL = "https://hieudoanm.github.io/api/apis/yaml/api.chess.com.yaml"
LEADERBOARDS_PATH = "/leaderboards"
STATS_PATH = "/player/{username}/stats"
PRIMARY_BOARDS = ("live_blitz", "live_bullet", "live_rapid")
FILL_BOARD = "live_blitz960"
FIELD_SIZE = 128
UINT32_MAX = 4_294_967_295


def fetch_bytes(url: str) -> bytes:
    request = urllib.request.Request(
        url,
        headers={
            "User-Agent": "open.chess.championship data sync "
            "(https://github.com/hieudoanm/open.chess.championship)"
        },
    )
    with urllib.request.urlopen(request, timeout=90) as response:
        return response.read()


def fetch_json(url: str) -> dict[str, Any]:
    return json.loads(fetch_bytes(url))


def load_spec(spec_input: Path | None, root: Path) -> dict[str, Any]:
    raw = spec_input.read_bytes() if spec_input else fetch_bytes(SPEC_URL)
    spec = yaml.safe_load(raw)
    if not isinstance(spec, dict):
        raise RuntimeError("chess.com OpenAPI YAML did not parse to an object")
    paths = spec.get("paths", {})
    for path in (LEADERBOARDS_PATH, STATS_PATH):
        if path not in paths:
            raise RuntimeError(f"chess.com OpenAPI YAML is missing {path}")
    servers = spec.get("servers") or []
    if not servers or not servers[0].get("url"):
        raise RuntimeError("chess.com OpenAPI YAML does not define an API server")

    target = root / "packages/data/apis/api.chess.com.yaml"
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(raw)
    return spec


def api_url(spec: dict[str, Any], path: str) -> str:
    return f"{spec['servers'][0]['url'].rstrip('/')}{path}"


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


def username_key(username: str) -> str:
    return username.lower()


def select_candidates(leaderboards: dict[str, Any]) -> list[dict[str, Any]]:
    candidates: dict[str, dict[str, Any]] = {}
    for board in PRIMARY_BOARDS:
        rows = leaderboards.get(board) or []
        if len(rows) < 50:
            raise RuntimeError(f"expected 50 {board} leaderboard rows, got {len(rows)}")
        for row in rows:
            key = username_key(str(row.get("username") or ""))
            if not key:
                continue
            candidate = candidates.setdefault(key, {"rows": {}})
            candidate["rows"][board] = row

    ordered = sorted(
        candidates.values(),
        key=lambda candidate: (
            -max(number(row.get("score")) for row in candidate["rows"].values()),
            str(next(iter(candidate["rows"].values())).get("username") or "").lower(),
        ),
    )
    selected = ordered[:FIELD_SIZE]

    if len(selected) < FIELD_SIZE:
        selected_keys = {
            username_key(str(next(iter(candidate["rows"].values())).get("username") or ""))
            for candidate in selected
        }
        for row in leaderboards.get(FILL_BOARD) or []:
            if len(selected) == FIELD_SIZE:
                break
            key = username_key(str(row.get("username") or ""))
            if key and key not in selected_keys:
                selected.append({"rows": {FILL_BOARD: row}})
                selected_keys.add(key)

    if len(selected) != FIELD_SIZE:
        raise RuntimeError(f"expected {FIELD_SIZE} chess.com candidates, got {len(selected)}")
    return selected


def representative_row(candidate: dict[str, Any]) -> dict[str, Any]:
    rows = candidate["rows"]
    for board in (*PRIMARY_BOARDS, FILL_BOARD):
        if board in rows:
            return rows[board]
    raise RuntimeError("candidate has no leaderboard row")


def stats_rating(stats: dict[str, Any], key: str) -> float:
    return number(stats.get(key, {}).get("last", {}).get("rating"))


def leaderboard_rating(candidate: dict[str, Any], board: str) -> float:
    return number(candidate["rows"].get(board, {}).get("score"))


def positive(values: list[float]) -> float:
    return next((value for value in values if value > 0), 0.0)


def observed_speed_ratings(
    candidate: dict[str, Any], stats: dict[str, Any]
) -> tuple[float, float, float]:
    rapid = positive(
        [stats_rating(stats, "chess_rapid"), leaderboard_rating(candidate, "live_rapid")]
    )
    blitz = positive(
        [stats_rating(stats, "chess_blitz"), leaderboard_rating(candidate, "live_blitz")]
    )
    bullet = positive(
        [stats_rating(stats, "chess_bullet"), leaderboard_rating(candidate, "live_bullet")]
    )
    return rapid, blitz, bullet


def percentile_floor(values: list[float]) -> float:
    observed = sorted(value for value in values if value > 0)
    if not observed:
        return 1_600.0
    return observed[min(len(observed) - 1, int(len(observed) * 0.10))]


def speed_rating_floors(
    observations: list[tuple[float, float, float]],
) -> dict[str, float]:
    rapid, blitz, bullet = zip(*observations, strict=True)
    return {
        "rapid": percentile_floor(list(rapid)),
        "blitz": percentile_floor(list(blitz)),
        "bullet": percentile_floor(list(bullet)),
    }


def normalize_ratings(
    candidate: dict[str, Any], stats: dict[str, Any], floors: dict[str, float]
) -> tuple[float, float, float, float]:
    observed_rapid, observed_blitz, observed_bullet = observed_speed_ratings(candidate, stats)
    rapid = observed_rapid or floors["rapid"]
    blitz = observed_blitz or floors["blitz"]
    bullet = observed_bullet or floors["bullet"]

    classical = number(stats.get("fide"))
    if classical <= 0:
        classical = max(1_800.0, rapid - 250.0)
    return classical, rapid, blitz, bullet


def stable_player_id(row: dict[str, Any]) -> int:
    player_id = integer(row.get("player_id"))
    if 0 < player_id <= UINT32_MAX:
        return player_id
    username = str(row.get("username") or "unknown")
    return zlib.crc32(username.lower().encode("utf-8")) or 1


def normalize_player(
    candidate: dict[str, Any], stats: dict[str, Any], rank: int, floors: dict[str, float]
) -> dict[str, Any]:
    row = representative_row(candidate)
    username = str(row.get("username") or "unknown")
    federation_code = str(row.get("country") or "").rstrip("/").rsplit("/", 1)[-1].upper()
    classical, rapid, blitz, bullet = normalize_ratings(candidate, stats, floors)
    return {
        "fideId": stable_player_id(row),
        "rank": rank,
        "name": str(row.get("name") or username),
        "federation": federation_code or "CHESS.COM",
        "federationCode": federation_code or "COM",
        "age": 0,
        "classicalRating": classical,
        "rapidRating": rapid,
        "blitzRating": blitz,
        "bulletRating": bullet,
        "chesscomUsername": username,
        "chesscomTitle": str(row.get("title") or ""),
    }


def fetch_player_stats(
    spec: dict[str, Any], usernames: list[str], stats_input: Path | None
) -> dict[str, dict[str, Any]]:
    if stats_input:
        return json.loads(stats_input.read_text())
    template = api_url(spec, STATS_PATH)

    def one(username: str) -> tuple[str, dict[str, Any]]:
        return username, fetch_json(template.replace("{username}", username))

    with ThreadPoolExecutor(max_workers=4) as executor:
        return dict(executor.map(one, usernames))


def write_outputs(root: Path, players: list[dict[str, Any]], metadata: dict[str, Any]) -> None:
    document = {"metadata": metadata, "players": players}
    serialized = json.dumps(players, ensure_ascii=False, indent=2) + "\n"
    document_serialized = json.dumps(document, ensure_ascii=False, indent=2) + "\n"
    metadata_serialized = json.dumps(metadata, ensure_ascii=False, indent=2) + "\n"

    (root / "packages/data/json").mkdir(parents=True, exist_ok=True)
    (root / "packages/data/json/chesscom_players.json").write_text(document_serialized)
    (root / "crates/chess-championship-core/data").mkdir(parents=True, exist_ok=True)
    (root / "crates/chess-championship-core/data/chesscom_players.json").write_text(serialized)
    (root / "crates/chess-championship-core/data/chesscom_metadata.json").write_text(
        metadata_serialized
    )
    (root / "packages/landing/src/data").mkdir(parents=True, exist_ok=True)
    (root / "packages/landing/src/data/chesscom_players.json").write_text(serialized)
    (root / "packages/landing/src/data/chesscom_metadata.json").write_text(metadata_serialized)


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--spec-input", type=Path, help="read a local OpenAPI YAML file")
    parser.add_argument("--leaderboards-input", type=Path, help="read local leaderboard JSON")
    parser.add_argument(
        "--stats-input",
        type=Path,
        help="read a local JSON object mapping usernames to stats responses",
    )
    args = parser.parse_args()

    spec = load_spec(args.spec_input, ROOT)
    if args.leaderboards_input:
        leaderboards = json.loads(args.leaderboards_input.read_text())
        leaderboards_url = str(args.leaderboards_input)
    else:
        leaderboards_url = api_url(spec, LEADERBOARDS_PATH)
        leaderboards = fetch_json(leaderboards_url)

    candidates = select_candidates(leaderboards)
    rows = [representative_row(candidate) for candidate in candidates]
    usernames = [str(row.get("username") or "unknown") for row in rows]
    stats_by_username = fetch_player_stats(spec, usernames, args.stats_input)

    inputs = []
    for candidate, username in zip(candidates, usernames, strict=True):
        stats = stats_by_username.get(username) or stats_by_username.get(username.lower()) or {}
        inputs.append((candidate, stats))
    floors = speed_rating_floors(
        [observed_speed_ratings(candidate, stats) for candidate, stats in inputs]
    )

    enriched = []
    for candidate, stats in inputs:
        enriched.append(normalize_player(candidate, stats, 0, floors))
    enriched.sort(
        key=lambda player: (
            -player["blitzRating"],
            -player["bulletRating"],
            -player["rapidRating"],
            player["name"].lower(),
        )
    )
    for index, player in enumerate(enriched, start=1):
        player["rank"] = index

    if len({player["fideId"] for player in enriched}) != FIELD_SIZE:
        raise RuntimeError("duplicate chess.com player ids in normalized data")

    metadata = {
        "source": "Chess.com Published Data API leaderboards and player stats",
        "sourceUrl": leaderboards_url,
        "specUrl": SPEC_URL,
        "snapshotDate": datetime.now(UTC).date().isoformat(),
        "playerCount": len(enriched),
    }
    write_outputs(ROOT, enriched, metadata)
    print(f"wrote {len(enriched)} chess.com players from {leaderboards_url}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
