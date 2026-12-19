def solve(root):
    levels = []

    def dfs(n, d):
        if n is None:
            return
        if d == len(levels):
            levels.append([])
        levels[d].append(n.val)
        dfs(n.left, d + 1)
        dfs(n.right, d + 1)

    dfs(root, 0)
    return [lv[::-1] if i % 2 else lv for i, lv in enumerate(levels)]
