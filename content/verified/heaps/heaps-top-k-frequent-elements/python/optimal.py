import heapq
from collections import Counter

def solve(nums, k):
    if k < 1:
        return []
    cnt = Counter(nums)
    h = []
    for x, c in cnt.items():
        heapq.heappush(h, (c, -x))
        if len(h) > k:
            heapq.heappop(h)
    return sorted(-nx for _, nx in h)
