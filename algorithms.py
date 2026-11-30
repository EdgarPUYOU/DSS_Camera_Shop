"""Decision-scoring algorithms used by the Focus camera recommender."""

from __future__ import annotations

import math
from typing import Any

from profile_matching import profile_matching


RANDOM_INDEX = {
    1: 0.0,
    2: 0.0,
    3: 0.58,
    4: 0.90,
    5: 1.12,
    6: 1.24,
    7: 1.32,
    8: 1.41,
    9: 1.45,
}


def weights_from_ratings(ratings: list[float]) -> list[float]:
    """Normalize 1–5 customer ratings into AHP-style criterion weights."""
    if not ratings:
        return []
    if any(not math.isfinite(value) or value < 1 or value > 5 for value in ratings):
        raise ValueError("Criterion ratings must be finite values from 1 to 5.")
    total = sum(ratings)
    return [rating / total for rating in ratings]


def pairwise_weights(matrix: list[list[float]]) -> dict[str, Any]:
    """Estimate AHP priorities with geometric means and calculate Saaty CR."""
    size = len(matrix)
    if any(len(row) != size for row in matrix):
        raise ValueError("The pairwise comparison matrix must be square.")
    try:
        matrix = [[float(value) for value in row] for row in matrix]
    except (TypeError, ValueError) as error:
        raise ValueError("Pairwise comparisons must be numeric.") from error
    if any(not math.isfinite(value) or value <= 0 for row in matrix for value in row):
        raise ValueError("Pairwise comparisons must be positive finite values.")
    if not size:
        return {"weights": [], "consistency_ratio": 0.0, "lambda_max": 0.0}

    geometric_means = [
        math.exp(sum(math.log(value) for value in row) / size)
        for row in matrix
    ]
    total = sum(geometric_means)
    weights = [value / total for value in geometric_means]
    lambda_max = sum(
        sum(value * weights[column] for column, value in enumerate(row)) / weights[index]
        for index, row in enumerate(matrix)
    ) / size
    consistency_index = (lambda_max - size) / (size - 1) if size > 1 else 0.0
    random_index = RANDOM_INDEX.get(size, 1.49)
    consistency_ratio = consistency_index / random_index if random_index else 0.0
    return {
        "weights": weights,
        "consistency_ratio": max(0.0, consistency_ratio),
        "lambda_max": lambda_max,
    }


