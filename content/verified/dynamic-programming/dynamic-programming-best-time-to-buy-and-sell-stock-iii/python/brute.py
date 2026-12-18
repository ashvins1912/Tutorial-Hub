def solve(prices):
    n = len(prices)
    best = 0
    trans = [(i, j) for i in range(n) for j in range(i + 1, n)]
    for i1, j1 in trans:
        p1 = prices[j1] - prices[i1]
        best = max(best, p1)
        for i2, j2 in trans:
            if i2 > j1:
                best = max(best, p1 + prices[j2] - prices[i2])
    return best
