def height(n):
    return 0 if n is None else 1 + max(height(n.left), height(n.right))


def solve(root):
    if root is None:
        return True
    if abs(height(root.left) - height(root.right)) > 1:
        return False
    return solve(root.left) and solve(root.right)
