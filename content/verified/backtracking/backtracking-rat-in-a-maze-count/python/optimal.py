def solve(grid):
    R, C = len(grid), len(grid[0])
    if grid[0][0] == 0 or grid[R - 1][C - 1] == 0:
        return 0
    count = 0

    def dfs(r, c):
        nonlocal count
        if r == R - 1 and c == C - 1:
            count += 1
            return
        grid[r][c] = 0
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < R and 0 <= nc < C and grid[nr][nc] == 1:
                dfs(nr, nc)
        grid[r][c] = 1

    dfs(0, 0)
    return count
