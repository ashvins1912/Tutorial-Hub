def solve(n):
    if n == 2:
        return 1
    if n == 3:
        return 2
    r = 1
    while n > 4:
        r *= 3
        n -= 3
    return r * n
