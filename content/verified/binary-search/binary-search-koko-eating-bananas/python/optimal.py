def solve(piles, h):
    if not piles:
        return 1
    if h < len(piles):
        return -1

    def hours(k):
        return sum(-(-p // k) for p in piles)

    lo, hi = 1, max(piles)
    while lo < hi:
        mid = (lo + hi) // 2
        if hours(mid) <= h:
            hi = mid
        else:
            lo = mid + 1
    return lo
