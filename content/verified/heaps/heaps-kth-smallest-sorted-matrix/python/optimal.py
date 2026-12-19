import heapq

def solve(matrix, k):
    m = len(matrix)
    n = len(matrix[0]) if m else 0
    if k < 1 or k > m * n:
        return -1
    heap = [(matrix[r][0], r, 0) for r in range(m)]
    heapq.heapify(heap)
    for _ in range(k - 1):
        v, r, c = heapq.heappop(heap)
        if c + 1 < n:
            heapq.heappush(heap, (matrix[r][c + 1], r, c + 1))
    return heap[0][0]
