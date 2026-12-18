def solve(nums, k):
    best = 0
    for i in range(len(nums)):
        for j in range(i + 1, len(nums) + 1):
            if nums[i:j].count(0) <= k:
                best = max(best, j - i)
    return best
