def solve(root):
    items = []

    def dfs(n, c, d):
        if n is None:
            return
        items.append((c, d, n.val))
        dfs(n.left, c - 1, d + 1)
        dfs(n.right, c + 1, d + 1)

    dfs(root, 0, 0)
    items.sort()
    res = []
    prev = None
    for c, d, v in items:
        if c != prev:
            res.append([])
            prev = c
        res[-1].append(v)
    return res
