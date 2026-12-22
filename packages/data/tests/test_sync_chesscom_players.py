import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import sync_chesscom_players as sync


def row(username: str, rank: int, score: int, player_id: int | None = None) -> dict:
    return {
        "player_id": player_id or (10_000 + rank),
        "username": username,
        "score": score,
        "rank": rank,
        "country": "https://api.chess.com/pub/country/US",
        "name": f"Name {username}",
        "title": "GM" if rank <= 3 else None,
    }


def board_rows(prefix: str, start: int) -> list[dict]:
    rows = [row(f"common{index}", index, 3400 - index) for index in range(1, 21)]
    rows.extend(
        row(f"{prefix}{index}", 20 + index, 3300 - index, 20_000 + start + index)
        for index in range(1, 31)
    )
    return rows


def leaderboards() -> dict:
    return {
        "live_blitz": board_rows("blitz", 100),
        "live_bullet": board_rows("bullet", 200),
        "live_rapid": board_rows("rapid", 300),
        "live_blitz960": [
            row(f"fill{index}", index, 2900 - index, 30_000 + index) for index in range(1, 51)
        ],
    }


def spec_yaml() -> str:
    return """openapi: 3.1.0
servers:
  - url: https://api.test/pub
paths:
  /leaderboards: {}
  /player/{username}/stats: {}
"""


def stats_payload() -> dict:
    stats = {}
    for username in [
        *(f"common{index}" for index in range(1, 21)),
        *(f"blitz{index}" for index in range(1, 31)),
        *(f"bullet{index}" for index in range(1, 31)),
        *(f"rapid{index}" for index in range(1, 31)),
        *(f"fill{index}" for index in range(1, 51)),
    ]:
        stats[username] = {
            "chess_rapid": {"last": {"rating": 2800}},
            "chess_blitz": {"last": {"rating": 3000}},
            "chess_bullet": {"last": {"rating": 3100}},
            "fide": 2700,
        }
    return stats


def prepare_output_root(root: Path) -> None:
    (root / "crates/chess-championship-core/data").mkdir(parents=True)
    (root / "packages/landing/src/data").mkdir(parents=True)


def run_main(arguments: list[str]) -> int:
    with patch.object(sys, "argv", ["sync_chesscom_players.py", *arguments]):
        return sync.main()