def rank_cameras(
    cameras: list[dict[str, Any]],
    criteria: list[dict[str, Any]],
    weights: list[float],
) -> list[dict[str, Any]]:
    """Return vector-normalized TOPSIS and min-max SAW scores per camera."""
    if len(criteria) != len(weights):
        raise ValueError("There must be one criterion weight per criterion.")
    if any(not math.isfinite(weight) or weight < 0 for weight in weights):
        raise ValueError("Criterion weights must be finite and non-negative.")
    if cameras and not criteria:
        return [{
            "camera": camera,
            "topsis": 0.5,
            "saw": 0.5,
            "normalized": {},
            "weighted": {},
            "saw_normalized": {},
            "saw_contributions": {},
            "positive_distance": 0.0,
            "negative_distance": 0.0,
        } for camera in cameras]
    if not cameras:
        return []

    values_by_criterion: list[list[float]] = []
    for criterion in criteria:
        criterion_id = criterion.get("id")
        if not isinstance(criterion.get("direction"), str) or criterion["direction"] not in {"min", "max"}:
            raise ValueError("Each criterion direction must be 'min' or 'max'.")
        values = []
        for camera in cameras:
            try:
                value = float(camera["values"][criterion_id])
            except (KeyError, TypeError, ValueError) as error:
                raise ValueError(f"Camera is missing a numeric value for {criterion_id!r}.") from error
            if not math.isfinite(value):
                raise ValueError(f"Camera value for {criterion_id!r} must be finite.")
            values.append(value)
        values_by_criterion.append(values)

    normalized = []
    utilities = []
    for criterion, values in zip(criteria, values_by_criterion):
        norm = math.sqrt(sum(value * value for value in values))
        normalized.append([value / norm if norm else 0.0 for value in values])
        lowest, highest = min(values), max(values)
        if highest == lowest:
            utilities.append([1.0] * len(values))
        elif criterion["direction"] == "min":
            utilities.append([(highest - value) / (highest - lowest) for value in values])
        else:
            utilities.append([(value - lowest) / (highest - lowest) for value in values])

    weighted = [
        [value * weights[column] for value in values]
        for column, values in enumerate(normalized)
    ]
    positive_ideal = []
    negative_ideal = []
    for criterion, values in zip(criteria, weighted):
        if criterion["direction"] == "min":
            positive_ideal.append(min(values))
            negative_ideal.append(max(values))
        else:
            positive_ideal.append(max(values))
            negative_ideal.append(min(values))

    results = []
    for row, camera in enumerate(cameras):
        positive_distance = math.sqrt(sum(
            (weighted[column][row] - ideal) ** 2
            for column, ideal in enumerate(positive_ideal)
        ))
        negative_distance = math.sqrt(sum(
            (weighted[column][row] - ideal) ** 2
            for column, ideal in enumerate(negative_ideal)
        ))
        denominator = positive_distance + negative_distance
        topsis = negative_distance / denominator if denominator else 0.5
        saw_normalized = {
            criterion["id"]: utilities[column][row]
            for column, criterion in enumerate(criteria)
        }
        saw_contributions = {
            criterion["id"]: utilities[column][row] * weights[column]
            for column, criterion in enumerate(criteria)
        }
        saw = sum(saw_contributions.values())
        results.append({
            "camera": camera,
            "topsis": topsis,
            "saw": saw,
            "normalized": {
                criterion["id"]: normalized[column][row]
                for column, criterion in enumerate(criteria)
            },
            "weighted": {
                criterion["id"]: weighted[column][row]
                for column, criterion in enumerate(criteria)
            },
            "saw_normalized": saw_normalized,
            "saw_contributions": saw_contributions,
            "positive_distance": positive_distance,
            "negative_distance": negative_distance,
        })
    return sorted(results, key=lambda result: result["topsis"], reverse=True)


