from app.localizer import Segment, match_sequence

def test_monotonic_sequence_matches_same_edge():
    index = {
      "A":[Segment("A","E1",1,2)], "B":[Segment("B","E1",2,3)],
      "C":[Segment("C","E1",3,4)], "D":[Segment("D","E1",4,5)]}
    result = match_sequence(["A","B","C","D"], index)
    assert result and result[0].edge_id == "E1" and result[0].direction == 1

def test_parallel_edge_candidate_is_not_silently_selected():
    index = {"A":[Segment("A","E1",1,2),Segment("A","E2",1,2)],
             "B":[Segment("B","E1",2,3),Segment("B","E2",2,3)]}
    result = match_sequence(["A","B"], index)
    assert {candidate.edge_id for candidate in result} == {"E1","E2"}

def test_missing_tower_returns_no_match():
    assert match_sequence(["UNKNOWN"], {}) == []
