from collections import Counter
def solve(nums):
    return sorted(k for k, v in Counter(nums).items() if v == 1)
