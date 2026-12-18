def solve(a, b):
    g = max(d for d in range(1, min(a, b) + 1) if a % d == 0 and b % d == 0)
    m = a
    while m % b:
        m += a
    return [g, m]
