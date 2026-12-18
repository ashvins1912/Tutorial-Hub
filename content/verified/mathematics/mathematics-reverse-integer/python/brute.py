def solve(x):
    s = str(abs(x))[::-1]
    r = int(s) * (-1 if x < 0 else 1)
    return r if -2 ** 31 <= r <= 2 ** 31 - 1 else 0
