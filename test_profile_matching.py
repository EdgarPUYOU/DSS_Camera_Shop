import unittest

from profile_matching import gap_to_fit, normalize_camera_values, profile_matching


class ProfileMatchingTests(unittest.TestCase):
    def test_normalization_respects_criterion_direction_and_constant_values(self):
        cameras = [
            {"id": "a", "values": {"price": 100, "quality": 1, "fixed": 7}},
            {"id": "b", "values": {"price": 300, "quality": 5, "fixed": 7}},
        ]
        normalized = normalize_camera_values(cameras, [
            {"id": "price", "direction": "min"},
            {"id": "quality", "direction": "max"},
            {"id": "fixed", "direction": "max"},
        ])
        self.assertEqual(normalized, [
            {"price": 5.0, "quality": 1.0, "fixed": 3.0},
            {"price": 1.0, "quality": 5.0, "fixed": 3.0},
        ])

    def test_gap_conversion_interpolates_and_penalizes_negative_gaps_more(self):
        self.assertEqual(gap_to_fit(0), 5.0)
        self.assertEqual(gap_to_fit(1), 4.5)
        self.assertEqual(gap_to_fit(2), 3.5)
        self.assertEqual(gap_to_fit(-1), 4.0)
        self.assertEqual(gap_to_fit(-2), 3.0)
        self.assertGreater(gap_to_fit(1), gap_to_fit(-1))

    def test_core_and_secondary_factors_use_configured_split(self):
        result = profile_matching(
            cameras=[
                {"id": "target", "values": {"detail": 17.5, "price": 93.75}},
                {"id": "overqualified", "values": {"detail": 20, "price": 100}},
                {"id": "budget", "values": {"detail": 10, "price": 75}},
            ],
            criteria=[
                {"id": "detail", "direction": "max"},
                {"id": "price", "direction": "min"},
            ],
            targets=[5, 3],
            weights=[0.6, 0.4],
            core_share=0.7,
        )
        target = next(row for row in result["rankings"] if row["camera"]["id"] == "target")
        self.assertAlmostEqual(target["core_score"], 4.0)
        self.assertAlmostEqual(target["secondary_score"], 4.0)
        self.assertAlmostEqual(target["score"], 4.0)
        self.assertEqual(result["core_criterion_ids"], ["detail"])
        self.assertEqual(result["secondary_criterion_ids"], ["price"])
        self.assertAlmostEqual(sum(target["contributions"].values()), target["score"])

    def test_empty_factor_group_does_not_lose_all_score_weight(self):
        result = profile_matching(
            cameras=[{"id": "a", "values": {"x": 1}}, {"id": "b", "values": {"x": 2}}],
            criteria=[{"id": "x", "direction": "max"}],
            targets=[5],
            weights=[1],
            core_share=0.6,
        )
        self.assertEqual(result["rankings"][0]["score"], 5.0)


if __name__ == "__main__":
    unittest.main()
