import heapq

def solve(points, k):
    if k <= 0:
        return []
    heap = []  # max-heap by squared distance, stored as negated distance
    for x, y in points:
        d = x * x + y * y
        if len(heap) < k:
            heapq.heappush(heap, (-d, x, y))
        elif -heap[0][0] > d:
            heapq.heapreplace(heap, (-d, x, y))
    return [[x, y] for _, x, y in heap]
