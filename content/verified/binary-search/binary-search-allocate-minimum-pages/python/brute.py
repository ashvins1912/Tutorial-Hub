from itertools import combinations

def solve(nums, m):
    n = len(nums)
    if m < 1 or m > n:
        return -1
    best = None
    for cuts in combinations(range(1, n), m - 1):
        bounds = [0, *cuts, n]
        worst = max(sum(nums[bounds[k]:bounds[k + 1]]) for k in range(m))
        best = worst if best is None else min(best, worst)
    return best
