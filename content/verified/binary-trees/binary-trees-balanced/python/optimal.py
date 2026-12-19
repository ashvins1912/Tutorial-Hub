def check(n):
    if n is None:
        return 0
    left = check(n.left)
    if left == -1:
        return -1
    right = check(n.right)
    if right == -1:
        return -1
    if abs(left - right) > 1:
        return -1
    return 1 + max(left, right)


def solve(root):
    return check(root) != -1
