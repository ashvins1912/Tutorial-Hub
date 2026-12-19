def solve(root, p, q):
    found = set()

    def dfs(n):
        if n is None:
            return None
        left = dfs(n.left)
        right = dfs(n.right)
        if n.val in (p, q):
            found.add(n.val)
            return n
        if left and right:
            return n
        return left or right

    node = dfs(root)
    if p not in found or q not in found:
        return -1
    return node.val
