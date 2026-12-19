def solve(iv):
    kept = 0
    last = float('-inf')
    for s, e in sorted(iv, key=lambda x: x[1]):
        if s >= last:
            kept += 1
            last = e
    return len(iv) - kept
