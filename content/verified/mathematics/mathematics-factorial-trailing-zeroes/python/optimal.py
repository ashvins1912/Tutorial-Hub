def solve(n):
    zeros = 0
    m = n
    while m >= 5:
        m //= 5
        zeros += m
    return zeros
