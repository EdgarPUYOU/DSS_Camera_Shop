"""Profile Matching scores and intermediate values for camera recommendations."""

from __future__ import annotations

import math
from typing import Any


def gap_to_fit(gap: float) -> float:
    """Convert a target gap to a 1–5 fit score, penalizing shortfalls more."""
    if not math.isfinite(gap):
        raise ValueError("Profile gaps must be finite.")
    gap = max(-4.0, min(4.0, gap))
    if gap < 0:
        return max(1.0, 5.0 + gap)
    if gap <= 1:
        return 5.0 - 0.5 * gap
    return 5.5 - gap


def normalize_camera_values(
    cameras: list[dict[str, Any]],
    criteria: list[dict[str, Any]],
) -> list[dict[str, float]]:
    """Map each active camera criterion to 1–5, respecting its direction."""
    normalized = [dict() for _ in cameras]
    for criterion in criteria:
        criterion_id = criterion["id"]
        direction = criterion.get("direction")
        if not isinstance(direction, str) or direction not in {"min", "max"}:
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
        if not values:
            continue
        low, high = min(values), max(values)
        for index, value in enumerate(values):
            if high == low:
                score = 3.0
            elif direction == "max":
                score = 1.0 + 4.0 * (value - low) / (high - low)
            else:
                score = 1.0 + 4.0 * (high - value) / (high - low)
            normalized[index][criterion_id] = score
    return normalized


def profile_matching(
    cameras: list[dict[str, Any]],
    criteria: list[dict[str, Any]],
    targets: list[float],
    weights: list[float],
    core_share: float = 0.6,
) -> dict[str, Any]:
    """Rank cameras by weighted fit to a 1–5 target profile.

    Core factors (target >= 4) and secondary factors are each normalized
    within their group, then blended by ``core_share`` when both groups exist.
    """
    if len(criteria) != len(targets) or len(criteria) != len(weights):
        raise ValueError("Targets and weights must match the criterion count.")
    if not math.isfinite(core_share) or not 0 <= core_share <= 1:
        raise ValueError("Core-factor share must be between 0 and 1.")
    if any(not math.isfinite(target) or not 1 <= target <= 5 for target in targets):
        raise ValueError("Profile targets must be finite values from 1 to 5.")
    if any(not math.isfinite(weight) or weight < 0 for weight in weights):
        raise ValueError("Criterion weights must be finite and non-negative.")
    if criteria and sum(weights) <= 0:
        raise ValueError("At least one criterion weight must be positive.")

    normalized = normalize_camera_values(cameras, criteria)
    core_indices = [index for index, target in enumerate(targets) if target >= 4]
    secondary_indices = [index for index, target in enumerate(targets) if target < 4]

    def group_score(fits: dict[str, float], indices: list[int]) -> float | None:
        total_weight = sum(weights[index] for index in indices)
        if not indices or total_weight <= 0:
            return None
        return sum(weights[index] * fits[criteria[index]["id"]] for index in indices) / total_weight

    rows = []
    for index, camera in enumerate(cameras):
        normalized_values = normalized[index]
        gaps = {
            criterion["id"]: normalized_values[criterion["id"]] - targets[criterion_index]
            for criterion_index, criterion in enumerate(criteria)
        }
        fits = {criterion_id: gap_to_fit(gap) for criterion_id, gap in gaps.items()}
        core_score = group_score(fits, core_indices)
        secondary_score = group_score(fits, secondary_indices)
        if core_score is None and secondary_score is None:
            final_score = 3.0
        elif core_score is None:
            final_score = secondary_score
        elif secondary_score is None:
            final_score = core_score
        else:
            final_score = core_share * core_score + (1 - core_share) * secondary_score

        contributions: dict[str, float] = {}
        for criterion_index, criterion in enumerate(criteria):
            factor_weight = core_share if criterion_index in core_indices else 1 - core_share
            group_indices = core_indices if criterion_index in core_indices else secondary_indices
            group_total = sum(weights[group_index] for group_index in group_indices)
            if core_score is None or secondary_score is None:
                factor_weight = 1.0
            contributions[criterion["id"]] = (
                factor_weight * weights[criterion_index] / group_total * fits[criterion["id"]]
                if group_total else 0.0
            )
        rows.append({
            "camera": camera,
            "score": final_score,
            "core_score": core_score,
            "secondary_score": secondary_score,
            "normalized": normalized_values,
            "gaps": gaps,
            "fit_scores": fits,
            "contributions": contributions,
        })

    rows.sort(key=lambda result: result["score"], reverse=True)
    return {
        "rankings": rows,
        "targets": targets,
        "weights": weights,
        "core_share": core_share,
        "core_criterion_ids": [criteria[index]["id"] for index in core_indices],
        "secondary_criterion_ids": [criteria[index]["id"] for index in secondary_indices],
    }
