def solve(nums):
    result = len(nums)
    for i, x in enumerate(nums):
        result ^= i ^ x
    return result
