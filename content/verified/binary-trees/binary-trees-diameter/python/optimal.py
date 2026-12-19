def solve(root):
    best = [0]

    def depth(n):
        if n is None:
            return 0
        left = depth(n.left)
        right = depth(n.right)
        best[0] = max(best[0], left + right)
        return 1 + max(left, right)

    depth(root)
    return best[0]
