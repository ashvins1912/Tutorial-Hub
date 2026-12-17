def solve(nums):
    n = len(nums)
    for x in nums:
        if 2 * nums.count(x) > n:
            return x
    return -1
