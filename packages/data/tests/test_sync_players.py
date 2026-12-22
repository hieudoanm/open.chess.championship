import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import sync_players


def source_item(index: int) -> dict:
    return {
        "fideid": str(1000 + index),
        "name": f"Player {index}",
        "country_name": "Norway" if index == 1 else "Federation",
        "flag": "no" if index == 1 else "fid",
        "age": str(20 + (index % 40)),
        "raiting": str(2900 - index),
        "rapid_raiting": str(2800 - index),
        "blitz_raiting": str(2700 - index),
        "sort_values": {
            "ratings": {
                "standard": str(2900 - index),
                "rapid": str(2800 - index),
                "blitz": str(2700 - index),
            }
        },
    }


def payload(count: int = 128) -> dict:
    return {"items": [source_item(index + 1) for index in range(count)]}


def prepare_output_root(root: Path) -> None:
    (root / "crates/chess-championship-core/data").mkdir(parents=True)
    (root / "packages/landing/src/data").mkdir(parents=True)


def run_main(arguments: list[str]) -> int:
    with patch.object(sys, "argv", ["sync_players.py", *arguments]):
        return sync_players.main()


class ConversionTests(unittest.TestCase):
    def test_number_and_integer_handle_valid_blank_and_invalid_values(self):
        self.assertEqual(sync_players.number("2804.5"), 2804.5)
        self.assertEqual(sync_players.number(2804), 2804.0)
        self.assertEqual(sync_players.number(None, 12.5), 12.5)
        self.assertEqual(sync_players.number("", 12.5), 12.5)
        self.assertEqual(sync_players.number("–", 12.5), 12.5)
        self.assertEqual(sync_players.number("bad", 12.5), 12.5)
        self.assertEqual(sync_players.integer("42"), 42)
        self.assertEqual(sync_players.integer("42.9"), 42)
        self.assertEqual(sync_players.integer(None, 7), 7)
        self.assertEqual(sync_players.integer("bad", 7), 7)

    def test_normalize_uses_nested_ratings_and_player_metadata(self):
        row = sync_players.normalize(source_item(1), 1)
        self.assertEqual(
            row,
            {
                "fideId": 1001,
                "rank": 1,
                "name": "Player 1",
                "federation": "Norway",
                "federationCode": "NO",
                "age": 21,
                "classicalRating": 2899.0,
                "rapidRating": 2799.0,
                "blitzRating": 2699.0,
                "bulletRating": 2699.0,
            },
        )

    def test_normalize_falls_back_to_top_level_and_classical_ratings(self):
        item = {
            "fideid": "123",
            "name": "Fallback Player",
            "raiting": "2700",
            "rapid_raiting": "bad",
            "blitz_raiting": None,
            "sort_values": {"ratings": {}},
        }
        row = sync_players.normalize(item, 128)
        self.assertEqual(row["classicalRating"], 2700.0)
        self.assertEqual(row["rapidRating"], 2700.0)
        self.assertEqual(row["blitzRating"], 2700.0)
        self.assertEqual(row["bulletRating"], 2700.0)
        self.assertEqual(row["federation"], "FIDE")
        self.assertEqual(row["federationCode"], "FID")

    def test_replay_url_extraction_accepts_and_rejects_save_html(self):
        html = b'<a href="https://web.archive.org/web/20261222142123/https://2700chess.com/x">replay</a>'
        self.assertEqual(
            sync_players.replay_url_from_save(html),
            "https://web.archive.org/web/20261222142123/https://2700chess.com/x",
        )
        self.assertIsNone(sync_players.replay_url_from_save(b"no replay here"))


class MainTests(unittest.TestCase):
    def test_input_file_writes_all_player_and_metadata_outputs(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            prepare_output_root(root)
            input_path = root / "input.json"
            input_path.write_text(json.dumps(payload()))
            with patch.object(sync_players, "ROOT", root):
                self.assertEqual(run_main(["--input", str(input_path)]), 0)

            document = json.loads((root / "packages/data/json/players.json").read_text())
            embedded = json.loads(
                (root / "crates/chess-championship-core/data/players.json").read_text()
            )
            landing = json.loads((root / "packages/landing/src/data/players.json").read_text())
            metadata = json.loads(
                (root / "crates/chess-championship-core/data/metadata.json").read_text()
            )
            self.assertEqual(len(document["players"]), 128)
            self.assertEqual(len(embedded), 128)
            self.assertEqual(embedded, landing)
            self.assertEqual(document["metadata"]["sourceUrl"], str(input_path))
            self.assertEqual(metadata["playerCount"], 128)

    def test_default_mode_fetches_the_frozen_wayback_capture(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            prepare_output_root(root)
            body = json.dumps(payload()).encode()
            with (
                patch.object(sync_players, "ROOT", root),
                patch.object(sync_players, "fetch", return_value=body) as fetch,
            ):
                self.assertEqual(run_main([]), 0)
            fetch.assert_called_once_with(sync_players.FROZEN_URL)
            document = json.loads((root / "packages/data/json/players.json").read_text())
            self.assertEqual(document["metadata"]["sourceUrl"], sync_players.FROZEN_URL)

    def test_live_save_discovers_replay_and_fetches_it(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            prepare_output_root(root)
            replay = "https://web.archive.org/web/20261222142123/https://example.test/players"
            save_html = f'<a href="{replay}">replay</a>'.encode()
            body = json.dumps(payload()).encode()
            with (
                patch.object(sync_players, "ROOT", root),
                patch.object(
                    sync_players,
                    "fetch_with_final_url",
                    return_value=(save_html, "https://web.archive.org/save/result"),
                ),
                patch.object(sync_players, "fetch", return_value=body) as fetch,
            ):
                self.assertEqual(run_main(["--live-save"]), 0)
            expected_replay = replay.replace("/web/20261222142123/", "/web/20261222142123id_/")
            fetch.assert_called_once_with(expected_replay)

    def test_live_save_requires_a_discoverable_replay_url(self):
        with (
            patch.object(
                sync_players,
                "fetch_with_final_url",
                return_value=(b"no replay", "https://web.archive.org/save/result"),
            ),
            self.assertRaisesRegex(RuntimeError, "could not determine Wayback replay URL"),
        ):
            run_main(["--live-save"])

    def test_rejects_incomplete_and_duplicate_player_fields(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            input_path = root / "short.json"
            input_path.write_text(json.dumps(payload(127)))
            with (
                patch.object(sync_players, "ROOT", root),
                self.assertRaisesRegex(RuntimeError, "expected at least 128"),
            ):
                run_main(["--input", str(input_path)])

            duplicate_payload = payload()
            duplicate_payload["items"][1] = dict(duplicate_payload["items"][0])
            input_path.write_text(json.dumps(duplicate_payload))
            with (
                patch.object(sync_players, "ROOT", root),
                self.assertRaisesRegex(RuntimeError, "duplicate FIDE ids"),
            ):
                run_main(["--input", str(input_path)])


if __name__ == "__main__":
    unittest.main()
