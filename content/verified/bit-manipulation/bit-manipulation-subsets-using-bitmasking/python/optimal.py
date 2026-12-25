def solve(nums):
    n = len(nums)
    res = []
    for mask in range(1 << n):
        sub = []
        for i in range(n):
            if (mask >> i) & 1:
                sub.append(nums[i])
        res.append(sub)
    return res
