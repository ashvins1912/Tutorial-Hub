from itertools import permutations

def solve(nums):
    arrangements = sorted(set(permutations(nums)))
    current = tuple(nums)
    i = arrangements.index(current)
    nxt = arrangements[i + 1] if i + 1 < len(arrangements) else arrangements[0]
    return list(nxt)
