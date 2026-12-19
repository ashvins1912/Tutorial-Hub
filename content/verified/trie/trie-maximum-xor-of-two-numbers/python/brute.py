def solve(nums):
    return max(a ^ c for i, a in enumerate(nums) for c in nums[i:])
