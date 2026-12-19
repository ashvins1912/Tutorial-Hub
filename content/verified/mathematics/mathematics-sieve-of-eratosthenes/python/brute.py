def solve(n):
    out = []
    for v in range(2, n + 1):
        if all(v % d for d in range(2, v)):
            out.append(v)
    return out
