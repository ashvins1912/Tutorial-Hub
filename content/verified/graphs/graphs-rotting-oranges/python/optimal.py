from collections import deque

def solve(grid):
    g = [row[:] for row in grid]
    m = len(g)
    n = len(g[0]) if m else 0
    q = deque()
    fresh = 0
    for r in range(m):
        for c in range(n):
            if g[r][c] == 2:
                q.append((r, c, 0))
            elif g[r][c] == 1:
                fresh += 1
    minutes = 0
    while q:
        r, c, d = q.popleft()
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < m and 0 <= nc < n and g[nr][nc] == 1:
                g[nr][nc] = 2
                fresh -= 1
                minutes = max(minutes, d + 1)
                q.append((nr, nc, d + 1))
    return -1 if fresh > 0 else minutes
