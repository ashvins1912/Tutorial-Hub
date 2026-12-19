import heapq

def solve(nums, k):
    if k < 1 or k > len(nums):
        return -1
    h = []
    for x in nums:
        heapq.heappush(h, x)
        if len(h) > k:
            heapq.heappop(h)
    return h[0]
