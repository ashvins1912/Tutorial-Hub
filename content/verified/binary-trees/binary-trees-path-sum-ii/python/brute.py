def paths(n, prefix, out):
    if n is None:
        return
    cur = prefix + [n.val]
    if n.left is None and n.right is None:
        out.append(cur)
        return
    paths(n.left, cur, out)
    paths(n.right, cur, out)


def solve(root, target):
    out = []
    paths(root, [], out)
    return [p for p in out if sum(p) == target]
