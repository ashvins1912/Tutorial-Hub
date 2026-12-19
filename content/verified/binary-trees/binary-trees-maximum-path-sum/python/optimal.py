def solve(root):
    if root is None:
        return 0
    best = [float('-inf')]

    def gain(n):
        if n is None:
            return 0
        left = max(0, gain(n.left))
        right = max(0, gain(n.right))
        best[0] = max(best[0], n.val + left + right)
        return n.val + max(left, right)

    gain(root)
    return best[0]
