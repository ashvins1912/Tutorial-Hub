def solve(root):
    nodes = []

    def inorder(n):
        if n is not None:
            inorder(n.left)
            nodes.append(n)
            inorder(n.right)

    inorder(root)
    vals = sorted(n.val for n in nodes)
    for n, v in zip(nodes, vals):
        n.val = v
    return root
