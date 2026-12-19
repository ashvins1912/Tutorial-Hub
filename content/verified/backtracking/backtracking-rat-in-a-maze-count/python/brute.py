def solve(grid):
    R, C = len(grid), len(grid[0])
    if grid[0][0] == 0 or grid[R - 1][C - 1] == 0:
        return 0
    count = 0

    def dfs(r, c, seen):
        nonlocal count
        if (r, c) == (R - 1, C - 1):
            count += 1
            return
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < R and 0 <= nc < C and grid[nr][nc] == 1 and (nr, nc) not in seen:
                dfs(nr, nc, seen | {(nr, nc)})

    dfs(0, 0, frozenset({(0, 0)}))
    return count
