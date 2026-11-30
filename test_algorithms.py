import unittest

from algorithms import calculate, pairwise_weights, rank_cameras, weights_from_ratings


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

    def test_invalid_matrix_is_rejected(self):
        with self.assertRaises(ValueError):
            pairwise_weights([[1, 2], [1]])


if __name__ == "__main__":
    unittest.main()
