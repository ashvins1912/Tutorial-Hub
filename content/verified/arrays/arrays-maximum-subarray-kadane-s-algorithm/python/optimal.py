def solve(nums):
    if not nums:
        return 0
    current = best = nums[0]
    for x in nums[1:]:
        current = max(x, current + x)   # extend the run, or start fresh at x
        best = max(best, current)
    return best
