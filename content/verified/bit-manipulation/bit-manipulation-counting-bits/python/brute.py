def solve(n):
    out = []
    for i in range(n + 1):
        count, v = 0, i
        while v:
            count += v % 2
            v //= 2
        out.append(count)
    return out
