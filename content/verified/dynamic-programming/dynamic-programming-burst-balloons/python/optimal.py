def solve(nums):
    n = len(nums)
    vals = [1] + list(nums) + [1]
    dp = [[0] * (n + 2) for _ in range(n + 2)]
    for gap in range(2, n + 2):
        for l in range(0, n + 2 - gap):
            r = l + gap
            dp[l][r] = max(dp[l][k] + dp[k][r] + vals[l] * vals[k] * vals[r] for k in range(l + 1, r))
    return dp[0][n + 1]
