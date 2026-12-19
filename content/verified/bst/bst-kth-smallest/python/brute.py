def solve(root, k):
    vals = []

    def inorder(n):
        if n is not None:
            inorder(n.left)
            vals.append(n.val)
            inorder(n.right)

    inorder(root)
    return vals[k - 1] if 1 <= k <= len(vals) else -1
