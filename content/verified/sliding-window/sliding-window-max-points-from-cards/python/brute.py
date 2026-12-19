def solve(nums, k):
    n = len(nums)
    m = min(k, n)
    best = None
    for i in range(m + 1):
        total = sum(nums[:i]) + sum(nums[n - (m - i):])
        best = total if best is None else max(best, total)
    return 0 if best is None else best
