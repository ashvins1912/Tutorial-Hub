def solve(root):
    if root is None:
        return None
    root.left, root.right = solve(root.right), solve(root.left)
    return root
