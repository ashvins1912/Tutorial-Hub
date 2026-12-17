def solve(nums):
    if not nums:
        return 0
    best = cur_max = cur_min = nums[0]
    for x in nums[1:]:
        candidates = (x, cur_max * x, cur_min * x)
        cur_max = max(candidates)   # the new largest product ends here
        cur_min = min(candidates)   # the new smallest (a negative may flip later)
        best = max(best, cur_max)
    return best
