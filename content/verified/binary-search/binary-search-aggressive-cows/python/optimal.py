def solve(pos, cows):
    if cows < 2 or cows > len(pos):
        return -1
    p = sorted(pos)

    def fits(d):
        count, last = 1, p[0]
        for x in p[1:]:
            if x - last >= d:
                count += 1
                last = x
        return count >= cows

    lo, hi = 0, p[-1] - p[0]
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if fits(mid):
            lo = mid
        else:
            hi = mid - 1
    return lo
