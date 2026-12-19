from itertools import combinations_with_replacement

def solve(cands, target):
    c = sorted(cands)
    limit = target // c[0] if c else 0
    res = []
    for k in range(1, limit + 1):
        for comb in combinations_with_replacement(c, k):
            if sum(comb) == target:
                res.append(list(comb))
    return res
