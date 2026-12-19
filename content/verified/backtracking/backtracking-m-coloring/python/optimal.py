def solve(mat, m):
    n = len(mat)
    adj = [[bool(mat[i][j] or mat[j][i]) for j in range(n)] for i in range(n)]
    col = [-1] * n

    def ok(v, c):
        return all(not (adj[v][u] and col[u] == c) for u in range(n) if u != v)

    def bt(v):
        if v == n:
            return True
        for c in range(m):
            if ok(v, c):
                col[v] = c
                if bt(v + 1):
                    return True
        col[v] = -1
        return False

    return bt(0)
