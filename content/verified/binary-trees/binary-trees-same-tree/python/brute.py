def solve(p, q):
    if p is None or q is None:
        return p is q
    return p.val == q.val and solve(p.left, q.left) and solve(p.right, q.right)
