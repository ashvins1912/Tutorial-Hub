def solve(nums, k):
    a = list(nums)
    n = len(a)
    if n == 0:
        return a
    k %= n

    def reverse(lo, hi):
        while lo < hi:
            a[lo], a[hi] = a[hi], a[lo]
            lo += 1
            hi -= 1

    reverse(0, n - 1)
    reverse(0, k - 1)
    reverse(k, n - 1)
    return a
