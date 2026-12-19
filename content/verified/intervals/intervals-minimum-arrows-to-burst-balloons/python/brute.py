from itertools import combinations

def solve(iv):
    candidates = sorted({x for pair in iv for x in pair})
    for k in range(1, len(iv) + 1):
        for combo in combinations(candidates, k):
            if all(any(a <= x <= c for x in combo) for a, c in iv):
                return k
    return 0
