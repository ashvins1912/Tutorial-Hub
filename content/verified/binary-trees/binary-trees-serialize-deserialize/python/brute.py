def serialize(root):
    out = []

    def dfs(n):
        if n is None:
            out.append('n')
            return
        out.append(str(n.val))
        dfs(n.left)
        dfs(n.right)

    dfs(root)
    return ','.join(out)


def deserialize(data):
    tokens = iter(data.split(','))

    def build():
        t = next(tokens)
        if t == 'n':
            return None
        node = TreeNode(int(t))
        node.left = build()
        node.right = build()
        return node

    return build()


def solve(root):
    return deserialize(serialize(root))
