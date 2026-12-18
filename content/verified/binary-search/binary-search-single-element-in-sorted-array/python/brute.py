from collections import Counter

def solve(nums):
    counts = Counter(nums)
    return next(x for x in nums if counts[x] == 1)
