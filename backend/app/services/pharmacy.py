from __future__ import annotations

from typing import List

from ..schemas import PharmacyItem

MOCK_PHARMACIES = [
    PharmacyItem(
        id="pharma-1",
        name="Almaty Care Pharmacy",
        ingredient="paracetamol",
        price=1200.0,
        currency="KZT",
        stock=23,
        lat=43.238949,
        lon=76.889709,
        eta_minutes=25,
        address="123 Dostyk Ave, Almaty",
    ),
    PharmacyItem(
        id="pharma-2",
        name="Nur-Sultan Health",
        ingredient="ibuprofen",
        price=1350.0,
        currency="KZT",
        stock=15,
        lat=51.169392,
        lon=71.449074,
        eta_minutes=35,
        address="45 Qabanbay Batyr Ave, Astana",
    ),
    PharmacyItem(
        id="pharma-3",
        name="Qamqor Partner Clinic",
        ingredient="amoxicillin",
        price=2200.0,
        currency="KZT",
        stock=5,
        lat=43.222015,
        lon=76.851248,
        eta_minutes=45,
        address="24 Abay Ave, Almaty",
    ),
]


def search_pharmacies(ingredient: str) -> List[PharmacyItem]:
    ingredient_lower = ingredient.lower()
    if not ingredient_lower:
        return MOCK_PHARMACIES
    return [item for item in MOCK_PHARMACIES if ingredient_lower in item.ingredient.lower()]


def place_order(pharmacy_id: str, ingredient: str, quantity: int) -> str:
    return f"{pharmacy_id}-{ingredient}-{quantity}"
