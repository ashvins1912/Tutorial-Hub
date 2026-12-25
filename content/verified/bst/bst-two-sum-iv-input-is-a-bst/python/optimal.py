def solve(root, k):
    vals = []
    def inorder(node):
        if not node:
            return
        inorder(node.left)
        vals.append(node.val)
        inorder(node.right)
    inorder(root)
    l, r = 0, len(vals) - 1
    while l < r:
        s = vals[l] + vals[r]
        if s == k:
            return True
        if s < k:
            l += 1
        else:
            r -= 1
    return False
