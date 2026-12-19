from itertools import combinations

def solve(pos, cows):
    if cows < 2 or cows > len(pos):
        return -1
    best = -1
    for chosen in combinations(sorted(pos), cows):
        gap = min(chosen[i + 1] - chosen[i] for i in range(cows - 1))
        best = max(best, gap)
    return best
