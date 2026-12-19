def values(n):
    return [] if n is None else values(n.left) + [n.val] + values(n.right)


def solve(root):
    if root is None:
        return True
    if any(v >= root.val for v in values(root.left)):
        return False
    if any(v <= root.val for v in values(root.right)):
        return False
    return solve(root.left) and solve(root.right)
