def solve(a, b):
    n = len(a) + len(b)
    if n == 0:
        return 0
    i = j = 0
    prev = cur = None
    for _ in range(n // 2 + 1):
        prev = cur
        if j >= len(b) or (i < len(a) and a[i] <= b[j]):
            cur = a[i]
            i += 1
        else:
            cur = b[j]
            j += 1
    if n % 2:
        return 2 * cur
    return prev + cur
