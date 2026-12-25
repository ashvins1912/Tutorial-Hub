def solve(s, wordDict):
    words = set(wordDict)
    res = []
    def dfs(i, path):
        if i == len(s):
            res.append(' '.join(path))
            return
        for j in range(i + 1, len(s) + 1):
            w = s[i:j]
            if w in words:
                path.append(w)
                dfs(j, path)
                path.pop()
    dfs(0, [])
    return sorted(res)
