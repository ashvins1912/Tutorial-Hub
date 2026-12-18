def solve(nums, k):
    best = 0
    for i in range(len(nums) - k + 1):
        w = nums[i:i + k]
        if len(set(w)) == k:
            best = max(best, sum(w))
    return best
