def solve(cands, target):
    c = sorted(cands)
    res = []
    cur = []

    def dfs(i, rem):
        if rem == 0:
            res.append(cur[:])
            return
        for j in range(i, len(c)):
            if c[j] > rem:
                break
            cur.append(c[j])
            dfs(j, rem - c[j])
            cur.pop()

    dfs(0, target)
    return res
