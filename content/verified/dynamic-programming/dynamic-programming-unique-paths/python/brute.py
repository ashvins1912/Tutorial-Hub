def solve(m, n):
    def paths(r, c):
        if r == m - 1 and c == n - 1:
            return 1
        total = 0
        if r + 1 < m:
            total += paths(r + 1, c)
        if c + 1 < n:
            total += paths(r, c + 1)
        return total
    return paths(0, 0)
