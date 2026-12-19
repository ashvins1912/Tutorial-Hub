def solve(nums):
    n = len(nums)
    best = 0
    for i in range(n):
        b = nums[:i] + nums[i + 1:]
        run = cur = 0
        for x in b:
            cur = cur + 1 if x == 1 else 0
            run = max(run, cur)
        best = max(best, run)
    return best
