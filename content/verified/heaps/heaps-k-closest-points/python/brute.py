def solve(points, k):
    ranked = sorted(points, key=lambda p: p[0] * p[0] + p[1] * p[1])
    return ranked[:k]
