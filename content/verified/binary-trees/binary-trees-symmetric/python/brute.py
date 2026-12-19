def mirror(a, b):
    if a is None or b is None:
        return a is b
    return a.val == b.val and mirror(a.left, b.right) and mirror(a.right, b.left)


def solve(root):
    return root is None or mirror(root.left, root.right)
