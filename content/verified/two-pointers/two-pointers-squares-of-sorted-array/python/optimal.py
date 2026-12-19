def solve(nums):
    n = len(nums)
    out = [0] * n
    lo, hi = 0, n - 1
    for k in range(n - 1, -1, -1):
        a, b = nums[lo] * nums[lo], nums[hi] * nums[hi]
        if a > b:
            out[k] = a
            lo += 1
        else:
            out[k] = b
            hi -= 1
    return out
