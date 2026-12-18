def solve(s, words):
    n = len(s)
    dp = [False] * (n + 1)
    dp[0] = True
    for i in range(1, n + 1):
        dp[i] = any(len(w) <= i and dp[i - len(w)] and s[i - len(w):i] == w for w in set(words))
    return dp[n]
