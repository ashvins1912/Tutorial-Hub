def solve(nums):
    out = [0] * len(nums)
    k = 0
    for x in nums:
        if k < 2 or x != out[k - 2]:
            out[k] = x
            k += 1
    return out[:k]
