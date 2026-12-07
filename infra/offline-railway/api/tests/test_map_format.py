import pytest
from app.map_format import MapRecord, write_map, read_map, RECORD

def test_record_is_exactly_18_bytes():
    assert RECORD.size == 18

def test_map_round_trip_is_sorted(tmp_path):
    path = tmp_path / "map.bin"
    rows = [MapRecord(2, 1, 4, 5), MapRecord(1, 2, 1, 2)]
    write_map(path, rows)
    result = read_map(path)
    assert [r.tower_key for r in result] == [1, 2]

def test_corrupt_map_rejected(tmp_path):
    path = tmp_path / "map.bin"
    write_map(path, [MapRecord(1, 1, 1, 2)])
    path.write_bytes(path.read_bytes()[:-1])
    with pytest.raises(ValueError):
        read_map(path)
