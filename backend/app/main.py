from __future__ import annotations

import os
from typing import List

from fastapi import Depends, FastAPI, HTTPException, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from sqlmodel import Session

from . import auth
from .auth import get_current_user_optional, login_with_body, set_jwt_cookie
from .db import get_session, init_db
from .engine.rules import IngredientRulesEngine
from .schemas import (
    AntibioticCheckRequest,
    AntibioticCheckResponse,
    IngredientCheckRequest,
    IngredientCheckResponse,
    JournalEntryCreate,
    JournalTrendResponse,
    LabParseRequest,
    LabParseResponse,
    LoginRequest,
    PharmacyOrderRequest,
    PharmacyOrderResponse,
    PharmacySearchResponse,
    TBTriageRequest,
    TBTriageResponse,
    TokenResponse,
)
from .services import journal as journal_service
from .services import ocr
from .services import pharmacy as pharmacy_service
from .services import tb_triage

app = FastAPI(title="QamqorAI API", version="0.1.0")

FRONTEND_ORIGIN = os.getenv("FRONTEND_ORIGIN", "http://localhost:3000")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_ORIGIN],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

rules_engine = IngredientRulesEngine()


@app.on_event("startup")
def startup_event() -> None:
    init_db()


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}


@app.post("/auth/login", response_model=TokenResponse)
def login_endpoint(
    response: Response,
    request_data: LoginRequest,
    session: Session = Depends(get_session),
) -> TokenResponse:
    token_response = login_with_body(request_data, session)
    set_jwt_cookie(response, token_response.access_token)
    return token_response


@app.post("/auth/login/form", response_model=TokenResponse)
def login_form_endpoint(
    response: Response,
    form_data: OAuth2PasswordRequestForm = Depends(),
    session: Session = Depends(get_session),
) -> TokenResponse:
    token_response = auth.login(form_data, session)
    set_jwt_cookie(response, token_response.access_token)
    return token_response


@app.post("/ingredients/check", response_model=IngredientCheckResponse)
def ingredient_check(
    payload: IngredientCheckRequest,
    user=Depends(get_current_user_optional),
) -> IngredientCheckResponse:
    normalized = rules_engine.normalize(payload.ingredients)
    safety, effectiveness, reasons, badges, references = rules_engine.evaluate(
        normalized,
        payload.symptom,
        payload.profile.model_dump(),
    )
    return IngredientCheckResponse(
        safety=safety,
        effectiveness=effectiveness,
        reasons=reasons,
        badges=badges,
        references=references,
    )


@app.post("/antibiotic/check", response_model=AntibioticCheckResponse)
def antibiotic_check(payload: AntibioticCheckRequest) -> AntibioticCheckResponse:
    actives_list = [item.lower() for item in payload.actives + payload.products]
    actives = set(actives_list)
    warnings: List[str] = []
    reasons: List[str] = []
    level = "info"

    duplicates = [active for active in actives if actives_list.count(active) > 1]
    if duplicates:
        warnings.append("Duplicate active ingredients detected: " + ", ".join(sorted(set(duplicates))))
        reasons.append("Taking multiple products with the same active can increase overdose risk.")
        level = "caution"

    viral_keywords = {"cold", "flu", "viral", "covid"}
    if payload.symptom.lower() in viral_keywords and any("cillin" in a for a in actives):
        warnings.append("Antibiotics unlikely to help viral illnesses like colds or flu.")
        reasons.append("Reserve antibiotics such as amoxicillin for confirmed bacterial infections.")
        level = "not_recommended"

    if not warnings:
        warnings.append("No misuse flags triggered in demo rules.")
        reasons.append("Provide symptoms to receive tailored stewardship guidance.")

    return AntibioticCheckResponse(level=level, warnings=warnings, reasons=reasons)


@app.post("/labs/parse", response_model=LabParseResponse)
def labs_parse(payload: LabParseRequest) -> LabParseResponse:
    rows = ocr.parse_text_table(payload.text)
    panels = []
    for row in rows:
        name = row[0]
        value = row[1]
        unit = row[2] if len(row) > 2 else None
        ref_range = row[3] if len(row) > 3 else None
        glossary = rules_engine.glossary_lookup(name)
        note_parts = [glossary.get("note"), glossary.get("advice")]
        panels.append(
            {
                "name": name.title(),
                "value": value,
                "unit": unit,
                "refRange": ref_range or glossary.get("ref_range"),
                "note": "; ".join([part for part in note_parts if part]),
            }
        )
    return LabParseResponse(panels=panels)


@app.post("/tb/triage", response_model=TBTriageResponse)
def tb_triage_endpoint(payload: TBTriageRequest) -> TBTriageResponse:
    score = tb_triage.score_risk(payload.symptoms, payload.exposures, payload.duration_weeks)
    bucket = tb_triage.determine_bucket(score)
    advice = tb_triage.build_advice(bucket)
    return TBTriageResponse(risk=bucket, advice=advice, clinics=tb_triage.CLINICS)


@app.post("/journal/entry", response_model=JournalTrendResponse)
def journal_entry(
    payload: JournalEntryCreate,
    user=Depends(get_current_user_optional),
    session: Session = Depends(get_session),
) -> JournalTrendResponse:
    if not user:
        raise HTTPException(status_code=401, detail="Authentication required for journal")
    journal_service.create_entry(session, user.id, payload)
    entries = journal_service.fetch_entries(session, user.id)
    trends = journal_service.build_trends(entries)
    return JournalTrendResponse(entries=entries, trends=trends)


@app.get("/journal/trends", response_model=JournalTrendResponse)
def journal_trends(
    user=Depends(get_current_user_optional),
    session: Session = Depends(get_session),
) -> JournalTrendResponse:
    if not user:
        raise HTTPException(status_code=401, detail="Authentication required for journal")
    entries = journal_service.fetch_entries(session, user.id)
    trends = journal_service.build_trends(entries)
    return JournalTrendResponse(entries=entries, trends=trends)


@app.get("/pharmacy/search", response_model=PharmacySearchResponse)
def pharmacy_search(ingredient: str = "") -> PharmacySearchResponse:
    items = pharmacy_service.search_pharmacies(ingredient)
    return PharmacySearchResponse(items=items)


@app.post("/pharmacy/order", response_model=PharmacyOrderResponse)
def pharmacy_order(payload: PharmacyOrderRequest) -> PharmacyOrderResponse:
    order_id = pharmacy_service.place_order(payload.pharmacy_id, payload.ingredient, payload.quantity)
    return PharmacyOrderResponse(order_id=order_id, status="placed")


@app.get("/debug/rules")
def debug_rules() -> dict:
    return {"rules": rules_engine.export_debug()}


@app.get("/me")
def current_user(user=Depends(get_current_user_optional)) -> dict:
    if not user:
        raise HTTPException(status_code=401, detail="Unauthenticated")
    return user.model_dump()


@app.middleware("http")
async def add_demo_header(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-QamqorAI"] = "Decision support only"
    return response
