def solve(preorder, inorder):
    idx = {v: i for i, v in enumerate(inorder)}
    pos = [0]

    def build(lo, hi):
        if lo > hi:
            return None
        v = preorder[pos[0]]
        pos[0] += 1
        root = TreeNode(v)
        m = idx[v]
        root.left = build(lo, m - 1)
        root.right = build(m + 1, hi)
        return root

    return build(0, len(inorder) - 1)
