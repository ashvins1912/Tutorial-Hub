def solve(s):
    res = []
    cur = []

    def dfs(i):
        if i == len(s):
            res.append(cur[:])
            return
        for j in range(i + 1, len(s) + 1):
            piece = s[i:j]
            if piece == piece[::-1]:
                cur.append(piece)
                dfs(j)
                cur.pop()

    dfs(0)
    return res
