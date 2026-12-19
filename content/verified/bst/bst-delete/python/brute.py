def collect(n, out):
    if n is not None:
        out.append(n.val)
        collect(n.left, out)
        collect(n.right, out)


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
        vals = []
        collect(root.right, vals)
        root.val = min(vals)
        root.right = solve(root.right, root.val)
    return root
