def solve(a, b):
    if a is None or b is None:
        return None
    pa, pb = a, b
    while pa is not pb:
        pa = pa.next if pa is not None else b
        pb = pb.next if pb is not None else a
    return pa
