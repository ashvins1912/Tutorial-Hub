def solve(nums):
    n = len(nums)
    return sorted({x for x in nums if 3 * nums.count(x) > n})
