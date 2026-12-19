def solve(cands, target):
    c = sorted(cands)
    n = len(c)
    res = []
    cur = []

    def dfs(i, rem):
        if rem == 0:
            res.append(cur[:])
            return
        for j in range(i, n):
            if j > i and c[j] == c[j - 1]:
                continue
            if c[j] > rem:
                break
            cur.append(c[j])
            dfs(j + 1, rem - c[j])
            cur.pop()

    dfs(0, target)
    return res
