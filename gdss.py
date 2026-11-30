"""Group decision calculations for the Focus camera recommender."""

from __future__ import annotations

import math
from statistics import mean, pstdev
from typing import Any

from algorithms import build_calculation_details, pairwise_weights, rank_cameras, weights_from_ratings
from profile_matching import profile_matching


def _validate_ratings(ratings: Any, criteria: list[dict[str, Any]]) -> list[float]:
    if not isinstance(ratings, dict):
        raise ValueError("Each member must provide a ratings object.")
    values = []
    for criterion in criteria:
        criterion_id = criterion["id"]
        raw_rating = ratings.get(criterion_id)
        if isinstance(raw_rating, bool):
            raise ValueError(f"Member rating for {criterion_id!r} must be from 1 to 5.")
        try:
            rating = float(raw_rating)
        except (KeyError, TypeError, ValueError) as error:
            raise ValueError(f"Member rating for {criterion_id!r} must be from 1 to 5.") from error
        if not math.isfinite(rating) or not 1 <= rating <= 5:
            raise ValueError(f"Member rating for {criterion_id!r} must be from 1 to 5.")
        values.append(rating)
    return values


def _dispersion(values: list[float]) -> dict[str, float]:
    return {
        "mean": mean(values),
        "range": max(values) - min(values),
        "stddev": pstdev(values),
    }


def calculate_group(payload: dict[str, Any]) -> dict[str, Any]:
    """Rank cameras per member and collectively from aggregated 1–5 ratings."""
    cameras = payload.get("cameras")
    criteria = payload.get("criteria")
    members = payload.get("members")
    aggregation = payload.get("aggregation")
    raw_core_share = payload.get("core_share", 0.6)
    if isinstance(raw_core_share, bool):
        raise ValueError("Core-factor share must be between 0 and 1.")
    try:
        core_share = float(raw_core_share)
    except (TypeError, ValueError) as error:
        raise ValueError("Core-factor share must be between 0 and 1.") from error
    if not isinstance(cameras, list) or not isinstance(criteria, list):
        raise ValueError("Request must include camera and criterion lists.")
    if not isinstance(members, list) or len(members) < 2:
        raise ValueError("At least two team members are required.")
    if not isinstance(aggregation, str) or aggregation not in {"arithmetic", "geometric"}:
        raise ValueError("Aggregation must be 'arithmetic' or 'geometric'.")
    if any(not isinstance(item, dict) or not isinstance(item.get("id"), str) or not item["id"] for item in criteria):
        raise ValueError("Each criterion must have a non-empty string id.")
    criterion_ids = [criterion["id"] for criterion in criteria]
    if len(set(criterion_ids)) != len(criterion_ids):
        raise ValueError("Criterion ids must be unique.")
    if any(not isinstance(criterion.get("direction"), str) or criterion["direction"] not in {"min", "max"} for criterion in criteria):
        raise ValueError("Each criterion direction must be 'min' or 'max'.")
    if any(not isinstance(camera, dict) or not isinstance(camera.get("id"), str) or not camera["id"] for camera in cameras):
        raise ValueError("Each camera must have a non-empty string id.")
    camera_ids = [camera["id"] for camera in cameras]
    if len(set(camera_ids)) != len(camera_ids):
        raise ValueError("Camera ids must be unique.")
    pairwise = payload.get("pairwise", [[1.0] * len(criteria) for _ in criteria])
    if not isinstance(pairwise, list) or len(pairwise) != len(criteria) or any(
        not isinstance(row, list) or len(row) != len(criteria) for row in pairwise
    ):
        raise ValueError("Pairwise matrix size must match the criteria count.")
    expert = pairwise_weights(pairwise)

    member_ids: set[str] = set()
    parsed_members = []
    for member in members:
        if not isinstance(member, dict):
            raise ValueError("Each team member must be an object.")
        member_id = member.get("id")
        name = member.get("name")
        if not isinstance(member_id, str) or not member_id or member_id in member_ids:
            raise ValueError("Team member ids must be unique non-empty strings.")
        if not isinstance(name, str) or not name.strip():
            raise ValueError("Each team member must have a name.")
        member_ids.add(member_id)
        ratings = _validate_ratings(member.get("ratings"), criteria)
        parsed_members.append({"id": member_id, "name": name.strip(), "ratings": ratings})

    member_weights = [weights_from_ratings(member["ratings"]) for member in parsed_members]
    member_rankings = []
    for member, weights in zip(parsed_members, member_weights):
        rankings = rank_cameras(cameras, criteria, weights)
        profile_result = profile_matching(cameras, criteria, member["ratings"], weights, core_share)
        member_rankings.append({
            "id": member["id"],
            "name": member["name"],
            "ratings": {criterion["id"]: member["ratings"][index] for index, criterion in enumerate(criteria)},
            "weights": weights,
            "rankings": rankings,
            "profile_rankings": profile_result["rankings"],
            "details": build_calculation_details(
                criteria, member["ratings"], weights, pairwise, expert, rankings, profile_result
            ),
        })

    aggregated_ratings = []
    for criterion_index in range(len(criteria)):
        ratings = [member["ratings"][criterion_index] for member in parsed_members]
        if aggregation == "geometric":
            aggregated_ratings.append(math.exp(mean(math.log(rating) for rating in ratings)))
        else:
            aggregated_ratings.append(mean(ratings))
    collective_weights = weights_from_ratings(aggregated_ratings)
    collective_rankings = rank_cameras(cameras, criteria, collective_weights)
    collective_profile = profile_matching(cameras, criteria, aggregated_ratings, collective_weights, core_share)
    collective_details = build_calculation_details(
        criteria, aggregated_ratings, collective_weights, pairwise, expert, collective_rankings, collective_profile
    )

    criterion_dispersion = []
    for index, criterion in enumerate(criteria):
        result = _dispersion([member["ratings"][index] for member in parsed_members])
        criterion_dispersion.append({"id": criterion["id"], **result})

    camera_dispersion = []
    for camera in cameras:
        camera_id = camera["id"]
        camera_dispersion.append({
            "camera_id": camera_id,
            "saw": _dispersion([
                next(item["saw"] for item in member["rankings"] if item["camera"]["id"] == camera_id)
                for member in member_rankings
            ]),
            "topsis": _dispersion([
                next(item["topsis"] for item in member["rankings"] if item["camera"]["id"] == camera_id)
                for member in member_rankings
            ]),
            "profile": _dispersion([
                next(item["score"] for item in member["profile_rankings"] if item["camera"]["id"] == camera_id)
                for member in member_rankings
            ]),
        })

    aggregation_details = []
    for index, criterion in enumerate(criteria):
        values = [member["ratings"][index] for member in parsed_members]
        aggregation_details.append({
            "criterion_id": criterion["id"],
            "values": values,
            "aggregate": aggregated_ratings[index],
            "range": max(values) - min(values),
            "stddev": pstdev(values),
            "factor": "core" if aggregated_ratings[index] >= 4 else "secondary",
        })

    return {
        "aggregation": aggregation,
        "core_share": core_share,
        "collective": {
            "weights": collective_weights,
            "rankings": collective_rankings,
            "profile_rankings": collective_profile["rankings"],
            "details": collective_details,
        },
        "members": member_rankings,
        "aggregated_ratings": aggregated_ratings,
        "criterion_dispersion": criterion_dispersion,
        "camera_dispersion": camera_dispersion,
        "aggregation_details": aggregation_details,
    }
