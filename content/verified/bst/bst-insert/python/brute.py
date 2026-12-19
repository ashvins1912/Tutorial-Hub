def solve(root, val):
    if root is None:
        return TreeNode(val)
    if val < root.val:
        root.left = solve(root.left, val)
    elif val > root.val:
        root.right = solve(root.right, val)
    return root
