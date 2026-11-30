import unittest

from algorithms import calculate, pairwise_weights, rank_cameras, weights_from_ratings
from gdss import calculate_group


class DecisionAlgorithmTests(unittest.TestCase):
    def test_customer_ratings_are_normalized(self):
        weights = weights_from_ratings([1, 2, 3])
        self.assertAlmostEqual(sum(weights), 1.0)
        self.assertEqual(weights, [1 / 6, 1 / 3, 1 / 2])

    def test_consistent_pairwise_matrix_has_zero_consistency_ratio(self):
        result = pairwise_weights([
            [1, 2, 4],
            [0.5, 1, 2],
            [0.25, 0.5, 1],
        ])
        self.assertAlmostEqual(result["consistency_ratio"], 0.0)

    def test_inconsistent_pairwise_matrix_exceeds_recommended_threshold(self):
        result = pairwise_weights([
            [1, 9, 1 / 9],
            [1 / 9, 1, 9],
            [9, 1 / 9, 1],
        ])
        self.assertGreaterEqual(result["consistency_ratio"], 0.10)

    def test_topsis_respects_minimizing_and_maximizing_directions(self):
        cameras = [
            {"id": "high", "values": {"x": 9}},
            {"id": "low", "values": {"x": 1}},
            {"id": "mid", "values": {"x": 5}},
        ]
        minimum = rank_cameras(cameras, [{"id": "x", "direction": "min"}], [1])
        maximum = rank_cameras(cameras, [{"id": "x", "direction": "max"}], [1])
        self.assertEqual(minimum[0]["camera"]["id"], "low")
        self.assertEqual(maximum[0]["camera"]["id"], "high")

    def test_calculate_returns_both_rankings_and_expert_cr(self):
        result = calculate({
            "cameras": [
                {"id": "a", "values": {"price": 100}},
                {"id": "b", "values": {"price": 200}},
            ],
            "criteria": [{"id": "price", "direction": "min", "rating": 5}],
            "pairwise": [[1]],
        })
        self.assertEqual(result["rankings"][0]["camera"]["id"], "a")
        self.assertAlmostEqual(result["rankings"][0]["saw"], 1.0)
        self.assertEqual(result["consistency_ratio"], 0.0)
        self.assertIn("profile_rankings", result)
        self.assertEqual(len(result["details"]["topsis"]["normalized"]), 2)
        self.assertAlmostEqual(result["details"]["ahp"]["weights"][0], 1.0)

    def test_invalid_matrix_is_rejected(self):
        with self.assertRaises(ValueError):
            pairwise_weights([[1, 2], [1]])

    def test_group_calculation_aggregates_weights_and_reports_dispersion(self):
        payload = {
            "aggregation": "arithmetic",
            "cameras": [
                {"id": "cheap", "values": {"price": 100, "video": 2}},
                {"id": "video", "values": {"price": 300, "video": 9}},
            ],
            "criteria": [
                {"id": "price", "direction": "min"},
                {"id": "video", "direction": "max"},
            ],
            "members": [
                {"id": "a", "name": "Alex", "ratings": {"price": 5, "video": 1}},
                {"id": "b", "name": "Sam", "ratings": {"price": 1, "video": 5}},
            ],
        }
        result = calculate_group(payload)
        self.assertEqual(len(result["members"]), 2)
        self.assertAlmostEqual(sum(result["collective"]["weights"]), 1.0)
        self.assertAlmostEqual(result["criterion_dispersion"][0]["range"], 4.0)
        self.assertAlmostEqual(result["criterion_dispersion"][0]["mean"], 3.0)
        self.assertIn("topsis", result["camera_dispersion"][0])
        self.assertIn("profile", result["camera_dispersion"][0])
        self.assertIn("details", result["collective"])
        self.assertEqual(len(result["aggregation_details"]), 2)

    def test_group_calculation_supports_geometric_aggregation_and_requires_two_members(self):
        payload = {
            "aggregation": "geometric",
            "cameras": [
                {"id": "a", "values": {"x": 1, "y": 2}},
                {"id": "b", "values": {"x": 2, "y": 1}},
            ],
            "criteria": [{"id": "x", "direction": "max"}, {"id": "y", "direction": "min"}],
            "members": [
                {"id": "a", "name": "Alex", "ratings": {"x": 1, "y": 5}},
                {"id": "b", "name": "Sam", "ratings": {"x": 4, "y": 1}},
            ],
        }
        result = calculate_group(payload)
        self.assertEqual(result["aggregation"], "geometric")
        self.assertAlmostEqual(result["collective"]["weights"][0], 2 / (2 + 5 ** 0.5))
        payload["members"].pop()
        with self.assertRaisesRegex(ValueError, "At least two"):
            calculate_group(payload)

    def test_group_calculation_rejects_out_of_range_ratings(self):
        payload = {
            "aggregation": "arithmetic",
            "cameras": [],
            "criteria": [{"id": "x", "direction": "max"}],
            "members": [
                {"id": "a", "name": "Alex", "ratings": {"x": 0}},
                {"id": "b", "name": "Sam", "ratings": {"x": 3}},
            ],
        }
        with self.assertRaisesRegex(ValueError, "from 1 to 5"):
            calculate_group(payload)


if __name__ == "__main__":
    unittest.main()
