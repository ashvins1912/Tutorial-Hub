def solve(n):
    best = 0

    def go(rem, prod, parts, maxp):
        nonlocal best
        if rem == 0:
            if parts >= 2:
                best = max(best, prod)
            return
        for p in range(min(rem, maxp), 0, -1):
            go(rem - p, prod * p, parts + 1, p)

    go(n, 1, 0, n)
    return best
