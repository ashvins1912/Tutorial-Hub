def solve(nums, k):
    if k < 1 or k > len(nums):
        return -1
    s = sum(nums[:k])
    best = s
    for i in range(k, len(nums)):
        s += nums[i] - nums[i - k]
        best = max(best, s)
    return best
