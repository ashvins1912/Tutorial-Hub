def solve(root):
    vals = []

    def pre(n):
        if n is None:
            return
        vals.append(n.val)
        pre(n.left)
        pre(n.right)

    pre(root)
    if not vals:
        return None
    head = TreeNode(vals[0])
    cur = head
    for v in vals[1:]:
        cur.right = TreeNode(v)
        cur = cur.right
    return head
