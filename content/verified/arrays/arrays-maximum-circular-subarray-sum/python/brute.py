def solve(nums):
    n = len(nums)
    if n == 0:
        return 0
    best = None
    for start in range(n):
        total = 0
        for length in range(n):
            total += nums[(start + length) % n]
            best = total if best is None else max(best, total)
    return best
