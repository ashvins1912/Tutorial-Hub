"""Small deterministic beam matcher for the teaching fixture; not a field-validated locator."""
from dataclasses import dataclass
from math import log
from typing import Iterable

@dataclass(frozen=True)
class Segment:
    tower: str
    edge_id: str
    start_km: float
    end_km: float
    confidence: float = 0.8

@dataclass(frozen=True)
class Candidate:
    edge_id: str
    km: float
    direction: int
    score: float

def match_sequence(observations: Iterable[str], index: dict[str, list[Segment]], beam_width: int = 8) -> list[Candidate]:
    beam: list[Candidate] = []
    for tower in observations:
        segments = index.get(tower, [])
        expanded: list[Candidate] = []
        for seg in segments:
            km = (seg.start_km + seg.end_km) / 2
            emission = log(max(1e-6, min(seg.confidence, 1.0)))
            if not beam:
                expanded.append(Candidate(seg.edge_id, km, 0, emission))
                continue
            for prior in beam:
                delta = km - prior.km
                direction = 1 if delta > 0 else -1 if delta < 0 else prior.direction
                # Fixture rule: stay on an edge and move monotonically. Production
                # must replace this with graph reachability + elapsed-time constraints.
                if prior.edge_id != seg.edge_id or direction == 0 or (prior.direction and direction != prior.direction):
                    continue
                expanded.append(Candidate(seg.edge_id, km, direction, prior.score + emission - abs(delta) * 0.02))
        if not expanded:
            return []
        # Collapse duplicate state keys and retain the highest-scoring path.
        best: dict[tuple[str, float, int], Candidate] = {}
        for item in expanded:
            key = (item.edge_id, item.km, item.direction)
            if key not in best or item.score > best[key].score:
                best[key] = item
        beam = sorted(best.values(), key=lambda item: item.score, reverse=True)[:beam_width]
    return beam
