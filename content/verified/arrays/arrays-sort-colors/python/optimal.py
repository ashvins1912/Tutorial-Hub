def solve(nums):
    a = list(nums)
    lo, mid, hi = 0, 0, len(a) - 1
    while mid <= hi:
        if a[mid] == 0:
            a[lo], a[mid] = a[mid], a[lo]
            lo += 1
            mid += 1
        elif a[mid] == 1:
            mid += 1
        else:  # a 2 belongs at the high end; the swapped value is unknown, so do not advance mid
            a[mid], a[hi] = a[hi], a[mid]
            hi -= 1
    return a
