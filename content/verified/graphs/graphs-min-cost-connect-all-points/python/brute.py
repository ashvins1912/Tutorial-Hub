def solve(points):
    n = len(points)
    if n <= 1:
        return 0
    def dist(i, j):
        return abs(points[i][0] - points[j][0]) + abs(points[i][1] - points[j][1])
    in_tree = [False] * n
    best = [float('inf')] * n
    best[0] = 0
    total = 0
    for _ in range(n):
        v = min((i for i in range(n) if not in_tree[i]), key=lambda i: best[i])
        in_tree[v] = True
        total += best[v]
        for w in range(n):
            if not in_tree[w]:
                best[w] = min(best[w], dist(v, w))
    return total
