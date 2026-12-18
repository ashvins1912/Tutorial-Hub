def solve(x, n):
    r = 1
    for _ in range(n):
        r *= x
    return r
