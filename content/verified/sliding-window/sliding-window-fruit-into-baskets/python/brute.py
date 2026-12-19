def solve(nums):
    best = 0
    for i in range(len(nums)):
        for j in range(i + 1, len(nums) + 1):
            if len(set(nums[i:j])) <= 2:
                best = max(best, j - i)
    return best
