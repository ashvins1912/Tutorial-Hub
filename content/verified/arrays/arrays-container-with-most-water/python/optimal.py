def solve(h):
    lo, hi = 0, len(h) - 1
    best = 0
    while lo < hi:
        best = max(best, min(h[lo], h[hi]) * (hi - lo))
        if h[lo] < h[hi]:   # the shorter line cannot form a larger area with anything inside
            lo += 1
        else:
            hi -= 1
    return best
