def solve(a, b):
    merged = sorted(a + b)
    n = len(merged)
    if n == 0:
        return 0
    if n % 2:
        return 2 * merged[n // 2]
    return merged[n // 2 - 1] + merged[n // 2]
