def solve(nums):
    n = len(nums)
    res = [-1] * n
    for i in range(n):
        for k in range(1, n):
            v = nums[(i + k) % n]
            if v > nums[i]:
                res[i] = v
                break
    return res
