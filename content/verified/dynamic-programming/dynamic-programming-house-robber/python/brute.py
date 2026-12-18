def solve(nums):
    def rob(i):
        if i >= len(nums):
            return 0
        return max(rob(i + 1), nums[i] + rob(i + 2))
    return rob(0)
