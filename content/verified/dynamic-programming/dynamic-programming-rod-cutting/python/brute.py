def solve(prices, n):
    def price(l):
        return prices[l - 1] if l <= len(prices) else 0

    def go(k):
        if k == 0:
            return 0
        return max(price(l) + go(k - l) for l in range(1, k + 1))

    return go(n)
