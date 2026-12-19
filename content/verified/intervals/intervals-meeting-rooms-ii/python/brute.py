def solve(iv):
    best = 0
    for t in {s for s, e in iv}:
        best = max(best, sum(1 for s, e in iv if s <= t < e))
    return best
