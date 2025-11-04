from __future__ import annotations

import json
from pathlib import Path
from typing import Dict, List, Tuple

import yaml


class IngredientRulesEngine:
    """Simple YAML-driven rules engine for ingredient suitability."""

    def __init__(self) -> None:
        base_dir = Path(__file__).resolve().parent
        self.contraindications = self._load_yaml(base_dir / "contraindications.yaml")
        self.indications = self._load_yaml(base_dir / "indications.yaml")
        self.labs_glossary = self._load_yaml(base_dir / "labs_glossary.yaml")

    def _load_yaml(self, path: Path) -> Dict:
        with path.open("r", encoding="utf-8") as handle:
            return yaml.safe_load(handle) or {}

    def normalize(self, text: str) -> List[str]:
        return [token.strip().lower() for token in text.split(",") if token.strip()]

    def evaluate(self, ingredients: List[str], symptom: str, profile: Dict) -> Tuple[str, str, List[str], List[str], List[str]]:
        normalized_ingredients = [i.lower() for i in ingredients]
        profile_allergies = [a.lower() for a in profile.get("allergies", [])]
        profile_meds = [m.lower() for m in profile.get("medications", [])]
        profile_flags = [f.lower() for f in profile.get("flags", [])]

        reasons: List[str] = []
        references: List[str] = []
        badges: List[str] = []

        severity_rank = {"safe": 0, "caution": 1, "not_recommended": 2}
        safety_state = "safe"

        # Allergy checks
        allergies_rules = self.contraindications.get("allergies", {})
        for allergy in profile_allergies:
            if allergy in normalized_ingredients and allergy in allergies_rules:
                rule = allergies_rules[allergy]
                safety_state = self._max_severity(safety_state, rule.get("severity", "not_recommended"), severity_rank)
                reasons.append(rule.get("message", f"Allergy noted for {allergy}."))
                references.extend(rule.get("references", []))

        # Flag checks (pregnancy, child)
        flag_rules = self.contraindications.get("flags", {})
        for flag in profile_flags:
            flag_rule = flag_rules.get(flag)
            if not flag_rule:
                continue
            affected = [i for i in normalized_ingredients if i in flag_rule.get("ingredients", [])]
            if affected:
                safety_state = self._max_severity(safety_state, flag_rule.get("severity", "caution"), severity_rank)
                reasons.append(flag_rule.get("message", "Special population caution."))
                references.extend(flag_rule.get("references", []))

        # Interaction checks
        interaction_rules = self.contraindications.get("interactions", {})
        for med in profile_meds:
            med_rule = interaction_rules.get(med)
            if not med_rule:
                continue
            overlapping = [i for i in normalized_ingredients if i in med_rule.get("interacts_with", [])]
            if overlapping:
                safety_state = self._max_severity(safety_state, med_rule.get("severity", "caution"), severity_rank)
                reason = med_rule.get("message") or f"Use {', '.join(overlapping)} with caution alongside {med}."
                reasons.append(reason)
                references.extend(med_rule.get("references", []))

        # Badge mapping
        badge_rules = self.contraindications.get("badges", {})
        for badge, config in badge_rules.items():
            matches = set(config.get("matches", [])) & set(normalized_ingredients)
            if matches:
                badges.append(config.get("label", badge))

        # Determine effectiveness
        effectiveness = "unclear"
        symptom_normalized = symptom.lower().strip()
        for ingredient in normalized_ingredients:
            ing_rules = self.indications.get(ingredient, {})
            for indication in ing_rules.get("indications", []):
                aliases = [alias.lower() for alias in indication.get("aliases", [])]
                if symptom_normalized in aliases or symptom_normalized == indication.get("name", "").lower():
                    effectiveness = indication.get("effectiveness", "supported")
                    reasons.append(indication.get("message", f"{ingredient.title()} often used for {symptom}."))
                    references.append(indication.get("reference", ""))

        badges = sorted({badge for badge in badges if badge})
        references = [ref for ref in references if ref]

        if not reasons:
            reasons.append("No specific safety concerns detected based on demo rules.")

        return safety_state, effectiveness, reasons[:4], badges, references[:4]

    def glossary_lookup(self, marker: str) -> Dict:
        return self.labs_glossary.get(marker.lower(), {})

    @staticmethod
    def _max_severity(current: str, new: str, ranking: Dict[str, int]) -> str:
        return new if ranking.get(new, 0) > ranking.get(current, 0) else current

    def export_debug(self) -> str:
        payload = {
            "contraindications": self.contraindications,
            "indications": self.indications,
            "labs": self.labs_glossary,
        }
        return json.dumps(payload, indent=2)
