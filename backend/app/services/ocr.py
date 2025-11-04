from __future__ import annotations

from typing import List


def parse_text_table(raw_text: str) -> List[List[str]]:
    """Very small stub that splits pasted lab tables by lines and whitespace."""

    rows: List[List[str]] = []
    for line in raw_text.splitlines():
        cleaned = line.strip()
        if not cleaned:
            continue
        tokens = [token for token in cleaned.replace("\t", " ").split(" ") if token]
        if len(tokens) < 2:
            continue
        rows.append(tokens)
    return rows
