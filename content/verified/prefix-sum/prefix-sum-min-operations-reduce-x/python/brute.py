def solve(nums, x):
    total = sum(nums)
    target = total - x
    if target < 0:
        return -1
    n = len(nums)
    best = -1
    for i in range(n + 1):
        for j in range(i, n + 1):
            if sum(nums[i:j]) == target:
                best = max(best, j - i)
    return n - best if best >= 0 else -1
