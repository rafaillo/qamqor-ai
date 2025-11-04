from __future__ import annotations

from datetime import datetime

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_ingredient_check_allergy_and_interaction():
    payload = {
        "ingredients": "paracetamol, ibuprofen, gelatin, ethanol",
        "symptom": "headache",
        "profile": {
            "allergies": ["paracetamol"],
            "medications": ["warfarin"],
            "flags": ["pregnant"],
        },
    }
    response = client.post("/ingredients/check", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["safety"] in {"caution", "not_recommended"}
    assert any("Allergy" in reason for reason in data["reasons"])
    assert any("warfarin" in reason.lower() for reason in data["reasons"])
    assert any("pregnancy" in reason.lower() for reason in data["reasons"])
    assert "contains_ethanol" in data["badges"]


def test_journal_requires_auth():
    payload = {
        "dose": "500 mg",
        "taken_at": datetime.utcnow().isoformat(),
    }
    response = client.post("/journal/entry", json=payload)
    assert response.status_code == 401
