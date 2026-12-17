def solve(nums):
    a = list(nums)
    n = len(a)
    for i in range(n):
        while 1 <= a[i] <= n and a[a[i] - 1] != a[i]:
            j = a[i] - 1
            a[i], a[j] = a[j], a[i]   # put value a[i] at its home index
    for i in range(n):
        if a[i] != i + 1:
            return i + 1
    return n + 1
