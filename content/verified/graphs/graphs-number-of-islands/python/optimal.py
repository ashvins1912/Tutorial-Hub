def solve(grid):
    g = [row[:] for row in grid]
    m = len(g)
    n = len(g[0]) if m else 0
    count = 0
    for r in range(m):
        for c in range(n):
            if g[r][c] == 1:
                count += 1
                g[r][c] = 0
                stack = [(r, c)]
                while stack:
                    x, y = stack.pop()
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        nx, ny = x + dx, y + dy
                        if 0 <= nx < m and 0 <= ny < n and g[nx][ny] == 1:
                            g[nx][ny] = 0
                            stack.append((nx, ny));
    return count
