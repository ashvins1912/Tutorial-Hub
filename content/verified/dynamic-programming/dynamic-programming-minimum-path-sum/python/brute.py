def solve(grid):
    m, n = len(grid), len(grid[0])

    def best(r, c):
        if r == m - 1 and c == n - 1:
            return grid[r][c]
        options = []
        if r + 1 < m:
            options.append(best(r + 1, c))
        if c + 1 < n:
            options.append(best(r, c + 1))
        return grid[r][c] + min(options)

    return best(0, 0)
