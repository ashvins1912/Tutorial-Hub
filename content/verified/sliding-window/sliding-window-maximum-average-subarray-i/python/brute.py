def solve(nums, k):
    if k > len(nums):
        return 0
    return max(sum(nums[i:i + k]) for i in range(len(nums) - k + 1))
