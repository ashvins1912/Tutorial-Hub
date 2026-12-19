def solve(root, target):
    res = []
    path = []

    def dfs(n, rem):
        if n is None:
            return
        path.append(n.val)
        rem -= n.val
        if n.left is None and n.right is None and rem == 0:
            res.append(path[:])
        dfs(n.left, rem)
        dfs(n.right, rem)
        path.pop()

    dfs(root, target)
    return res
