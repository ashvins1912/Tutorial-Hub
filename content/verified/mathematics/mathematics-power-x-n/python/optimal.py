def solve(x, n):
    r = 1
    base = x
    while n:
        if n & 1:
            r *= base
        base *= base
        n >>= 1
    return r
