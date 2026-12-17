def solve(strs):
    buckets = {}
    for word in strs:
        buckets.setdefault(''.join(sorted(word)), []).append(word)
    return sorted(sorted(g) for g in buckets.values())
