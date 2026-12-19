def solve(iv, queries):
    out = []
    for q in queries:
        lengths = [e - s + 1 for s, e in iv if s <= q <= e]
        out.append(min(lengths) if lengths else -1)
    return out
