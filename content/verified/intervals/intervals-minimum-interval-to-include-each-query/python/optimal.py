import heapq

def solve(iv, queries):
    items = sorted(iv)
    order = sorted(range(len(queries)), key=lambda i: queries[i])
    ans = [-1] * len(queries)
    heap = []
    j = 0
    for idx in order:
        q = queries[idx]
        while j < len(items) and items[j][0] <= q:
            s, e = items[j]
            heapq.heappush(heap, (e - s + 1, e))
            j += 1
        while heap and heap[0][1] < q:
            heapq.heappop(heap)
        ans[idx] = heap[0][0] if heap else -1
    return ans