class ChesscomConversionTests(unittest.TestCase):
    def test_number_integer_and_stable_id_fallbacks(self):
        self.assertEqual(sync.number("2800"), 2800.0)
        self.assertEqual(sync.number("bad", 12.5), 12.5)
        self.assertEqual(sync.integer("42"), 42)
        self.assertEqual(sync.integer("bad", 7), 7)
        self.assertEqual(sync.stable_player_id({"player_id": 123, "username": "Player"}), 123)
        self.assertGreater(
            sync.stable_player_id({"player_id": sync.UINT32_MAX + 1, "username": "Player"}),
            0,
        )

    def test_select_candidates_uses_primary_union_then_blitz960_fill(self):
        candidates = sync.select_candidates(leaderboards())
        self.assertEqual(len(candidates), 128)
        fill_candidates = [
            candidate for candidate in candidates if "live_blitz960" in candidate["rows"]
        ]
        self.assertEqual(len(fill_candidates), 18)
        self.assertEqual(
            sync.representative_row(fill_candidates[0])["username"],
            fill_candidates[0]["rows"]["live_blitz960"]["username"],
        )

    def test_normalize_player_uses_stats_and_chesscom_identity(self):
        candidate = {"rows": {"live_blitz": row("Speedy", 1, 3400, 12345)}}
        stats = {
            "chess_rapid": {"last": {"rating": 2901}},
            "chess_blitz": {"last": {"rating": 3302}},
            "chess_bullet": {"last": {"rating": 3403}},
            "fide": 2804,
        }
        player = sync.normalize_player(
            candidate, stats, 1, {"rapid": 2400, "blitz": 2800, "bullet": 2600}
        )
        self.assertEqual(player["fideId"], 12345)
        self.assertEqual(player["name"], "Name Speedy")
        self.assertEqual(player["chesscomUsername"], "Speedy")
        self.assertEqual(player["classicalRating"], 2804.0)
        self.assertEqual(player["rapidRating"], 2901.0)
        self.assertEqual(player["blitzRating"], 3302.0)
        self.assertEqual(player["bulletRating"], 3403.0)

    def test_missing_speed_categories_use_conservative_observed_floors(self):
        candidate = {"rows": {"live_bullet": row("BulletOnly", 1, 3200, 1)}}
        floors = {"rapid": 2400.0, "blitz": 2800.0, "bullet": 2600.0}
        classical, rapid, blitz, bullet = sync.normalize_ratings(candidate, {"fide": 0}, floors)
        self.assertEqual(bullet, 3200.0)
        self.assertEqual(blitz, 2800.0)
        self.assertEqual(rapid, 2400.0)
        self.assertEqual(classical, 2150.0)

    def test_speed_rating_floors_use_the_low_decile_of_observed_ratings(self):
        observations = [(1000 + index, 2000 + index, 3000 + index) for index in range(20)]
        self.assertEqual(
            sync.speed_rating_floors(observations),
            {"rapid": 1002.0, "blitz": 2002.0, "bullet": 3002.0},
        )
        self.assertEqual(sync.percentile_floor([]), 1600.0)

    def test_spec_validation_and_api_url(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            spec_path = root / "spec.yaml"
            spec_path.write_text(spec_yaml())
            spec = sync.load_spec(spec_path, root)
            self.assertEqual(
                sync.api_url(spec, sync.LEADERBOARDS_PATH), "https://api.test/pub/leaderboards"
            )
            self.assertTrue((root / "packages/data/apis/api.chess.com.yaml").exists())

        with tempfile.TemporaryDirectory() as directory:
            bad_path = Path(directory) / "bad.yaml"
            bad_path.write_text("openapi: 3.1.0\npaths: {}\n")
            with self.assertRaisesRegex(RuntimeError, "missing /leaderboards"):
                sync.load_spec(bad_path, Path(directory))


class ChesscomMainTests(unittest.TestCase):
    def test_local_inputs_write_all_chesscom_outputs(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            prepare_output_root(root)
            spec_path = root / "spec.yaml"
            leaderboards_path = root / "leaderboards.json"
            stats_path = root / "stats.json"
            spec_path.write_text(spec_yaml())
            leaderboards_path.write_text(json.dumps(leaderboards()))
            stats_path.write_text(json.dumps(stats_payload()))

            with patch.object(sync, "ROOT", root):
                self.assertEqual(
                    run_main(
                        [
                            "--spec-input",
                            str(spec_path),
                            "--leaderboards-input",
                            str(leaderboards_path),
                            "--stats-input",
                            str(stats_path),
                        ]
                    ),
                    0,
                )

            document = json.loads((root / "packages/data/json/chesscom_players.json").read_text())
            embedded = json.loads(
                (root / "crates/chess-championship-core/data/chesscom_players.json").read_text()
            )
            landing = json.loads(
                (root / "packages/landing/src/data/chesscom_players.json").read_text()
            )
            metadata = json.loads(
                (root / "crates/chess-championship-core/data/chesscom_metadata.json").read_text()
            )
            self.assertEqual(len(document["players"]), 128)
            self.assertEqual(len(embedded), 128)
            self.assertEqual(embedded, landing)
            self.assertEqual(metadata["playerCount"], 128)
            self.assertEqual(metadata["sourceUrl"], str(leaderboards_path))
            self.assertEqual(len({player["fideId"] for player in embedded}), 128)
            self.assertEqual([player["rank"] for player in embedded], list(range(1, 129)))
            self.assertTrue((root / "packages/data/apis/api.chess.com.yaml").exists())

    def test_rejects_incomplete_leaderboards(self):
        incomplete = leaderboards()
        incomplete["live_blitz"] = incomplete["live_blitz"][:49]
        with self.assertRaisesRegex(RuntimeError, "expected 50 live_blitz"):
            sync.select_candidates(incomplete)


if __name__ == "__main__":
    unittest.main()
