def solve(nums):
    for v in range(len(nums) + 1):
        if v not in nums:
            return v
    return -1
