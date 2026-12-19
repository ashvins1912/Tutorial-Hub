def solve(piles, h):
    if not piles:
        return 1
    if h < len(piles):
        return -1

    def hours(k):
        return sum(-(-p // k) for p in piles)

    for k in range(1, max(piles) + 1):
        if hours(k) <= h:
            return k
    return -1
