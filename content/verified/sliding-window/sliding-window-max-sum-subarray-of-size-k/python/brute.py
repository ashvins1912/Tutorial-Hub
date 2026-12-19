def solve(nums, k):
    if k < 1 or k > len(nums):
        return -1
    return max(sum(nums[i:i + k]) for i in range(len(nums) - k + 1))
