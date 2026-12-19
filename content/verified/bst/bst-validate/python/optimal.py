def solve(root):
    def check(n, lo, hi):
        if n is None:
            return True
        if not (lo < n.val < hi):
            return False
        return check(n.left, lo, n.val) and check(n.right, n.val, hi)

    return check(root, float('-inf'), float('inf'))
