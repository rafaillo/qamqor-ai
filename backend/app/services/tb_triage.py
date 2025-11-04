from __future__ import annotations

from typing import List

from ..schemas import ClinicLocation

RISK_FACTORS = {
    "cough": 2,
    "night sweats": 2,
    "weight loss": 2,
    "fever": 1,
    "contact": 3,
    "travel": 1,
}

CLINICS = [
    ClinicLocation(name="Almaty TB Center", lat=43.2567, lon=76.9286, address="76 Seifullin Ave"),
    ClinicLocation(name="Astana Screening Clinic", lat=51.1801, lon=71.4459, address="10 Kunaev St"),
    ClinicLocation(name="Shymkent Mobile TB Unit", lat=42.3417, lon=69.5901, address="Regional Outreach"),
]


def score_risk(symptoms: List[str], exposures: List[str], duration_weeks: int) -> int:
    score = 0
    for item in symptoms + exposures:
        score += RISK_FACTORS.get(item.lower(), 0)
    if duration_weeks >= 3:
        score += 2
    return score


def determine_bucket(score: int) -> str:
    if score >= 6:
        return "high"
    if score >= 3:
        return "medium"
    return "low"


def build_advice(bucket: str) -> str:
    if bucket == "high":
        return "High risk — arrange sputum testing and chest X-ray urgently."
    if bucket == "medium":
        return "Moderate risk — book a TB clinic visit within a few days."
    return "Low risk — monitor symptoms and seek care if they persist or worsen."
