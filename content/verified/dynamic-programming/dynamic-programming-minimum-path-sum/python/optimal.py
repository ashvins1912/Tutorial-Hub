def solve(grid):
    m, n = len(grid), len(grid[0])
    dp = [0] * n
    for r in range(m):
        for c in range(n):
            cost = grid[r][c]
            if r == 0 and c == 0:
                dp[c] = cost
            elif r == 0:
                dp[c] = dp[c - 1] + cost
            elif c == 0:
                dp[c] = dp[c] + cost
            else:
                dp[c] = min(dp[c], dp[c - 1]) + cost
    return dp[n - 1]
