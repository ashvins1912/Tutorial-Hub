def height(n):
    return 0 if n is None else 1 + max(height(n.left), height(n.right))


def solve(root):
    if root is None:
        return 0
    via = height(root.left) + height(root.right)
    return max(via, solve(root.left), solve(root.right))
