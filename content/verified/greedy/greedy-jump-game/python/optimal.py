def solve(nums):
    n = len(nums)
    if n == 0:
        return True
    reach = 0
    for i in range(n):
        if i > reach:
            return False
        reach = max(reach, i + nums[i])
    return True
