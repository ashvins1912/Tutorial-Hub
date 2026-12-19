from collections import Counter

def solve(nums, k):
    if k < 1:
        return []
    cnt = Counter(nums)
    keys = sorted(cnt, key=lambda x: (-cnt[x], x))
    return sorted(keys[:k])
