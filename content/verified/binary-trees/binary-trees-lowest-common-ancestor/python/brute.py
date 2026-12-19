def lca(n, p, q):
    if n is None or n.val in (p, q):
        return n
    left = lca(n.left, p, q)
    right = lca(n.right, p, q)
    if left and right:
        return n
    return left or right


def solve(root, p, q):
    vals = set()

    def collect(n):
        if n is not None:
            vals.add(n.val)
            collect(n.left)
            collect(n.right)

    collect(root)
    if p not in vals or q not in vals:
        return -1
    return lca(root, p, q).val
