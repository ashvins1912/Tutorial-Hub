def _linear(nums):
    a, b = 0, 0
    for x in nums:
        a, b = b, max(b, a + x)
    return b

def solve(nums):
    n = len(nums)
    if n == 0:
        return 0
    if n == 1:
        return nums[0]
    return max(_linear(nums[:-1]), _linear(nums[1:]))