def build_calculation_details(
    criteria: list[dict[str, Any]],
    ratings: list[float],
    weights: list[float],
    pairwise: list[list[float]],
    expert: dict[str, Any],
    rankings: list[dict[str, Any]],
    profile_result: dict[str, Any],
) -> dict[str, Any]:
    """Package the intermediate matrices used by AHP, TOPSIS, SAW, and PM."""
    criterion_ids = [criterion["id"] for criterion in criteria]

    def rows_for(key: str) -> list[dict[str, Any]]:
        return [{
            "camera_id": result["camera"]["id"],
            "camera_name": result["camera"].get("name", result["camera"]["id"]),
            "values": result[key],
        } for result in rankings]

    def pairwise_from(values: list[float]) -> list[list[float]]:
        return [[first / second for second in values] for first in values]

    size = len(criteria)
    random_index = RANDOM_INDEX.get(size, 1.49)
    consistency_index = (
        (expert["lambda_max"] - size) / (size - 1) if size > 1 else 0.0
    )
    weighted_rows = rows_for("weighted")
    positive_ideal = []
    negative_ideal = []
    for criterion in criteria:
        values = [row["values"].get(criterion["id"]) for row in weighted_rows]
        if not values or any(value is None for value in values):
            positive_ideal.append(None)
            negative_ideal.append(None)
        elif criterion["direction"] == "min":
            positive_ideal.append(min(values))
            negative_ideal.append(max(values))
        else:
            positive_ideal.append(max(values))
            negative_ideal.append(min(values))

    profile_rows = profile_result["rankings"]
    return {
        "criteria": [{
            "id": criterion["id"],
            "name": criterion.get("name", criterion["id"]),
            "unit": criterion.get("unit", ""),
            "direction": criterion["direction"],
        } for criterion in criteria],
        "ahp": {
            "ratings": ratings,
            "weights": weights,
            "derived_pairwise": pairwise_from(ratings),
            "manual_pairwise": pairwise,
            "manual_weights": expert["weights"],
            "lambda_max": expert["lambda_max"],
            "consistency_index": max(0.0, consistency_index),
            "random_index": random_index,
            "consistency_ratio": expert["consistency_ratio"],
        },
        "topsis": {
            "normalized": rows_for("normalized"),
            "weighted": weighted_rows,
            "positive_ideal": positive_ideal,
            "negative_ideal": negative_ideal,
            "distances": [{
                "camera_id": result["camera"]["id"],
                "camera_name": result["camera"].get("name", result["camera"]["id"]),
                "positive": result["positive_distance"],
                "negative": result["negative_distance"],
                "score": result["topsis"],
            } for result in rankings],
        },
        "saw": {
            "normalized": rows_for("saw_normalized"),
            "contributions": rows_for("saw_contributions"),
            "scores": [{
                "camera_id": result["camera"]["id"],
                "camera_name": result["camera"].get("name", result["camera"]["id"]),
                "score": result["saw"],
            } for result in rankings],
        },
        "profile_matching": {
            "targets": profile_result["targets"],
            "core_share": profile_result["core_share"],
            "core_criterion_ids": profile_result["core_criterion_ids"],
            "secondary_criterion_ids": profile_result["secondary_criterion_ids"],
            "normalized": [{
                "camera_id": row["camera"]["id"],
                "camera_name": row["camera"].get("name", row["camera"]["id"]),
                "values": row["normalized"],
            } for row in profile_rows],
            "gaps": [{
                "camera_id": row["camera"]["id"],
                "camera_name": row["camera"].get("name", row["camera"]["id"]),
                "values": row["gaps"],
            } for row in profile_rows],
            "fit_scores": [{
                "camera_id": row["camera"]["id"],
                "camera_name": row["camera"].get("name", row["camera"]["id"]),
                "values": row["fit_scores"],
            } for row in profile_rows],
            "contributions": [{
                "camera_id": row["camera"]["id"],
                "camera_name": row["camera"].get("name", row["camera"]["id"]),
                "values": row["contributions"],
                "score": row["score"],
                "core_score": row["core_score"],
                "secondary_score": row["secondary_score"],
            } for row in profile_rows],
        },
    }


def calculate(payload: dict[str, Any]) -> dict[str, Any]:
    """Calculate individual AHP, TOPSIS, SAW, and Profile Matching results."""
    cameras = payload.get("cameras")
    criteria = payload.get("criteria")
    pairwise = payload.get("pairwise")
    if not isinstance(cameras, list) or not isinstance(criteria, list):
        raise ValueError("Request must include camera and criterion lists.")
    if not isinstance(pairwise, list) or len(pairwise) != len(criteria):
        raise ValueError("Pairwise matrix size must match the criteria count.")
    if any(not isinstance(row, list) or len(row) != len(criteria) for row in pairwise):
        raise ValueError("The pairwise comparison matrix must be square.")
    for criterion in criteria:
        if not isinstance(criterion, dict) or not isinstance(criterion.get("id"), str):
            raise ValueError("Each criterion must have a string id.")
    ratings = []
    for criterion in criteria:
        try:
            ratings.append(float(criterion.get("rating", 3)))
        except (TypeError, ValueError) as error:
            raise ValueError("Criterion ratings must be numeric.") from error
    weights = weights_from_ratings(ratings)
    expert = pairwise_weights(pairwise)
    rankings = rank_cameras(cameras, criteria, weights)
    core_share = float(payload.get("core_share", 0.6))
    profile_result = profile_matching(cameras, criteria, ratings, weights, core_share)
    details = build_calculation_details(criteria, ratings, weights, pairwise, expert, rankings, profile_result)
    return {
        "weights": weights,
        "consistency_ratio": expert["consistency_ratio"],
        "pairwise_weights": expert["weights"],
        "rankings": rankings,
        "profile_rankings": profile_result["rankings"],
        "details": details,
    }
