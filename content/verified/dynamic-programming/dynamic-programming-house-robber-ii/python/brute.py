def solve(nums):
    n = len(nums)
    if n == 0:
        return 0
    if n == 1:
        return nums[0]
    best = 0
    for mask in range(1 << n):
        ok = True
        total = 0
        for i in range(n):
            if mask >> i & 1:
                total += nums[i]
                j = (i + 1) % n
                if mask >> j & 1:
                    ok = False
        if ok:
            best = max(best, total)
    return best
