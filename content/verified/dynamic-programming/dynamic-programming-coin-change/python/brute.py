def solve(coins, amount):
    INF = float('inf')

    def best(a):
        if a == 0:
            return 0
        result = INF
        for c in coins:
            if c <= a:
                result = min(result, 1 + best(a - c))
        return result

    r = best(amount)
    return -1 if r == INF else r
