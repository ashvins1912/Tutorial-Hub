def contains(root, v):
    while root is not None:
        if v == root.val:
            return True
        root = root.left if v < root.val else root.right
    return False


def solve(root, p, q):
    if not (contains(root, p) and contains(root, q)):
        return -1
    cur = root
    while True:
        if p < cur.val and q < cur.val:
            cur = cur.left
        elif p > cur.val and q > cur.val:
            cur = cur.right
        else:
            return cur.val
