def solve(n):
    res = []
    cur = []

    def bt(opened, closed):
        if len(cur) == 2 * n:
            res.append(''.join(cur))
            return
        if opened < n:
            cur.append('(')
            bt(opened + 1, closed)
            cur.pop()
        if closed < opened:
            cur.append(')')
            bt(opened, closed + 1)
            cur.pop()

    bt(0, 0)
    return res
