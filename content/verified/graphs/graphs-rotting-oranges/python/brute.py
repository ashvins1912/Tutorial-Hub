def solve(grid):
    g = [row[:] for row in grid]
    m = len(g)
    n = len(g[0]) if m else 0
    minutes = 0
    while True:
        new = []
        for r in range(m):
            for c in range(n):
                if g[r][c] == 2:
                    for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                        if 0 <= nr < m and 0 <= nc < n and g[nr][nc] == 1:
                            new.append((nr, nc))
        if not new:
            break
        for r, c in new:
            g[r][c] = 2
        minutes += 1
    return -1 if any(1 in row for row in g) else minutes
