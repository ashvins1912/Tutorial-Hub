from collections import Counter
def solve(nums):
    for k, v in Counter(nums).items():
        if v == 1:
            return k
    return 0
