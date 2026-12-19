def solve(root, key):
    if root is None:
        return None
    if key < root.val:
        root.left = solve(root.left, key)
    elif key > root.val:
        root.right = solve(root.right, key)
    else:
        if root.left is None:
            return root.right
        if root.right is None:
            return root.left
        succ = root.right
        while succ.left is not None:
            succ = succ.left
        root.val = succ.val
        root.right = solve(root.right, succ.val)
    return root
