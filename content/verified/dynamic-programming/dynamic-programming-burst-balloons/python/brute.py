from itertools import permutations

def solve(nums):
    best = 0
    for order in permutations(range(len(nums))):
        alive = list(range(len(nums)))
        total = 0
        for k in order:
            pos = alive.index(k)
            left = nums[alive[pos - 1]] if pos > 0 else 1
            right = nums[alive[pos + 1]] if pos + 1 < len(alive) else 1
            total += left * nums[k] * right
            alive.pop(pos)
        best = max(best, total)
    return best
