def solve(nums):
    a = list(nums)
    n = len(a)
    i = n - 2
    while i >= 0 and a[i] >= a[i + 1]:   # rightmost ascent
        i -= 1
    if i >= 0:
        j = n - 1
        while a[j] <= a[i]:              # smallest value larger than a[i] on the right
            j -= 1
        a[i], a[j] = a[j], a[i]
    a[i + 1:] = reversed(a[i + 1:])      # the suffix becomes ascending
    return a
