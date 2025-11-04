from __future__ import annotations

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, Field


class ProfileInput(BaseModel):
    conditions: List[str] = Field(default_factory=list)
    allergies: List[str] = Field(default_factory=list)
    medications: List[str] = Field(default_factory=list)
    flags: List[str] = Field(default_factory=list)


class IngredientCheckRequest(BaseModel):
    ingredients: str
    symptom: str
    profile: ProfileInput = Field(default_factory=ProfileInput)


class IngredientCheckResponse(BaseModel):
    safety: str
    effectiveness: str
    reasons: List[str]
    badges: List[str]
    references: List[str]


class AntibioticCheckRequest(BaseModel):
    symptom: str
    products: List[str] = Field(default_factory=list)
    actives: List[str] = Field(default_factory=list)


class AntibioticCheckResponse(BaseModel):
    level: str
    warnings: List[str]
    reasons: List[str]


class LabPanel(BaseModel):
    name: str
    value: str
    unit: Optional[str] = None
    ref_range: Optional[str] = Field(default=None, alias="refRange")
    note: Optional[str] = None

    class Config:
        populate_by_name = True


class LabParseRequest(BaseModel):
    text: str


class LabParseResponse(BaseModel):
    panels: List[LabPanel]


class TBTriageRequest(BaseModel):
    symptoms: List[str] = Field(default_factory=list)
    exposures: List[str] = Field(default_factory=list)
    duration_weeks: int = Field(default=0, ge=0)


class ClinicLocation(BaseModel):
    name: str
    lat: float
    lon: float
    address: Optional[str] = None


class TBTriageResponse(BaseModel):
    risk: str
    advice: str
    clinics: List[ClinicLocation]


class JournalEntryCreate(BaseModel):
    dose: str
    taken_at: datetime
    note: Optional[str] = None
    side_effect: Optional[str] = None


class JournalEntryRead(JournalEntryCreate):
    id: int


class JournalTrend(BaseModel):
    label: str
    description: str


class JournalTrendResponse(BaseModel):
    entries: List[JournalEntryRead]
    trends: List[JournalTrend]


class PharmacyItem(BaseModel):
    id: str
    name: str
    ingredient: str
    price: float
    currency: str
    stock: int
    lat: float
    lon: float
    eta_minutes: int
    address: Optional[str] = None


class PharmacySearchResponse(BaseModel):
    items: List[PharmacyItem]


class PharmacyOrderRequest(BaseModel):
    pharmacy_id: str
    ingredient: str
    quantity: int = Field(gt=0)


class PharmacyOrderResponse(BaseModel):
    order_id: str
    status: str


class LoginRequest(BaseModel):
    email: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str


class UserRead(BaseModel):
    id: int
    email: str
    role: str
