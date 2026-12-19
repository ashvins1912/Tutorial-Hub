def solve(prices, n):
    def price(l):
        return prices[l - 1] if l <= len(prices) else 0

    best = [0] * (n + 1)
    for k in range(1, n + 1):
        best[k] = max(price(l) + best[k - l] for l in range(1, k + 1))
    return best[n]
