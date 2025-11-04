from __future__ import annotations

from collections import Counter
from typing import List

from sqlmodel import Session, select

from ..db import JournalEntry
from ..schemas import JournalEntryCreate, JournalEntryRead, JournalTrend


def create_entry(session: Session, user_id: int, data: JournalEntryCreate) -> JournalEntryRead:
    entry = JournalEntry(
        user_id=user_id,
        dose=data.dose,
        taken_at=data.taken_at,
        note=data.note,
        side_effect=data.side_effect,
    )
    session.add(entry)
    session.commit()
    session.refresh(entry)
    return JournalEntryRead(id=entry.id, dose=entry.dose, taken_at=entry.taken_at, note=entry.note, side_effect=entry.side_effect)


def fetch_entries(session: Session, user_id: int) -> List[JournalEntryRead]:
    statement = select(JournalEntry).where(JournalEntry.user_id == user_id).order_by(JournalEntry.taken_at.desc())
    results = session.exec(statement).all()
    return [
        JournalEntryRead(id=item.id, dose=item.dose, taken_at=item.taken_at, note=item.note, side_effect=item.side_effect)
        for item in results
    ]


def build_trends(entries: List[JournalEntryRead]) -> List[JournalTrend]:
    if not entries:
        return []
    side_effects = Counter(entry.side_effect for entry in entries if entry.side_effect)
    trends: List[JournalTrend] = []
    if side_effects:
        common = side_effects.most_common(1)[0]
        trends.append(
            JournalTrend(
                label="Most frequent side-effect",
                description=f"{common[0]} noted {common[1]} times. Consider discussing with a clinician if persistent.",
            )
        )
    evening_doses = sum(1 for entry in entries if entry.taken_at.hour >= 18)
    if evening_doses:
        trends.append(
            JournalTrend(
                label="Evening dose adherence",
                description=f"{evening_doses} entries recorded after 18:00 — check if reminders are helpful.",
            )
        )
    return trends
