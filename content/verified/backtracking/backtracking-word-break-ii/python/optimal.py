def solve(s, wordDict):
    words = set(wordDict)
    memo = {}
    def dfs(i):
        if i == len(s):
            return ['']
        if i in memo:
            return memo[i]
        out = []
        for j in range(i + 1, len(s) + 1):
            w = s[i:j]
            if w in words:
                for tail in dfs(j):
                    out.append(w if not tail else w + ' ' + tail)
        memo[i] = out
        return out
    return sorted(dfs(0))
