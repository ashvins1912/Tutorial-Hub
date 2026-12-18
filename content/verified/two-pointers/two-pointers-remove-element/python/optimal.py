def solve(nums, val):
    out = list(nums)
    w = 0
    for x in nums:
        if x != val:
            out[w] = x
            w += 1
    return out[:w]
