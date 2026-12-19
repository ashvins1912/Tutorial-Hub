def solve(root):
    res = []

    def dfs(n, d):
        if n is None:
            return
        if d == len(res):
            res.append(n.val)
        dfs(n.right, d + 1)
        dfs(n.left, d + 1)

    dfs(root, 0)
    return res
