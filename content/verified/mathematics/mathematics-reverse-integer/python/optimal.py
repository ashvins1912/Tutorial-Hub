def solve(x):
    sign = -1 if x < 0 else 1
    v = abs(x)
    r = 0
    while v:
        r = r * 10 + v % 10
        v //= 10
    r *= sign
    return r if -2 ** 31 <= r <= 2 ** 31 - 1 else 0
