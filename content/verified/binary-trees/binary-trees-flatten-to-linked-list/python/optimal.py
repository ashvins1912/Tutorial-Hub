def solve(root):
    cur = root
    while cur is not None:
        if cur.left is not None:
            pre = cur.left
            while pre.right is not None:
                pre = pre.right
            pre.right = cur.right
            cur.right = cur.left
            cur.left = None
        cur = cur.right
    return root
