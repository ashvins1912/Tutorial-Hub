def solve(h):
    lo, hi = 0, len(h) - 1
    left_max = right_max = 0
    total = 0
    while lo < hi:
        if h[lo] < h[hi]:
            left_max = max(left_max, h[lo])
            total += left_max - h[lo]   # the right side is at least h[hi] > h[lo]
            lo += 1
        else:
            right_max = max(right_max, h[hi])
            total += right_max - h[hi]
            hi -= 1
    return total
