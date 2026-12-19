def chain(n):
    best = 0
    if n.left:
        best = max(best, chain(n.left))
    if n.right:
        best = max(best, chain(n.right))
    return n.val + best


def through(n):
    s = n.val
    if n.left:
        s += max(0, chain(n.left))
    if n.right:
        s += max(0, chain(n.right))
    return s


def all_nodes(n):
    return [] if n is None else [n] + all_nodes(n.left) + all_nodes(n.right)


def solve(root):
    if root is None:
        return 0
    return max(through(n) for n in all_nodes(root))
