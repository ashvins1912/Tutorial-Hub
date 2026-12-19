from itertools import combinations

def solve(cands, target):
    c = sorted(cands)
    seen = set()
    for k in range(1, len(c) + 1):
        for comb in combinations(c, k):
            if sum(comb) == target:
                seen.add(comb)
    return [list(t) for t in seen]
